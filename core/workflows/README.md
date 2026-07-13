# Workflows

Este diretório contém as especificações operacionais da Fase 2. Os workflows
definem sequência, responsáveis, arquivos, gates e condições de parada para uso
manual por Claude/Codex.

`create-channel.workflow.md` e `create-video.workflow.md` são pontos de entrada.
Os demais workflows materializam os handoffs do ciclo editorial.

Na Fase 4, o Workflow Runner controla as transições em `workflow-state.json`.
Ele valida aprovações já registradas nos artefatos, mas não executa agentes,
pesquisa, produção, APIs, renderização ou publicação.
