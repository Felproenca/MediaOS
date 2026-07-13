# MediaOS Task

## Context

- Channel: `wesley-fortunato`
- Video: `001-as-3-regras-que-reprovam-90-de-quem-tenta-a-avaliacao`
- Current Stage: `pattern_analysis`
- Workflow Status: `pattern_pending`
- Responsible Agent: Pattern Intelligence Agent
- Recommended Skill: `mediaos-pattern-intelligence`
- Mode: `creator`
- Command Chain: CEO Felipe → CTO Codex → MediaOS Project Manager → Pattern Intelligence Agent

## Objective

Converter a pesquisa aprovada em mecanismos editoriais transferíveis, separando padrão de assunto e eliminando dependência de referência.

## Required Reading

- `data/channels/wesley-fortunato/channel-dna.md`
- `data/channels/wesley-fortunato/audience.md`
- `data/channels/wesley-fortunato/content-pillars.md`
- `data/channels/wesley-fortunato/voice.md`
- `data/channels/wesley-fortunato/visual-style.md`
- `core/agents/pattern-intelligence.agent.md`
- `core/workflows/research-to-pattern.workflow.md`
- `.agents/skills/mediaos-pattern-intelligence/SKILL.md`
- `core/policies/reference-modeling.policy.md`
- `core/policies/originality.policy.md`
- `data/channels/wesley-fortunato/videos/001-as-3-regras-que-reprovam-90-de-quem-tenta-a-avaliacao/01-research-brief.md`

## Output File

- `data/channels/wesley-fortunato/videos/001-as-3-regras-que-reprovam-90-de-quem-tenta-a-avaliacao/02-pattern-analysis.md`

## Operating Rules

- Research nunca vai direto para Script.
- Referências são laboratório, não pauta final.
- Não copiar referências, formulações, estruturas reconhecíveis ou identidade.
- Preservar o Channel DNA e tratar Creator Mode e Dark Channel Mode de forma diferente.
- Executar somente esta etapa; não avançar o workflow manualmente.
- Salvar todo output no arquivo indicado.

## Quality Gate

- Cada padrão deve citar evidência do research brief.
- Separar mecanismo, hipótese causal, limite e aplicação segura.
- Rejeitar padrões que só funcionem pela cópia de assunto, linguagem ou identidade.
- Finalizar com `Status: approved` apenas quando os mecanismos forem utilizáveis pelo Concept Lab.

## Stop Conditions

- O research brief não está aprovado.
- A análise apenas resume referências sem explicar mecanismos.
- O padrão exige copiar estrutura reconhecível ou claim não comprovado.

## Prompt for Claude/Codex

Você está executando somente a etapa `pattern_analysis` do MediaOS.

Canal: `wesley-fortunato`. Vídeo: `001-as-3-regras-que-reprovam-90-de-quem-tenta-a-avaliacao`. Modo: `creator`.

Atue como Pattern Intelligence Agent usando a skill `mediaos-pattern-intelligence`.

Leia integralmente os arquivos listados em Required Reading e atualize somente `data/channels/wesley-fortunato/videos/001-as-3-regras-que-reprovam-90-de-quem-tenta-a-avaliacao/02-pattern-analysis.md`.

Converter a pesquisa aprovada em mecanismos editoriais transferíveis, separando padrão de assunto e eliminando dependência de referência.

Aplique todas as Operating Rules, Quality Gate e Stop Conditions desta ordem de serviço.

Não altere `workflow-state.json`, não execute a próxima etapa e não chame APIs externas.

Ao terminar, informe objetivamente o arquivo salvo, as evidências usadas, o gate alcançado e qualquer bloqueio.
