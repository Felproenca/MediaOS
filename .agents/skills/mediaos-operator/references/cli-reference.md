# Referência da CLI

Executar na raiz do projeto:

```bash
npm run init-channel -- <channelSlug>
npm run new-video -- <channelSlug> "<videoTitle>"
npm run status
npm run workflow-status
npm run team-status
npm run validate
npm run build
npm run research-page -- <url> --label=<nome>
npm run test:visual
npm run media-status
npm run media:verify
npm run media-probe -- <arquivo>
npm run transcribe -- <channelSlug> <arquivo> --model=base --language=pt
```

Comandos do Workflow Runner:

```bash
npm run workflow-status -- <channelSlug> [video]
npm run workflow-advance -- <channelSlug> <video> --actor=<name>
npm run workflow-reopen -- <channelSlug> <video> <state> --actor=<name> --reason="<motivo>"
npm run next-task -- <channelSlug> <video> [--actor=<name>]
npm run task-list -- <channelSlug> <video>
npm run task-open -- <channelSlug> <video> <stage>
npm run complete-stage -- <channelSlug> <video> <stage> [--actor=<name>]
npm run approve-packaging -- <channelSlug> <video> [--actor=felipe]
```

## Regras

- `init-channel` e `new-video` materializam os templates oficiais.
- `status` inspeciona canais e vídeos; não altera estado.
- `workflow-status` confirma o estado canônico de todos os vídeos.
- `team-status` mostra handoffs abertos, encerrados e locks.
- `research-page` captura evidência pública navegável e trace.
- `test:visual` compara a interface com baselines aprovadas.
- `media-status` verifica FFmpeg, ffprobe, Whisper e PyTorch.
- `media:verify` executa um smoke test real com fala sintética.
- `media-probe` salva metadados técnicos sem alterar a origem.
- `transcribe` produz JSON palavra a palavra, TXT e SRT com cache por hash.

## Coordenação entre IAs

```bash
npm run team-request -- --from=<agente> --to=<agente> \
  --type=<tipo> --title="<título>" --objective="<objetivo>" \
  --output="<arquivo>" --acceptance="<critério>"
npm run team-inbox -- <agente>
npm run team-claim -- <handoffId> --actor=<agente>
npm run team-update -- <handoffId> in_progress \
  --actor=<agente> --note="<progresso>"
npm run team-complete -- <handoffId> \
  --actor=<agente> --result="<resultado>"
```
- `validate` confere JSONs e estados.
- Um avanço move no máximo um estado e depende do gate do artefato.
- Publicação requer `--confirm-published`.
- Reabertura exige ator e motivo.
