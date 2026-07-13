# Leitura obrigatória — Codex

Antes de qualquer mudança, leia nesta ordem:

1. `docs/00-master-directive.md`
2. `docs/10-current-state.md`
3. `docs/02-operating-model.md`
4. `docs/05-quality-gates.md`
5. `docs/07-ai-demand-routing.md`
6. `docs/08-external-repositories.md`, quando houver referência externa
   e `docs/12-browser-research-and-visual-testing.md`, quando houver Playwright
   ou captura navegável
7. o workflow e o contrato de agente relativos à etapa editorial
8. `docs/09-workflow-runner.md`, ao consultar ou alterar estado
9. as políticas, schemas e templates relacionados à demanda
10. `docs/15-governance-and-command-chain.md`, para autoridade, delegação e
    escalonamento
11. `docs/16-control-plane.md`, quando a demanda envolver readiness, PM,
    portfólio, assets, produção operacional, métricas, custos, conhecimento ou
    backup

Quando a demanda envolver mídia, FFmpeg, ffprobe ou Whisper, leia também
`docs/13-local-media-runtime.md` e
`core/policies/local-media-processing.policy.md`.

Antes de afirmar estágio, canais, vídeos ou estados, execute `npm run status` e
`npm run workflow-status` e `npm run control-doctor`. Não deduza o estado atual
apenas do README ou do chat.
No início de cada sessão, execute também `npm run team-inbox -- codex`. Leia e
assuma handoffs aplicáveis antes de iniciar trabalho novo.

## Papel

Codex é a IA principal para código, CLI, schemas, testes e arquitetura. Deve
implementar, verificar e atualizar a documentação afetada. Não deve introduzir
APIs, frontend, renderização ou IA real enquanto o roadmap não chegar a essas
fases.

## Regras de trabalho

- Uma demanda, uma IA responsável.
- Trabalho que pertence a outra IA deve gerar handoff pela Team Coordination
  Layer; não dependa apenas de uma mensagem de chat.
- Não editar artefato bloqueado por outro handoff.
- Não sobrescrever alterações de outra IA sem handoff.
- Em demandas editoriais, seguir `core/workflows/` e `core/agents/`.
- Nunca editar `workflow-state.json` diretamente; usar a CLI.
- Persistir decisões duráveis no repositório.
- Manter mudanças pequenas, legíveis e testáveis.
- Finalizar código com `npm run build` e `npm run validate`.
