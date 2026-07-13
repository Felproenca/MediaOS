# Política de pesquisa por navegador e evidência visual

Playwright é usado para capturar evidência de páginas dinâmicas e verificar
interfaces. Ele não substitui julgamento editorial, fontes primárias ou Pattern
Intelligence.

## Pesquisa

- Usar `research-page` quando DOM renderizado, hierarquia visual, links, console,
  rede ou estado carregado por JavaScript forem materialmente relevantes.
- Preferir coleta textual simples quando a página não exigir navegador; abrir um
  browser para toda fonte aumenta custo sem melhorar evidência.
- Executar somente em contexto limpo e não autenticado.
- Não contornar login, paywall, CAPTCHA, robots, limitação técnica ou proteção.
- Não capturar formulários preenchidos, cookies, tokens, mensagens privadas ou
  dados pessoais desnecessários.
- Tratar screenshot, HTML, texto e trace como fonte bruta datada.
- Screenshot demonstra o que foi renderizado; não prova sozinho que uma alegação
  é verdadeira.
- Registrar URL solicitada, URL final, data, status, hash e limitações.
- Encaminhar a captura exclusivamente ao Global Reference Scout e ao Pattern
  Intelligence; nunca diretamente ao roteiro.

## Regressão visual

- Gerar baseline apenas em ambiente estável, com navegador, sistema, viewport,
  fontes, locale e timezone controlados.
- Atualizar imagens douradas somente com `test:visual:update` e após revisão
  consciente da mudança.
- Nunca usar atualização automática de snapshot para fazer um teste falhar menos.
- Mascarar ou estabilizar conteúdo dinâmico antes de comparar pixels.
- Associar falha visual a screenshot de diferença, trace e logs.
- Snapshot aprovado não substitui testes funcionais ou de acessibilidade.

## Trace

- Traces podem conter DOM, URLs e respostas carregadas.
- Não gerar trace em sessão autenticada ou com dados sensíveis.
- Abrir localmente pelo Trace Viewer; não enviar arquivo sem revisar seu conteúdo.

