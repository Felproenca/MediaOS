---
name: mediaos-operator
description: Opera a estrutura local e a CLI do MediaOS. Use quando o usuário pedir criação de canal ou vídeo, comandos, status, validação, build, workflow, organização de arquivos ou diagnóstico operacional do projeto.
---

# MediaOS Operator

1. Ler `AGENTS.md`, `docs/10-current-state.md`,
   `docs/02-operating-model.md`, `docs/05-quality-gates.md` e, ao operar estado,
   `docs/09-workflow-runner.md` e `docs/11-team-coordination.md`. Para navegador
   ou regressão visual, ler `docs/12-browser-research-and-visual-testing.md`.
   Para FFmpeg, ffprobe ou Whisper, ler `docs/13-local-media-runtime.md` e
   `core/policies/local-media-processing.policy.md`.
2. Ler `references/cli-reference.md`. Para readiness, PM, portfólio, assets,
   produção operacional, métricas, custos, conhecimento ou backup, ler também
   `docs/16-control-plane.md`.
3. Usar a CLI existente; não inventar caminhos ou artefatos fora de templates.
4. Preservar arquivos existentes e a arquitetura principal.
5. Nunca editar `workflow-state.json` diretamente.
6. Rodar `npm run validate` ao alterar JSON e `npm run build` ao concluir
   mudança técnica.

Antes de resumir o repositório, executar `npm run status`,
`npm run workflow-status`, `npm run team-status` e `npm run control-doctor`;
não inferir estágio pelo último arquivo modificado.

Esta skill não implementa IA, API, dashboard, renderização, FFmpeg ou upload.
