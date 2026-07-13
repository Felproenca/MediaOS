# Protocolo de pesquisa

## Cobertura estratégica de canal

- Cobrir no mínimo cinco mercados e quatro idiomas.
- Incluir mercado-alvo, mercado anglófono e três mercados relevantes.
- Executar consultas no idioma nativo.
- Analisar pelo menos 20 fontes rastreáveis e 12 referências competitivas.
- Incluir fontes primárias, plataforma/política, audiência, concorrência e sinais
  comerciais.
- Registrar buscas fracas, saturação, contradições e vieses.

## Registro

Salvar dossiês em `data/references/raw/` ou
`data/channels/{channelSlug}/knowledge/references/`. Atualizar
`01-research-brief.md` quando a pesquisa pertencer a um vídeo.

Cada afirmação material deve apontar para fonte, data, escopo, confiança e
limitação. Popularidade em outro país não prova demanda local.

## Captura navegável

Quando a página depender de JavaScript ou a forma visual for evidência:

```bash
npm run research-page -- <url> --label=<nome>
```

Registrar a pasta criada no Research Brief. Não usar contexto autenticado,
contornar barreiras ou enviar a captura diretamente ao roteiro.

## Stop

Parar se a pergunta estiver indefinida, a matriz estiver incompleta, fontes
centrais não forem verificáveis ou a intenção for copiar assunto ou expressão.
