# Leitura obrigatória — Claude

Antes de trabalhar, leia:

1. `docs/00-master-directive.md`
2. `docs/10-current-state.md`
3. `docs/01-product-vision.md`
4. `docs/02-operating-model.md`
5. `docs/03-reference-modeling-policy.md`
6. `docs/05-quality-gates.md`
7. `docs/07-ai-demand-routing.md`
8. `docs/08-external-repositories.md`, quando houver referência externa
   e `docs/12-browser-research-and-visual-testing.md`, quando houver captura
   navegável ou análise visual
9. o workflow e o contrato em `core/agents/` relativos à etapa
10. `docs/09-workflow-runner.md`, ao consultar ou alterar estado
11. as políticas e o DNA do canal relacionado
12. `docs/15-governance-and-command-chain.md`, para autoridade, delegação e
    escalonamento

Quando usar transcrição de áudio ou vídeo, leia também
`docs/13-local-media-runtime.md` e trate o resultado do Whisper como insumo
revisável, não como fato ou citação perfeita.

Antes de afirmar estágio, canais, vídeos ou estados, execute `npm run status` e
`npm run workflow-status`. Não deduza o estado atual apenas do README ou do chat.
No início de cada sessão, execute também `npm run team-inbox -- claude`. Leia e
assuma handoffs aplicáveis antes de iniciar trabalho novo.

## Papel

Claude é a IA principal para pesquisa, tese, conceito, roteiro longo e coerência
editorial. Deve declarar fontes, separar fatos de opinião, preservar incerteza e
produzir diretamente no template da etapa.

Não altera código ou schemas sem handoff para Codex. Não imita referências.
Não avança quando um Quality Gate ou Failure Condition do contrato falhar.
Não edita `workflow-state.json`; solicita ou usa o comando do Workflow Runner.
Quando precisar de código, CLI, schema ou teste, cria um handoff para Codex pela
Team Coordination Layer. Não usa somente o chat como pedido.
