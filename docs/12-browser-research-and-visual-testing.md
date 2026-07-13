# Browser Research e Visual Testing

O MediaOS usa Playwright para duas funções distintas:

1. capturar evidência rastreável de páginas dinâmicas durante pesquisa;
2. detectar regressões visuais em interfaces presentes ou futuras.

Essas funções compartilham o navegador, mas seus artefatos não são
intercambiáveis. Screenshot de pesquisa é evidência bruta; screenshot de teste é
uma baseline aprovada.

## Captura de pesquisa

```bash
npm run research-page -- https://example.com --label=exemplo
```

Destinos locais são bloqueados por padrão:

```bash
npm run research-page -- http://127.0.0.1:3000 \
  --label=aplicacao-local --allow-local
```

Cada execução cria:

```text
data/references/browser/<timestamp>-<label>/
├── evidence.json
├── screenshot.png
├── trace.zip
├── page.html
├── page.txt
├── links.json
├── console.json
└── network.json
```

`evidence.json` registra URL inicial e final, data, status HTTP, viewport, hash,
contagens, erros e avisos. A captura deve ser citada no Research Brief e passar
por Pattern Intelligence.

Use essa ferramenta seletivamente. Ela é especialmente útil para:

- páginas cujo conteúdo aparece após JavaScript;
- auditoria de estrutura visual e packaging;
- confirmação de redirecionamentos;
- descoberta de links e fontes primárias;
- diagnóstico de console, recursos quebrados ou resposta incompleta;
- documentação do estado observado em uma data.

Não usar em sessões autenticadas, paywalls, CAPTCHA ou páginas com dados
sensíveis.

## Regressão visual

```bash
npm run test:visual
npm run test:visual:update
```

- `test:visual` compara a renderização atual com imagens douradas.
- `test:visual:update` altera baselines e exige revisão humana.
- O fixture determinístico valida a infraestrutura agora.
- `application.spec.ts` permanece ignorado enquanto `MEDIAOS_BASE_URL` não
  apontar para uma aplicação.

Quando existir uma interface:

```powershell
$env:MEDIAOS_BASE_URL = "http://127.0.0.1:3000"
npm run test:visual
```

Baselines variam entre sistemas e versões do navegador. Gerar e comparar no
mesmo ambiente.

## Debug e Trace Viewer

```bash
npm run test:visual:debug
npm run test:visual:ui
npm run test:visual:report
npm run trace:open -- caminho/para/trace.zip
```

A configuração usa `trace: retain-on-failure`. Falhas preservam timeline,
snapshots do DOM, console e rede. A captura de pesquisa sempre grava um trace
próprio porque seu objetivo é produzir evidência.

## Limites

- Não existe dashboard ou frontend implementado.
- Playwright não publica conteúdo nem chama provedores de IA.
- Teste visual não substitui teste funcional, acessibilidade ou auditoria factual.
- A política obrigatória está em
  `core/policies/browser-research.policy.md`.

