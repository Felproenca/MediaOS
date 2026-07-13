# Roadmap

## Fase 1 — Fundação local

**Status: concluída.**

- Estrutura, templates, schemas e CLI.
- Canal Felipe.
- Canal `dark-template`.
- Projeto fictício de vídeo.
- Build e validação reproduzíveis.

## Fase 2 — Camada operacional documentada

**Status: concluída.**

- Contratos de entrada e saída por função.
- Handoffs e revisões.
- Memória controlada por canal.
- Workflows manuais com gates e condições de parada.

## Fase 3 — Templates inteligentes

**Status: concluída.**

- Templates de canal com estratégia, modo, limites e memória estruturada.
- Templates de vídeo com agentes, inputs, outputs e gates.
- Placeholders substituídos pela CLI.
- Contratos JSON atualizados e validados.

## Fase 4 — Automação de workflows

**Status: concluída.**

- Máquina de estados persistente por vídeo.
- Gates determinísticos sobre aprovações escritas.
- Histórico de transições, bloqueios e reabertura controlada.

## Camada transversal — Agent Skills

**Status: concluída.**

- Dez capacidades carregáveis em `.agents/skills/`.
- Gatilhos operacionais com frontmatter validado.
- Referências progressivas para agents, workflows, templates e policies.
- Descoberta por clientes compatíveis sem substituir os gates do MediaOS.

Esta camada foi entregue depois da Fase 4, mas não altera a numeração do roadmap.

## Camada transversal — Team Coordination

**Status: concluída.**

- Inboxes persistentes para Claude, Codex, Mimo e Felipe.
- Handoffs tipados com entradas, saídas, decisões e critérios de aceite.
- Locks locais para impedir edição concorrente do mesmo artefato.
- Histórico global e arquivo de handoffs encerrados.
- CLI para solicitar, assumir, atualizar, concluir e inspecionar demandas.

A comunicação é assíncrona entre sessões. Inicialização automática de outra IA
continua fora do escopo até existir um Agent Runner.

## Camada transversal — Execution Handoff

**Status: concluída.**

- `next-task` identifica etapa, agente, skill, leituras, output e gate.
- Ordens de serviço persistentes em `_tasks/`.
- `task_generated` auditável sem avanço automático.
- `complete-stage` preserva os gates do Workflow Runner.
- Packaging e publicação mantêm aprovação humana explícita.

O V0 opera manualmente no VS Code; chamada automática de LLM continua fora do
escopo.

## Camada transversal — Control Plane operacional

**Status: concluída.**

- Readiness de canal por `control-plane.json`.
- Portfólio de ideias com scoring e fila operacional.
- PM status com lacunas, WIP e estado de produção por vídeo.
- Registro de assets com hash, licença, origem e consentimento.
- Sidecar `video-operations.json` para produção operacional, snapshots, custos,
  métricas e padrões testados.
- Catálogo global `knowledge/catalog.json` para pesquisa, padrões, estudos,
  transcrições e postmortems.
- Manifestos de backup para arquivos críticos.

Esta camada não edita `workflow-state.json`, não chama IA, não renderiza e não
publica. Ela fiscaliza operação local e conecta conhecimento, produção e PM aos
gates já existentes.

## Fase 5 — Conhecimento externo

**Status: em andamento.**

- Ingestão rastreável.
- Modelagem de padrões.
- Controles de originalidade e direitos.

Entregue: captura navegável por Playwright com screenshot, DOM, texto, links,
console, rede, trace, hash e schema; catálogo global de conhecimento manual com
hash. Pendente: ingestão ampla automatizada, deduplicação e consolidação
operacional do conhecimento coletado.

## Fase 6 — Integrações

**Status: em andamento.**

- Provedores de IA.
- Produção e distribuição.
- Interface visual apenas quando o fluxo de CLI estiver estável.

Entregue: FFmpeg/ffprobe e OpenAI Whisper local, sem API, para probe,
normalização e transcrição. Pendente: LLMs externos, renderização final,
distribuição/publicação e interface.
