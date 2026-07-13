# Repository Evaluation

## Repository
- Name: inematds-videosavatar
- URL: https://github.com/inematds/videosavatar
- Local Path: (não definido)
- Added At: 2026-07-05T00:22:07.921Z
- Status: evaluated

## Classification
reference_only

## What This Repo Does

Projeto próprio de Felipe. Gera vídeos de avatar falante via HeyGen (serviço
de terceiro, pago) a partir de um roteiro de texto (9:16, 720p, voz PT-BR),
com entrega automática num bot próprio do Telegram. Oferece dois caminhos de
consumo de crédito equivalentes: chamada direta à API HeyGen (paga por uso,
via chave de API) ou MCP remoto do HeyGen usando créditos de assinatura já
pagos. Nenhuma credencial fica no repositório — todas vêm de variáveis de
ambiente externas.

## Why It Matters for MediaOS

O MediaOS declara explicitamente, tanto em `docs/01-product-vision.md`
("APIs e provedores de IA" fora do escopo da fundação) quanto em
`docs/00-master-directive.md` (regra 6 — nenhuma integração externa entra
sem contrato, qualidade e fallback definidos), que provedores de IA pagos
ainda não fazem parte do núcleo. Este repositório é, por definição, uma
integração com um provedor de IA externo pago (HeyGen) — é útil como
referência de arquitetura (dois caminhos de billing, entrega via bot), mas
não deve virar dependência do MediaOS agora.

## Possible Use Cases

- Referência de como estruturar dois caminhos de billing equivalentes (API
  pay-as-you-go vs assinatura via MCP) se o MediaOS um dia formalizar
  contratos com provedores pagos (Fase 6 real, ainda pendente).
- Padrão de entrega assíncrona via bot (Telegram) como mecanismo de handoff
  entre geração e revisão humana.

## Files or Concepts Worth Studying

- A separação entre os dois caminhos de crédito para o mesmo resultado
  (mesmo avatar/voz, billing diferente) — mecanismo de resiliência de custo.
- A disciplina de não guardar nenhuma credencial no repositório (tudo vem de
  `.env` externo) — já é a prática que o MediaOS também deveria seguir se
  algum dia integrar uma API paga.

## Dependencies

HeyGen (API paga ou assinatura via MCP), Telegram Bot API, um bot externo
(`openpcbot`) que não faz parte deste repositório.

## Risks
- Security: médio — lida com credenciais de API e token de bot (mesmo não
  estando neste repo, a arquitetura pressupõe segredos externos bem
  geridos).
- Maintenance: depende inteiramente da disponibilidade e dos termos de uma
  API de terceiro paga (HeyGen); mudanças de preço ou API quebram o fluxo.
- Licensing: não é uma questão de licença de código — é uma questão de termos
  de uso de um serviço pago de terceiro (HeyGen), fora do escopo desta
  política de repositórios.
- Complexity: baixa no repositório em si (é majoritariamente configuração e
  chamada de API).
- Outdated code: não aparenta.
- Bad architectural influence: nenhuma no código, mas reforça uma dependência
  de provedor pago que contraria a filosofia atual "local first" do MediaOS.

## What Must Not Be Copied

Nenhuma credencial, ID de avatar/voz ou configuração específica da conta
HeyGen de Felipe deve ser reaproveitada; e nenhuma integração de API paga
deve entrar no núcleo do MediaOS sem o contrato explícito exigido pela regra
6 do `docs/00-master-directive.md`.

## Recommended Integration Strategy
do_not_integrate

## Required Adapter
Se aplicável:
- Adapter name: (não aplicável — fora do escopo atual)
- Input: —
- Output: —
- Where it connects in MediaOS: nenhum ponto de conexão até o MediaOS abrir
  formalmente a Fase 6 (integrações reais de IA/produção/publicação).

## Decision

Recomendação de Claude (pendente de confirmação de Felipe): manter como
`reference_only`, sem plano de integração. Provedores de IA pagos continuam
deliberadamente fora do escopo da fundação (`docs/01-product-vision.md`).

## Next Action

Revisitar apenas quando o MediaOS formalizar contratos de provedores de IA
pagos (Fase 6 real), com o contrato de qualidade e fallback exigido pela
diretiva mestra.
