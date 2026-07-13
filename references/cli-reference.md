# MediaOS CLI Reference

Referência curta para Codex, Claude e Mimo. O estado dinâmico deve sempre ser
confirmado pela CLI antes de qualquer afirmação sobre canais, vídeos ou handoffs.

## Preflight

```bash
npm run status
npm run workflow-status
npm run team-status
npm run team-inbox -- codex
```

## Fundação

```bash
npm run init-channel -- <channelSlug>
npm run new-video -- <channelSlug> "Título"
npm run validate
npm run build
```

## Workflow editorial

```bash
npm run workflow-status -- [channelSlug] [video]
npm run next-task -- <channelSlug> <video>
npm run task-list -- <channelSlug> <video>
npm run task-open -- <channelSlug> <video> <stage>
npm run complete-stage -- <channelSlug> <video> <stage> --actor=<nome>
npm run approve-packaging -- <channelSlug> <video> --actor=felipe
npm run workflow-advance -- <channelSlug> <video> --actor=<nome>
npm run workflow-reopen -- <channelSlug> <video> <estado> --reason="motivo"
```

## Coordenação da equipe

```bash
npm run team-request -- --from=claude --to=codex --title="..." --objective="..." --output="..." --acceptance="..."
npm run team-inbox -- <codex|claude|mimo|felipe>
npm run team-claim -- <handoffId> --actor=<agente>
npm run team-update -- <handoffId> <status> --actor=<agente> --note="..."
npm run team-complete -- <handoffId> --actor=<agente> --result="..."
npm run team-status
```

## Control Plane

```bash
npm run control-init -- [channelSlug]
npm run control-doctor -- [channelSlug]
npm run channel-readiness -- <channelSlug>
npm run idea-add -- <channelSlug> "Título"
npm run portfolio-list -- <channelSlug>
npm run pm-status -- [channelSlug]
npm run asset-add -- <channelSlug> <file> --type=<tipo> --source=... --license=...
npm run asset-list -- <channelSlug>
npm run artifact-snapshot -- <channelSlug> <video> <file>
npm run artifact-approve -- <channelSlug> <video> <file>
npm run production-status -- <channelSlug> <video>
npm run production-advance -- <channelSlug> <video>
npm run cost-record -- <channelSlug> <video>
npm run metrics-record -- <channelSlug> <video> --window=7d --views=N --ctr=N --avp=N
npm run knowledge-register -- <file> --kind=research
npm run knowledge-list
npm run backup-create
```

## Ferramentas locais

```bash
npm run research-page -- <url> --label=<nome>
npm run media-status
npm run media-probe -- <arquivo>
npm run transcribe -- <channelSlug> <arquivo> --model=base --language=pt
npm run tools-check
```

## Repositórios externos

```bash
npm run repo-intake -- <url>
npm run repo-intake-file -- <arquivo>
npm run repo-list -- [--status=x] [--classification=x] [--priority=x]
npm run repo-evaluate -- <name>
npm run repo-prioritize -- <name> <low|normal|high|critical>
npm run repo-tag -- <name> <tag>
```
