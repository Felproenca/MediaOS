# Estado atual canônico

Este arquivo é a fonte compartilhada para afirmar em que estágio o MediaOS está.
Ele registra capacidades entregues; dados dinâmicos de canais e vídeos devem ser
confirmados pela CLI.

- **Atualizado em:** 2026-07-05
- **Arquitetura:** local, TypeScript, CLI e arquivos persistentes
- **Estágio:** Fases 1 a 4 concluídas; Fases 5 e 6 em andamento; Control Plane operacional concluído
- **Próxima fase do roadmap:** concluir a Fase 5 — Conhecimento externo

## Capacidades entregues

| Entrega | Estado | Evidência |
| --- | --- | --- |
| Fase 1 — Fundação local | concluída | estrutura, CLI, schemas e validação |
| Fase 2 — Camada operacional | concluída | `core/agents/` e `core/workflows/` |
| Fase 3 — Templates inteligentes | concluída | `core/templates/channel/` e `core/templates/video/` |
| Fase 4 — Workflow Runner | concluída | máquina de estados, gates, histórico e reabertura |
| Agent Skills Layer | concluída | dez skills em `.agents/skills/` |
| Team Coordination Layer | concluída | inboxes, handoffs, locks, CLI e histórico local |
| Browser Research e Visual Testing | concluída | captura navegável, traces e regressão visual por Playwright |
| Runtime local de mídia | concluída | FFmpeg/ffprobe e Whisper offline com cache e timestamps por palavra |
| Fase 5 — Conhecimento externo | em andamento | captura rastreável existe; ingestão e consolidação ampla continuam manuais |
| Fase 6 — Integrações | em andamento | mídia local existe; LLMs, render final e publicação permanecem pendentes |
| Tooling Registry e Repository Supervision Layer | concluída | `tools/registry/`, `external-repos/` e `knowledge/`; nenhum repositório supervisionado foi integrado ao núcleo |
| Repository Intake System (Fase 6.1) | concluída | `repo-intake`, `repo-intake-file`, `repo-list` com filtros, `repo-prioritize`, `repo-tag`; entrada contínua de links sem aprovação implícita |
| Execution Handoff Layer | concluída | `next-task`, `task-list`, `task-open`, `complete-stage`, `_tasks/` e evento `task_generated` |
| Governança executiva | concluída | CEO Felipe → CTO Codex → MediaOS Project Manager, com limites de autoridade documentados |
| Control Plane operacional | concluída | `control-plane.json`, `video-operations.json`, `assets/registry.json`, `knowledge/catalog.json`, CLI de readiness/PM/portfólio/assets/produção/métricas/custos/backup |

A Agent Skills Layer é uma camada transversal adicionada depois da Fase 4. Ela
não recebe o número “Fase 4” e não substitui o Workflow Runner.

## Capacidades deliberadamente ausentes

- execução orquestrada de Claude, OpenAI LLM ou outro provedor externo;
- APIs externas;
- renderização final automatizada de vídeo;
- dashboard ou interface visual;
- upload ou publicação automática;
- coleta automática de métricas do YouTube.

## Preflight obrigatório

Antes de relatar estado, quantidade de canais, vídeos ou etapas:

```bash
npm run status
npm run workflow-status
npm run team-status
npm run control-doctor
```

Antes de afirmar que uma camada existe, conferir também seu diretório e o
roadmap. Não inferir estágio apenas pelo último documento lido.

Cada IA também consulta sua inbox no início da sessão:

```bash
npm run team-inbox -- codex
npm run team-inbox -- claude
npm run team-inbox -- mimo
```

## Precedência

1. A CLI é canônica para estado dinâmico de canais e vídeos.
2. Este arquivo é canônico para estágio e capacidades do produto.
3. `docs/06-roadmap.md` define sequência e escopo das fases.
4. README e mensagens de chat são resumos e não vencem as fontes acima.

## Regra de atualização

Toda entrega que altere estágio, capacidade ou limite do produto deve atualizar,
na mesma demanda:

1. este arquivo;
2. `docs/06-roadmap.md`, quando afetar uma fase;
3. `README.md`, quando afetar a apresentação pública;
4. os arquivos de leitura obrigatória, quando mudar o preflight das IAs.
