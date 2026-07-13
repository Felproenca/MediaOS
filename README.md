# MediaOS

MediaOS é uma fundação local para operar produção de mídia assistida por IA. Ele
organiza canais e cria, por CLI, os artefatos necessários para planejar um vídeo.
Possui Playwright, FFmpeg e Whisper local; ainda não integra LLMs externos, APIs
de publicação, renderização final automatizada ou dashboard.

O produto começa com dois modos:

- **Creator Mode:** Felipe como rosto real, falando sobre IA, negócios,
  automação e sistemas operacionais de marketing/mídia.
- **Dark Channel Mode:** canais sem rosto, com identidade editorial própria,
  qualidade, retenção e monetização por anúncios.

O princípio central é: **modelar padrões, nunca copiar referências**.

O estado atual canônico está em `docs/10-current-state.md`. As Fases 1 a 4, a
Agent Skills Layer, a Team Coordination Layer e a infraestrutura Playwright
estão concluídas. A Fase 5 está em andamento; provedores de IA e publicação
continuam pendentes. Quantidades e estados de canais e vídeos devem ser
consultados pela CLI.

## Requisitos e instalação

- Node.js 20 ou superior
- npm

```bash
npm install
npm run build
```

## Comandos

```bash
npm run init-channel -- felipe
npm run new-video -- felipe "Primeiro vídeo teste"
npm run status
npm run validate
npm run workflow-status
npm run workflow-status -- felipe 003
npm run workflow-advance -- felipe 003 --actor=felipe
npm run team-inbox -- codex
npm run team-status
npm run research-page -- https://example.com --label=exemplo
npm run test:visual
npm run media-status
npm run media-probe -- "C:\caminho\arquivo.mp4"
npm run transcribe -- felipe "C:\caminho\arquivo.mp4" --model=base --language=pt
npm run tools-list
npm run tools-check
npm run repo-add -- claude-youtube https://github.com/AgriciDaniel/claude-youtube
npm run repo-evaluate -- claude-youtube
npm run repo-list
npm run control-init
npm run control-doctor
npm run channel-readiness -- felipe
npm run pm-status -- felipe
npm run knowledge-list
```

`init-channel` cria a memória e os documentos editoriais de um canal.
`new-video` cria uma pasta numerada com o fluxo completo de produção.
`status` mostra canais e vídeos. `validate` confere os JSONs contra os schemas.
`setup` verifica a estrutura global e adiciona, sem sobrescrever, qualquer pasta
de template ausente nos canais existentes.

## Estrutura

| Caminho | Responsabilidade |
| --- | --- |
| `docs/` | visão, regras operacionais, qualidade e roadmap |
| `apps/cli/` | interface de linha de comando |
| `core/schemas/` | contratos dos dados |
| `core/templates/` | artefatos gerados para canais e vídeos |
| `core/policies/` | regras editoriais obrigatórias |
| `core/agents/` | contratos de responsabilidade dos agentes |
| `core/workflows/` | sequência, gates e handoffs operacionais |
| `data/` | canais, padrões, referências e ativos locais |
| `engine/` | pontos de extensão do motor futuro |
| `coordination/` | inboxes, handoffs, locks e histórico da equipe de IAs |
| `tests/visual/` | regressão visual e baselines do Playwright |
| `tools/whisper/` | runtime Python reproduzível e wrapper de transcrição local |
| `tools/registry/` | catálogo de ferramentas locais instaladas e último health check |
| `external-repos/` | supervisão, avaliação e classificação de repositórios externos |
| `knowledge/` | aprendizados extraídos de repositórios supervisionados |
| `scripts/` | manutenção e validação do projeto |

Cada canal também contém `strategy/`, `knowledge/`, `assets/`, `automations/`,
`experiments/`, `videos/` e `production/`.

## Colaboração com IA

Toda IA deve começar pelo arquivo próprio na raiz:

- Codex: `AGENTS.md`
- Claude: `CLAUDE.md`
- Mimo: `MIMO.md`

A distribuição de demandas está em `docs/07-ai-demand-routing.md`. Uma demanda
tem uma única IA responsável por vez.

Os repositórios externos fornecidos para estudo estão catalogados em
`docs/08-external-repositories.md`; nenhum deles foi clonado ou instalado.

## Operational Layer

A camada operacional da Fase 2 está documentada em `core/agents/` e
`core/workflows/`.

Os agentes definem papel, responsabilidade, entradas, saídas, regras, critérios
de qualidade, condições de falha e handoff. Os workflows definem a ordem das
etapas, os responsáveis, os arquivos produzidos e os gates obrigatórios.

Esses arquivos ainda não são agentes executáveis nem uma automação multiagente.
Eles funcionam como especificações operacionais para Claude/Codex conduzirem a
produção de canais e vídeos de forma consistente. Toda execução continua manual:
a IA responsável deve ler o contrato do agente, seguir o workflow da etapa,
salvar o output no arquivo indicado e interromper quando um gate falhar.

O fluxo obrigatório de vídeo é:

```text
research
  → pattern intelligence
  → original concept
  → packaging approval
  → script
  → fact audit
  → creative direction and production plan
  → manual distribution
  → performance review
  → postmortem
```

Pesquisa nunca chega diretamente ao roteiro; packaging precede roteiro; produção
só é planejada após auditoria aprovada.

## Smart Templates

Templates inteligentes são contratos de trabalho pré-estruturados em
`core/templates/channel/` e `core/templates/video/`. Em vez de gerar arquivos
vazios, `init-channel` e `new-video` criam documentos com propósito, agente
responsável, entradas, outputs, campos obrigatórios, quality checklist, status de
aprovação, próximo passo e condições de parada.

Eles reduzem improviso porque Claude/Codex recebem no próprio artefato:

- o contexto que precisam ler;
- a decisão que podem tomar;
- o arquivo que devem atualizar;
- os critérios usados para aprovar ou rejeitar;
- o handoff permitido para a etapa seguinte.

Cada vídeo nasce com quality gates encadeados. Research só pode alimentar
Pattern Intelligence; padrões aprovados alimentam Original Concept; o conceito
alimenta Packaging. `05-script.md` só pode ser preenchido depois que
`04-packaging.json` estiver com `approval_status: "approved"`. Produção permanece
bloqueada até `06-fact-audit.md` aprovar fatos, originalidade e direitos.

Placeholders como `{channelSlug}`, `{videoSlug}`, `{videoTitle}` e `{createdAt}`
são substituídos pela CLI durante a criação dos arquivos.

## Workflow Runner

Cada novo vídeo recebe `workflow-state.json`. O runner da Fase 4 controla a
sequência de pesquisa a postmortem, valida aprovações escritas nos Smart
Templates e registra histórico e bloqueios.

Ele não executa os agentes: Claude/Codex continuam produzindo os artefatos, e o
runner apenas decide se o gate permite avançar um estado. Publicação exige
confirmação humana explícita; reabertura só retorna para uma etapa anterior e
exige motivo.

Comandos e gates completos: `docs/09-workflow-runner.md`.

## Execution Handoff Layer

`next-task` transforma o estado atual de um vídeo em uma ordem de serviço
completa para Claude/Codex:

```bash
npm run next-task felipe <videoSlug>
npm run task-list felipe <videoSlug>
npm run task-open felipe <videoSlug> research
```

Cada ordem fica em `_tasks/{stage}.task.md` e contém contexto, agente, skill,
leituras obrigatórias, output exato, regras, gate, condições de parada e um
prompt pronto para copiar. A geração registra `task_generated` no histórico sem
alterar o estágio. Depois que a IA salva o output, `complete-stage` usa os gates
do Workflow Runner para avançar; packaging e publicação continuam sob aprovação
humana explícita.

Não existe chamada automática de LLM por API. Essa separação permite operar no
VS Code, escolher Claude ou Codex para cada demanda, revisar o output e preservar
a trilha de auditoria antes de qualquer avanço. O fluxo completo está em
`docs/07-operational-runbook.md`.

Governança: Felipe atua como CEO, nomeia Codex como CTO, e o CTO delega a
coordenação cotidiana ao MediaOS Project Manager. O PM emite tasks, mas não pode
aprovar nem pular gates. Contrato: `docs/15-governance-and-command-chain.md`.

## Control Plane operacional

O Control Plane adiciona supervisão operacional sem mexer na arquitetura central
do Workflow Runner. Ele cria sidecars locais para readiness, portfólio, PM,
assets, produção, snapshots, métricas, custos, conhecimento e backup:

```bash
npm run control-init -- [channelSlug]
npm run control-doctor -- [channelSlug]
npm run channel-readiness -- felipe
npm run idea-add -- felipe "Tema do vídeo" --objective="..." --pillar="..."
npm run portfolio-list -- felipe
npm run pm-status -- felipe
npm run asset-add -- felipe assets/logo.png --type=image --source=manual --license=owned
npm run production-status -- felipe 004
npm run knowledge-register -- data/references/raw/pesquisa.md --kind=research
npm run backup-create
```

Arquivos canônicos:

- `data/channels/<canal>/control-plane.json`
- `data/channels/<canal>/assets/registry.json`
- `data/channels/<canal>/videos/<video>/video-operations.json`
- `knowledge/catalog.json`
- `.mediaos/backups/*.manifest.json`

Produção operacional só avança depois que o workflow editorial chega a
`production_ready`. Métricas são entrada manual; não há coleta automática do
YouTube. Contrato completo: `docs/16-control-plane.md`.

## Agent Skills Layer

A camada `.agents/skills/` torna as capacidades do MediaOS descobríveis e
carregáveis sob demanda por Claude, Codex e agentes compatíveis com o padrão
Agent Skills. Ela não executa integrações externas nem substitui a operação local.

```text
.agents/
├── README.md
└── skills/
    ├── mediaos-channel-architect/
    ├── mediaos-reference-scout/
    ├── mediaos-pattern-intelligence/
    ├── mediaos-concept-lab/
    ├── mediaos-packaging/
    ├── mediaos-script-strategist/
    ├── mediaos-fact-auditor/
    ├── mediaos-creative-director/
    ├── mediaos-distribution/
    └── mediaos-operator/
```

As responsabilidades permanecem separadas:

- **agents** definem papel, responsabilidade, regras e condições de falha;
- **workflows** definem ordem, gates e handoffs;
- **templates** definem os arquivos persistentes de entrada e saída;
- **skills** são pontos de entrada concisos que carregam essas instruções quando
  a demanda correspondente aparece.

Cada skill contém `SKILL.md`, referências operacionais e metadados de interface.
No VS Code com um agente compatível, use `/skills` para confirmar a descoberta
das dez skills `mediaos-*`. Consulte `.agents/README.md` para o mapa de ativação.

Agent Skills é uma camada transversal concluída após a Fase 4. A Fase 4 do
roadmap continua sendo o Workflow Runner.

## Team Coordination Layer

Claude, Codex e Mimo se comunicam entre sessões por handoffs persistentes em
`coordination/`. Cada handoff define remetente, destinatário, objetivo, arquivos
de entrada e saída, decisões, incertezas, critério de aceite e próximo
responsável.

```bash
npm run team-request -- --from=claude --to=codex \
  --type=technical \
  --title="Implementar mudança" \
  --objective="Implementar a especificação editorial aprovada." \
  --output="apps/cli/src/example.ts" \
  --acceptance="Build e testes passam." \
  --next=claude

npm run team-inbox -- codex
npm run team-claim -- <handoffId> --actor=codex
npm run team-update -- <handoffId> in_progress \
  --actor=codex --note="Trabalho iniciado."
npm run team-complete -- <handoffId> \
  --actor=codex --result="Mudança implementada e validada."
npm run team-status
```

Ao assumir uma demanda, a CLI bloqueia os arquivos de saída. Handoffs concluídos,
bloqueados ou cancelados são arquivados e liberam seus locks. A camada é
assíncrona: sem Agent Runner ou API, ela não abre automaticamente a sessão de
outra IA. Contrato completo: `docs/11-team-coordination.md`.

## Browser Research e Visual Testing

Playwright fornece captura navegável para pesquisa e regressão visual para
interfaces. Uma pesquisa pode salvar screenshot, HTML renderizado, texto, links,
console, rede, hash e Trace Viewer:

```bash
npm run research-page -- https://example.com --label=exemplo
```

Os artefatos ficam em `data/references/browser/` e continuam sendo pesquisa
bruta: precisam passar pelo Global Reference Scout e pelo Pattern Intelligence.
Não usar captura autenticada, contornar paywall ou tratar screenshot como prova
factual isolada.

```bash
npm run test:visual
npm run test:visual:update
npm run test:visual:debug
npm run test:visual:ui
npm run test:visual:report
npm run trace:open -- caminho/trace.zip
```

`test:visual:update` altera imagens douradas e exige revisão humana. O teste de
aplicação fica desativado até `MEDIAOS_BASE_URL` apontar para uma interface real;
nenhum dashboard foi criado. Contrato completo:
`docs/12-browser-research-and-visual-testing.md`.

## Runtime local de mídia

FFmpeg e ffprobe inspecionam e normalizam mídia; OpenAI Whisper executa
transcrição offline com timestamps por palavra. O cache usa o hash SHA-256 da
origem, modelo, idioma e tarefa.

```bash
npm run media-status
npm run media:verify
npm run media-probe -- "C:\caminho\arquivo.mp4"
npm run transcribe -- felipe "C:\caminho\arquivo.mp4" \
  --model=base --language=pt
```

Transcrições ficam em `data/channels/<canal>/production/transcripts/`. O JSON é
canônico; TXT e SRT são derivados. Arquivos originais permanecem intocados e o
resultado do ASR exige revisão de nomes, números, jargões e citações.

Contrato completo: `docs/13-local-media-runtime.md`.

## Tooling Registry e Repository Supervision Layer

Playwright, FFmpeg e Whisper já são capacidades reais do MediaOS (seções
acima). Esta camada não os reimplementa: ela registra o que está instalado e
confirma que continua disponível.

```bash
npm run tools-list
npm run tools-check
npm run tool-check -- playwright
```

`tools/registry/installed-tools.json` descreve propósito e entry point de cada
ferramenta; `tools/registry/tool-health.json` guarda o último resultado de
health check. Os checks aqui verificam apenas versão e disponibilidade — o
smoke test completo de mídia continua sendo `npm run media:verify`.

Nenhum repositório externo entra direto no núcleo. Todo repositório passa por
registro, avaliação e classificação antes de qualquer integração:

```bash
npm run repo-add -- <name> <url> [--local-path=caminho]
npm run repo-evaluate -- <name>
npm run repo-status -- <name>
npm run repo-list
```

`repo-add` só grava metadados de governança; não clona nem instala nada.
`repo-evaluate` gera `external-repos/evaluations/<name>.evaluation.md` a partir
do template, para preenchimento manual com classificação
(`reference_only`, `tool_candidate`, `adapter_candidate`, `pattern_source`,
`architecture_reference`, `deprecated` ou `rejected`) e estratégia de
integração. Só depois de uma avaliação com `create_adapter` registrado é que
código pode nascer em `external-repos/adapters/`. Contrato completo:
`external-repos/README.md`.

## Repository Intake

Para receber links continuamente, sem precisar decidir metadados na hora,
existe uma esteira de entrada separada de `repo-add`:

```bash
npm run repo-intake -- https://github.com/owner/repo
npm run repo-intake-file -- external-repos/intake/repo-links.md
npm run repo-list -- --status=intake_pending
npm run repo-evaluate -- owner-repo
npm run repo-prioritize -- owner-repo high
npm run repo-tag -- owner-repo video
```

`repo-intake` normaliza a URL (GitHub vira `owner-repo`), verifica duplicidade
por id e por URL, e registra com `status: intake_pending`,
`classification: unclassified` e `integration_decision: not_evaluated`.
`repo-intake-file` lê um arquivo `.md`/`.txt` com uma URL por linha (linhas
vazias e iniciadas com `#` são ignoradas) e resume total lido, adicionados,
duplicados e inválidos.

A diferença entre as etapas:

```text
intake        → link registrado, nada revisado ainda (intake_pending)
supervision   → repositório sob acompanhamento ativo (supervised)
evaluation    → avaliação preenchida em external-repos/evaluations/
integration   → decisão explícita (create_adapter, reference_only, rejected...)
```

`repo-evaluate` promove `intake_pending` para `supervised` automaticamente ao
gerar a avaliação. Nenhuma etapa desta esteira clona, instala ou copia código
externo — isso só acontece depois de uma decisão registrada na avaliação.

Os próximos passos desta camada são exercitar as skills em demandas reais,
refinar seus gatilhos quando houver ambiguidade e manter seus contratos
sincronizados com agents, workflows, templates e policies.

## Próximos passos

1. Exercitar o runner com projetos reais nos dois modos.
2. Refinar gates com base nos bloqueios observados.
3. Adicionar conhecimento externo somente por ingestão rastreável.
4. Adicionar integrações reais de IA, produção e publicação em fases posteriores.
