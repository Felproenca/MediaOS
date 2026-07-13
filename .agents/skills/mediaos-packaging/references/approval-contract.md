# Contrato de aprovação

## Entrada

- `03-original-concept.md` com `Status: approved`.
- DNA, audiência, voz e padrões de packaging permitidos.

## Saída

Atualizar `data/channels/{channelSlug}/videos/{videoSlug}/04-packaging.json`
seguindo exatamente o template e o schema aplicável.

## Gate

- Título, thumbnail e abertura prometem a mesma transformação.
- A diferença entre promessa e conteúdo é zero ou explicitamente mitigada.
- Texto e composição são legíveis e não dependem de contexto externo.
- A hipótese de clique é testável.
- Aprovação é humana ou do responsável definido; nunca inferida.
- Rodar `npm run validate` após alterar o JSON.

Handoff ao Script Strategist somente quando `approval_status` for `approved`.

