# Contrato operacional

## Entradas

- Brief humano, slug, modo e critério de sucesso.
- Pesquisa salva em `strategy/audience-research/`, quando existir.
- Decisões anteriores em `data/channels/{channelSlug}/memory.json`.

## Saídas obrigatórias

- `data/channels/{channelSlug}/channel-dna.md`
- `data/channels/{channelSlug}/audience.md`
- `data/channels/{channelSlug}/content-pillars.md`
- `data/channels/{channelSlug}/voice.md`
- `data/channels/{channelSlug}/visual-style.md`
- `data/channels/{channelSlug}/memory.json`

## Gate

- Usar `npm run init-channel -- {channelSlug}` para materializar o canal.
- Não sobrescrever decisões existentes sem revisão explícita.
- Dark Channel deve possuir autoria editorial e não depender de escala
  automática.
- Validar JSON após alterar `memory.json`.
- Handoff: Global Reference Scout quando faltar evidência; Concept Lab quando o
  pacote de identidade estiver aprovado.

