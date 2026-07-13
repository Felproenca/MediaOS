import { readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  ensureDir,
  exists,
  projectRoot,
  readJson,
} from "../apps/cli/src/utils/fs.js";
import { recordTaskGenerated, readWorkflowState } from "./workflow-runner.js";
import type { WorkflowStatus } from "./workflow-types.js";

export const taskStages = [
  "research",
  "pattern_analysis",
  "original_concept",
  "packaging",
  "script",
  "fact_audit",
  "creative_direction",
  "production_plan",
  "distribution",
  "postmortem",
] as const;

export type TaskStage = (typeof taskStages)[number];

type TaskDefinition = {
  agent: string;
  skill: string;
  agentFile: string;
  workflow: string;
  output: string;
  objective: string;
  qualityGate: string[];
  stageReads: string[];
  policies?: string[];
  rules?: string[];
  stopConditions: string[];
};

const channelDocs = [
  "channel-dna.md",
  "audience.md",
  "content-pillars.md",
  "voice.md",
  "visual-style.md",
];

const definitions: Record<TaskStage, TaskDefinition> = {
  research: {
    agent: "Global Reference Scout",
    skill: "mediaos-reference-scout",
    agentFile: "global-reference-scout.agent.md",
    workflow: "research-to-pattern.workflow.md",
    output: "01-research-brief.md",
    objective:
      "Executar pesquisa ampla, rastreável e multilíngue; organizar sinais e referências para análise de padrões, sem propor roteiro.",
    qualityGate: [
      "Definir intenção de busca, idiomas, mercados, consultas e critérios de seleção.",
      "Registrar candidatos com URL, origem, data de acesso, evidência e relevância.",
      "Distinguir fato, sinal, hipótese e lacuna; declarar explicitamente o que não pode ser copiado.",
      "Finalizar com `Status: approved` somente após revisão responsável.",
    ],
    stageReads: ["core/templates/video/01-research-brief.md"],
    policies: ["reference-modeling.policy.md", "originality.policy.md"],
    stopConditions: [
      "A pesquisa não possui fontes rastreáveis ou diversidade suficiente.",
      "A demanda tenta transformar uma referência diretamente em pauta ou roteiro.",
      "Uma afirmação material não pode ser verificada.",
    ],
  },
  pattern_analysis: {
    agent: "Pattern Intelligence Agent",
    skill: "mediaos-pattern-intelligence",
    agentFile: "pattern-intelligence.agent.md",
    workflow: "research-to-pattern.workflow.md",
    output: "02-pattern-analysis.md",
    objective:
      "Converter a pesquisa aprovada em mecanismos editoriais transferíveis, separando padrão de assunto e eliminando dependência de referência.",
    qualityGate: [
      "Cada padrão deve citar evidência do research brief.",
      "Separar mecanismo, hipótese causal, limite e aplicação segura.",
      "Rejeitar padrões que só funcionem pela cópia de assunto, linguagem ou identidade.",
      "Finalizar com `Status: approved` apenas quando os mecanismos forem utilizáveis pelo Concept Lab.",
    ],
    stageReads: ["01-research-brief.md"],
    policies: ["reference-modeling.policy.md", "originality.policy.md"],
    stopConditions: [
      "O research brief não está aprovado.",
      "A análise apenas resume referências sem explicar mecanismos.",
      "O padrão exige copiar estrutura reconhecível ou claim não comprovado.",
    ],
  },
  original_concept: {
    agent: "Concept Lab Agent",
    skill: "mediaos-concept-lab",
    agentFile: "concept-lab.agent.md",
    workflow: "pattern-to-concept.workflow.md",
    output: "03-original-concept.md",
    objective:
      "Criar um conceito autoral a partir dos padrões aprovados, alinhado ao DNA, à audiência e ao modo do canal.",
    qualityGate: [
      "A tese, tensão, transformação e prova precisam ser próprias do canal.",
      "O conceito deve funcionar sem acesso às referências originais.",
      "A adequação a Creator Mode ou Dark Channel Mode deve estar explícita.",
      "Finalizar com `Status: approved` antes de iniciar packaging.",
    ],
    stageReads: ["02-pattern-analysis.md"],
    policies: ["originality.policy.md"],
    stopConditions: [
      "Pattern Intelligence não está aprovado.",
      "A ideia depende de copiar tema, formulação, personagem ou identidade visual.",
      "O conceito contradiz o Channel DNA ou não possui payoff verificável.",
    ],
  },
  packaging: {
    agent: "Packaging Agent",
    skill: "mediaos-packaging",
    agentFile: "packaging.agent.md",
    workflow: "concept-to-packaging.workflow.md",
    output: "04-packaging.json",
    objective:
      "Definir título, thumbnail, promessa e hipótese de clique coerentes entre si e entregáveis pelo conceito aprovado.",
    qualityGate: [
      "Título e thumbnail devem comunicar a mesma promessa sem redundância.",
      "Preencher audiência, tensão, promessa, variações, risco de clickbait e notas de originalidade.",
      "Manter `approval_status: pending` até decisão humana explícita.",
      "Somente Felipe pode aprovar com `approve-packaging`.",
    ],
    stageReads: ["03-original-concept.md", "02-pattern-analysis.md"],
    policies: ["originality.policy.md"],
    stopConditions: [
      "O conceito não está aprovado.",
      "A promessa não pode ser entregue ou depende de exagero.",
      "A thumbnail depende de ativo sem direito ou composição copiada.",
    ],
  },
  script: {
    agent: "Script Strategist",
    skill: "mediaos-script-strategist",
    agentFile: "script-strategist.agent.md",
    workflow: "packaging-to-script.workflow.md",
    output: "05-script.md",
    objective:
      "Escrever o roteiro que entrega exatamente o packaging aprovado, com progressão, prova, retenção e voz do canal.",
    qualityGate: [
      "Packaging deve estar com `approval_status: approved`.",
      "A abertura deve cumprir título e thumbnail sem introduzir outra promessa.",
      "Claims materiais devem ser marcados para auditoria e nunca inventados.",
      "Finalizar com `Status: ready_for_audit`.",
    ],
    stageReads: ["04-packaging.json", "03-original-concept.md"],
    policies: ["originality.policy.md"],
    rules: ["Roteiro só existe depois de packaging aprovado."],
    stopConditions: [
      "Packaging não está aprovado.",
      "O roteiro exige mudar promessa, tese ou conceito.",
      "Há claim, experiência, dado ou citação fabricada.",
    ],
  },
  fact_audit: {
    agent: "Fact Auditor",
    skill: "mediaos-fact-auditor",
    agentFile: "fact-auditor.agent.md",
    workflow: "script-to-production.workflow.md",
    output: "06-fact-audit.md",
    objective:
      "Auditar fatos, fontes, promessa, originalidade, direitos e risco editorial do roteiro antes de qualquer direção de produção.",
    qualityGate: [
      "Todo claim material deve ter evidência, status e ação.",
      "Auditar originalidade, dependência de referência, copyright e disclosure.",
      "Registrar `Decision: approved` e `Production gate: open` somente com evidência suficiente.",
    ],
    stageReads: [
      "01-research-brief.md",
      "04-packaging.json",
      "05-script.md",
    ],
    policies: ["originality.policy.md", "reference-modeling.policy.md"],
    stopConditions: [
      "Claim central não pode ser verificado.",
      "Existe citação, dado ou experiência fabricada.",
      "Direitos, fonte ou disclosure permanecem indefinidos.",
    ],
  },
  creative_direction: {
    agent: "Creative Director",
    skill: "mediaos-creative-director",
    agentFile: "creative-director.agent.md",
    workflow: "script-to-production.workflow.md",
    output: "07-video-direction.json",
    objective:
      "Converter o roteiro auditado em direção audiovisual executável, cena a cena, sem renderizar ou presumir integrações.",
    qualityGate: [
      "A auditoria deve estar aprovada e com gate de produção aberto.",
      "Cada cena deve ter função narrativa, visual, áudio e necessidade de asset.",
      "Direitos, disclosure, estilo do canal e limitações operacionais devem estar registrados.",
      "Finalizar com `approval_status: approved` somente após revisão.",
    ],
    stageReads: ["04-packaging.json", "05-script.md", "06-fact-audit.md"],
    policies: ["originality.policy.md", "local-media-processing.policy.md"],
    stopConditions: [
      "A auditoria não está aprovada.",
      "A direção altera tese, claim ou promessa.",
      "Um asset crítico não possui direito ou alternativa.",
    ],
  },
  production_plan: {
    agent: "Creative Director",
    skill: "mediaos-creative-director",
    agentFile: "creative-director.agent.md",
    workflow: "script-to-production.workflow.md",
    output: "08-production-plan.md",
    objective:
      "Transformar a direção aprovada em plano manual de produção com responsáveis, assets, riscos e checklists executáveis.",
    qualityGate: [
      "Direção e auditoria devem estar aprovadas.",
      "Definir modo, responsáveis, prazo, assets, direitos, riscos e fallbacks.",
      "Nenhuma API, renderização ou ferramenta indisponível pode ser presumida.",
      "Finalizar com `Status: approved` após confirmação humana.",
    ],
    stageReads: [
      "05-script.md",
      "06-fact-audit.md",
      "07-video-direction.json",
      "core/templates/video/08-production-plan.md",
    ],
    policies: ["local-media-processing.policy.md"],
    stopConditions: [
      "Direção ou auditoria não está aprovada.",
      "Asset, responsável, prazo ou direito crítico está indefinido.",
      "O plano depende de renderização automática não implementada.",
    ],
  },
  distribution: {
    agent: "Distribution Agent",
    skill: "mediaos-distribution",
    agentFile: "distribution.agent.md",
    workflow: "distribution.workflow.md",
    output: "09-distribution-pack.md",
    objective:
      "Preparar o pacote manual de publicação e reaproveitamento sem publicar, fazer upload ou inventar metadados.",
    qualityGate: [
      "Título, descrição, capítulos, tags e derivados devem refletir a versão final.",
      "Claims e CTAs devem permanecer coerentes com packaging, roteiro e auditoria.",
      "A publicação continua sendo uma confirmação humana separada.",
      "Finalizar com `Status: approved`.",
    ],
    stageReads: [
      "04-packaging.json",
      "05-script.md",
      "08-production-plan.md",
      "core/templates/video/09-distribution-pack.md",
    ],
    stopConditions: [
      "Produção não está pronta ou a versão final não foi confirmada.",
      "O pacote diverge do packaging aprovado.",
      "A demanda tenta publicar automaticamente.",
    ],
  },
  postmortem: {
    agent: "Performance Auditor + Growth Manager",
    skill: "mediaos-operator",
    agentFile: "performance-auditor.agent.md",
    workflow: "postmortem.workflow.md",
    output: "10-postmortem-template.md",
    objective:
      "Consolidar desempenho, aprendizados, decisões e atualização de memória após publicação, sem confundir correlação com causalidade.",
    qualityGate: [
      "Registrar janela, métricas, contexto, hipótese e limitações.",
      "Separar sinais de packaging, retenção, distribuição e execução.",
      "Performance Auditor e Growth Manager devem aprovar suas revisões.",
      "Atualizar a memória do canal apenas após aprovação manual e registrar `Memory updated: yes`.",
    ],
    stageReads: ["09-distribution-pack.md", "10-postmortem-template.md"],
    stopConditions: [
      "O vídeo ainda não foi publicado ou não há janela mínima de dados.",
      "Dados estão incompletos ou sem contexto comparável.",
      "A conclusão propõe copiar um concorrente ou generaliza um único resultado.",
    ],
  },
};

function relative(target: string): string {
  return path.relative(projectRoot, target).replaceAll("\\", "/");
}

async function markdownContains(
  videoDir: string,
  file: string,
  fragments: string[],
): Promise<boolean> {
  const target = path.join(videoDir, file);
  if (!(await exists(target))) return false;
  const content = await readFile(target, "utf8");
  return fragments.every((fragment) => content.includes(fragment));
}

export async function activeTaskStage(
  videoDir: string,
  status?: WorkflowStatus,
): Promise<TaskStage | null> {
  const current = status ?? (await readWorkflowState(videoDir)).status;
  switch (current) {
    case "research_pending":
      return "research";
    case "pattern_pending":
      return "pattern_analysis";
    case "concept_pending":
      return "original_concept";
    case "packaging_pending":
    case "packaging_approved":
      return "packaging";
    case "script_pending":
      return "script";
    case "audit_pending": {
      const auditApproved = await markdownContains(
        videoDir,
        "06-fact-audit.md",
        ["- **Decision:** `approved`", "- **Production gate:** `open`"],
      );
      if (!auditApproved) return "fact_audit";
      const direction = await readJson<{ approval_status?: string }>(
        path.join(videoDir, "07-video-direction.json"),
      );
      if (direction.approval_status !== "approved") return "creative_direction";
      const planApproved = await markdownContains(
        videoDir,
        "08-production-plan.md",
        ["- **Status:** `approved`"],
      );
      return planApproved ? "production_plan" : "production_plan";
    }
    case "production_ready":
      return "distribution";
    case "distribution_ready":
      return null;
    case "published":
      return "postmortem";
    case "postmortem_done":
      return null;
  }
}

async function existingReading(
  channelSlug: string,
  videoDir: string,
  definition: TaskDefinition,
): Promise<string[]> {
  const channelDir = path.join(projectRoot, "data", "channels", channelSlug);
  const candidates = [
    ...channelDocs.map((file) => path.join(channelDir, file)),
    path.join(projectRoot, "core", "agents", definition.agentFile),
    path.join(projectRoot, "core", "workflows", definition.workflow),
    path.join(
      projectRoot,
      ".agents",
      "skills",
      definition.skill,
      "SKILL.md",
    ),
    ...(definition.policies ?? []).map((file) =>
      path.join(projectRoot, "core", "policies", file),
    ),
    ...definition.stageReads.map((file) =>
      file.startsWith("core/")
        ? path.join(projectRoot, file)
        : path.join(videoDir, file),
    ),
  ];
  const result: string[] = [];
  for (const candidate of candidates) {
    if ((await exists(candidate)) && !result.includes(relative(candidate))) {
      result.push(relative(candidate));
    }
  }
  return result;
}

function bulletList(items: string[]): string {
  return items.map((item) => `- ${item}`).join("\n");
}

export async function generateNextTask(
  channelSlug: string,
  videoDir: string,
  videoFolder: string,
  actor: string,
): Promise<{ stage: TaskStage; taskFile: string }> {
  const state = await readWorkflowState(videoDir);
  if (state.status === "distribution_ready") {
    throw new Error(
      "Distribuição pronta. A próxima ação é a confirmação humana de publicação com workflow-advance --confirm-published.",
    );
  }
  if (state.status === "postmortem_done") {
    throw new Error("O workflow está concluído; não existe próxima task.");
  }
  const stage = await activeTaskStage(videoDir, state.status);
  if (!stage) throw new Error("Não existe task editorial para o estado atual.");
  const definition = definitions[stage];
  const channelMemory = await readJson<{ mode?: string }>(
    path.join(projectRoot, "data", "channels", channelSlug, "memory.json"),
  );
  const reads = await existingReading(channelSlug, videoDir, definition);
  const outputPath = relative(path.join(videoDir, definition.output));
  const taskDir = path.join(videoDir, "_tasks");
  const taskFile = path.join(taskDir, `${stage}.task.md`);
  const taskRelative = relative(taskFile);
  const operatingRules = [
    "Research nunca vai direto para Script.",
    "Referências são laboratório, não pauta final.",
    "Não copiar referências, formulações, estruturas reconhecíveis ou identidade.",
    "Preservar o Channel DNA e tratar Creator Mode e Dark Channel Mode de forma diferente.",
    "Executar somente esta etapa; não avançar o workflow manualmente.",
    "Salvar todo output no arquivo indicado.",
    ...(definition.rules ?? []),
  ];
  const prompt = [
    `Você está executando somente a etapa \`${stage}\` do MediaOS.`,
    `Canal: \`${channelSlug}\`. Vídeo: \`${videoFolder}\`. Modo: \`${channelMemory.mode ?? "não definido"}\`.`,
    `Atue como ${definition.agent} usando a skill \`${definition.skill}\`.`,
    `Leia integralmente os arquivos listados em Required Reading e atualize somente \`${outputPath}\`.`,
    definition.objective,
    `Aplique todas as Operating Rules, Quality Gate e Stop Conditions desta ordem de serviço.`,
    "Não altere `workflow-state.json`, não execute a próxima etapa e não chame APIs externas.",
    "Ao terminar, informe objetivamente o arquivo salvo, as evidências usadas, o gate alcançado e qualquer bloqueio.",
  ].join("\n\n");
  const content = `# MediaOS Task

## Context

- Channel: \`${channelSlug}\`
- Video: \`${videoFolder}\`
- Current Stage: \`${stage}\`
- Workflow Status: \`${state.status}\`
- Responsible Agent: ${definition.agent}
- Recommended Skill: \`${definition.skill}\`
- Mode: \`${channelMemory.mode ?? "not_defined"}\`
- Command Chain: CEO Felipe → CTO Codex → MediaOS Project Manager → ${definition.agent}

## Objective

${definition.objective}

## Required Reading

${bulletList(reads.map((item) => `\`${item}\``))}

## Output File

- \`${outputPath}\`

## Operating Rules

${bulletList(operatingRules)}

## Quality Gate

${bulletList(definition.qualityGate)}

## Stop Conditions

${bulletList(definition.stopConditions)}

## Prompt for Claude/Codex

${prompt}
`;
  await ensureDir(taskDir);
  await writeFile(taskFile, content, "utf8");
  await recordTaskGenerated(videoDir, {
    stage,
    taskFile: taskRelative,
    actor,
  });
  return { stage, taskFile: taskRelative };
}

export type TaskListItem = {
  stage: TaskStage;
  file: string;
  createdAt: string;
  status: "active" | "complete" | "blocked" | "pending";
};

export async function listGeneratedTasks(
  videoDir: string,
): Promise<TaskListItem[]> {
  const state = await readWorkflowState(videoDir);
  const current = await activeTaskStage(videoDir, state.status);
  const currentIndex = current === null ? taskStages.length : taskStages.indexOf(current);
  const taskDir = path.join(videoDir, "_tasks");
  if (!(await exists(taskDir))) return [];
  const files = (await readdir(taskDir, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith(".task.md"));
  const result: TaskListItem[] = [];
  for (const entry of files) {
    const stage = entry.name.replace(/\.task\.md$/, "") as TaskStage;
    if (!taskStages.includes(stage)) continue;
    const index = taskStages.indexOf(stage);
    const metadata = await stat(path.join(taskDir, entry.name));
    let taskStatus: TaskListItem["status"] =
      index < currentIndex ? "complete" : index === currentIndex ? "active" : "pending";
    if (
      taskStatus === "active" &&
      state.blocked_reasons.length > 0
    ) {
      taskStatus = "blocked";
    }
    result.push({
      stage,
      file: relative(path.join(taskDir, entry.name)),
      createdAt: metadata.mtime.toISOString(),
      status: taskStatus,
    });
  }
  return result.sort(
    (left, right) => taskStages.indexOf(left.stage) - taskStages.indexOf(right.stage),
  );
}

export function taskFileForStage(
  videoDir: string,
  stage: string,
): string {
  if (!taskStages.includes(stage as TaskStage)) {
    throw new Error(
      `Stage inválido. Use: ${taskStages.join(", ")}.`,
    );
  }
  return relative(path.join(videoDir, "_tasks", `${stage}.task.md`));
}
