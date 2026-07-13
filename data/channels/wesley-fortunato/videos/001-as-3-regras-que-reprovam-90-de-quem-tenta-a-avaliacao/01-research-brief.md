# 01 — Research Brief: As 3 regras que reprovam 90% de quem tenta a avaliação

## Purpose

Definir a pergunta de pesquisa, o escopo e as fontes necessárias sem transformar
referências em roteiro ou conceito copiado.

## Responsible Agent

**Global Reference Scout**

## Required Inputs

- `channel-dna.md`, `audience.md` e `content-pillars.md`.
- Ideia ou oportunidade registrada.
- Objetivo, formato, prazo e mercado do vídeo.
- Políticas de originalidade e modelagem de referências.

## Required Outputs

- Pergunta e hipótese verificáveis.
- Dossiês rastreáveis em `knowledge/references/` ou `data/references/raw/`.
- Fontes, limitações e lacunas documentadas.
- Handoff escrito para Pattern Intelligence.

## Research Scope

- **Video slug:** `as-3-regras-que-reprovam-90-de-quem-tenta-a-avaliacao`
- **Channel slug:** `wesley-fortunato`
- **Created at:** `2026-07-09T02:04:06.769Z`
- **Research question:** Quais regras de avaliação (drawdown, meta de lucro,
  consistência, tempo mínimo) são as causas reais e verificáveis de reprovação
  em mesas proprietárias de futuros americanos, e como Wesley já demonstra
  esse conhecimento por experiência própria?
- **Working hypothesis:** A reprovação concentra-se em poucas regras
  estruturais (limite de perda/drawdown, meta de lucro sem controle de risco)
  — não em "azar" — e mesas diferentes nomeiam/calibram essas regras de forma
  distinta, o que já é fonte de confusão para quem está começando.
- **Target market/languages:** Brasil (português) como mercado-alvo; inglês
  para fontes primárias das próprias mesas (empresas americanas).
- **Search intent:** informational + commercial (decisão de qual mesa
  escolher está embutida na pergunta).
- **Time sensitivity:** date-sensitive — planos, valores e regras de mesas
  proprietárias mudam com frequência; validade recomendada até 2026-10-10.
- **Evidence threshold:** toda regra citada precisa vir da página oficial da
  própria mesa (fonte primária) ou da experiência direta de Wesley, nunca de
  terceiro sem verificação.

## Coverage Matrix

| Market | Native language | Local queries | Competitive sample | Primary/audience/commercial sources | Status |
| --- | --- | --- | --- | --- | --- |
| Brasil (audiência) | pt-BR | 1 (herdada de pesquisa anterior) | 10+ canais BR mapeados | 1 (YLOS, site em pt-BR) | complete |
| EUA (mesas, fonte primária) | en | 4 (acesso direto aos sites oficiais) | — | 2 completas (Bulenox, YLOS), 2 bloqueadas (Take Profit, Apex) | partial |

Para pesquisa estratégica de canal, cobrir no mínimo cinco mercados e quatro
idiomas, analisar 20 fontes rastreáveis e incluir 12 referências competitivas.
Qualquer exceção deve ser explicada abaixo.

- **Coverage exception:** este é um brief operacional de vídeo sobre um tema
  vertical estreito (regras de reprovação de mesas específicas), não uma
  pesquisa estratégica de canal. O padrão de 5 mercados/4 idiomas do
  `core/policies/reference-modeling.policy.md` foi criado para pesquisa de
  posicionamento internacional; aqui os "mercados" relevantes são as próprias
  mesas (fontes primárias em inglês) e o público brasileiro (consultas em
  português), não geografias culturais distintas. A pesquisa de concorrência
  BR já existe de auditoria anterior
  (`data/references/browser/20260708T175033876Z-mesas-proprietarias-concorrentes/`)
  e foi reaproveitada aqui em vez de repetida.

## Query Log

| Date | Market | Language | Query | Purpose | Result |
| --- | --- | --- | --- | --- | --- |
| 2026-07-10 | EUA (Take Profit Trader) | en | acesso direto a `takeprofittrader.com/faqs/` | regras de avaliação | 404 — URL não existe |
| 2026-07-10 | EUA (Take Profit Trader) | en | acesso direto à home | contexto geral do modelo | 200 — coletado (marketing, não regra detalhada) |
| 2026-07-10 | EUA (Take Profit Trader) | en | acesso à Knowledge Base (Zendesk) | regras detalhadas | 403 — bloqueio de acesso automatizado |
| 2026-07-10 | EUA (Apex Trader Funding) | en | acesso direto a `/how-it-works/` | regras de avaliação | 403 — bloqueio Cloudflare explícito |
| 2026-07-10 | EUA (Bulenox) | en | acesso direto a `/rules/` | regras de avaliação | 404 — URL não existe |
| 2026-07-10 | EUA (Bulenox) | en | acesso à home | planos, drawdown, meta de lucro | 200 — coletado, dados primários de conta |
| 2026-07-10 | EUA/BR (YLOS Trading) | pt-BR | acesso direto a `/rules/` | regras de avaliação | 404 — URL não existe |
| 2026-07-10 | EUA/BR (YLOS Trading) | pt-BR | acesso à home (site já em português) | modelo de avaliação, FAQ | 200 — coletado, FAQ confirma mecanismo de reprovação |

## Reference Candidates

| Candidate | Type | Why this source matters | Access/status | Risk |
| --- | --- | --- | --- | --- |
| `bulenox.com` (home) | primary | dados reais de drawdown e meta de lucro por tamanho de conta | coletado (`data/references/browser/20260710T020920633Z-bulenox-home/`) | low |
| `ylostrading.com` (home + FAQ) | primary | site já em português; FAQ confirma o mecanismo central de reprovação (estourar drawdown antes de bater a meta) | coletado (`data/references/browser/20260710T021024460Z-ylos-home/`) | low |
| `takeprofittrader.com` (home) | primary | contexto do modelo "one step", sem detalhe de regra de reprovação | coletado (`data/references/browser/20260710T020628996Z-takeprofit-home/`) | low |
| Take Profit Knowledge Base (Zendesk) | primary | teria as regras detalhadas de reprovação | bloqueado (403) — não coletado | — |
| Apex Trader Funding — how it works | primary | teria as regras detalhadas de reprovação | bloqueado (403, Cloudflare) — não coletado | — |
| Vídeos anteriores do próprio Wesley (Apex, Lucid) | primary (experiência própria) | maior autoridade disponível — Wesley já operou e já ensinou essas mesas | referenciado do canal, não recoletado nesta pesquisa | low |
| Varredura competitiva BR (mesa proprietária + NinjaTrader) | competitive | mapeia como concorrentes brasileiros tratam o tema hoje | reaproveitado de `data/references/browser/20260708T175033876Z-mesas-proprietarias-concorrentes/` | low |

## Source Notes

| Source | Claim/evidence | Date | Confidence | Limitation |
| --- | --- | --- | --- | --- |
| Bulenox (home) | Contas de $25K a $250K têm meta de lucro e limite de drawdown crescentes e proporcionais (ex.: conta de $25K = meta de $1.500, drawdown de $1.500); todas as contas dão 100% dos primeiros $10.000 sacados. | 2026-07-10 | high (dado estrutural direto do site oficial) | não detalha regra de consistência entre dias, só valores de conta |
| YLOS Trading (FAQ, pt-BR) | O modelo de avaliação é: operar em ambiente simulado até bater a meta de lucro sem estourar o limite de drawdown; existem 4 tipos de plano com regras de rigidez diferentes. | 2026-07-10 | high (FAQ oficial da própria mesa, já em português) | não lista valor exato de drawdown por conta nesta página; central de ajuda própria não foi visitada |
| Take Profit Trader (home) | Modelo "one step", conta PRO alcançada em mínimo 5 dias de operação, saque possível desde o primeiro dia da conta PRO, PRO+ oferece drawdown EOD em vez de intraday. | 2026-07-10 | medium (página é majoritariamente promocional, comparação com "outras empresas" não é independente) | não obtive a regra detalhada de reprovação (Knowledge Base bloqueada) |
| Canal do próprio Wesley | Já produziu vídeos específicos sobre Apex e sobre Lucid Trader — evidencia experiência direta e atualizada com essas mesas. | auditoria de 2026-07-08 | high (mas é fonte não-independente sobre o desempenho do próprio Wesley — tratar como claim pessoal a confirmar, não fato pronto) | não recoletei o conteúdo desses vídeos nesta pesquisa |

## Negative Evidence and Contradictions

- **Saturation signals:** nenhum sinal de saturação específico deste subtema
  (regras de reprovação); é mais técnico/utilitário que os temas de tendência
  já mapeados no dossiê de marketing digital.
- **Queries with weak/no results:** URLs adivinhadas para páginas de regras
  (`/faqs/`, `/rules/`) retornaram 404 em 2 das 4 mesas — indica que essas
  mesas não usam URL padronizada para regras, ou colocam essa informação
  atrás de login/central de ajuda separada.
- **Cross-market contradictions:** nenhuma contradição direta encontrada;
  Bulenox e YLOS confirmam o mesmo mecanismo central (bater meta de lucro sem
  estourar drawdown), o que sustenta a hipótese de trabalho.
- **Availability or selection bias:** 2 das 4 mesas mais citadas pelo canal
  (Take Profit, Apex) bloquearam acesso automatizado (403/Cloudflare) — a
  pesquisa ficou mais forte em Bulenox e YLOS. É lacuna real: o roteiro não
  deve tratar Bulenox/YLOS como representativas de todas as mesas sem
  ressalva.

## What Must Not Be Copied

- Assunto escolhido apenas porque performou em uma referência.
- Frases, títulos, thumbnails, sequência, cenas ou identidade reconhecíveis.
- Alegações promocionais sem verificação independente.
- Material sem licença ou origem conhecida.
- Texto promocional das próprias mesas ("a melhor do mercado", comparações
  com concorrentes) — é marketing, não avaliação independente.
- Valor específico de drawdown/meta de lucro sem confirmar a data de coleta
  no roteiro (esses valores mudam com frequência).
- Estrutura, tom ou expressão dos concorrentes brasileiros mapeados na
  varredura competitiva — usar só como sinal de mercado.
- Depoimentos exibidos nos sites das mesas — são material promocional
  selecionado pela própria empresa, não evidência independente de resultado.

## Handoff to Pattern Intelligence

- **Files ready for analysis:** este arquivo (`01-research-brief.md`);
  evidências brutas em `data/references/browser/20260710T020628996Z-takeprofit-home/`,
  `.../20260710T020920633Z-bulenox-home/`, `.../20260710T021024460Z-ylos-home/`.
- **Contradictions to resolve:** nenhuma contradição factual pendente; a
  lacuna é de cobertura (Take Profit e Apex sem regra detalhada), não de
  conflito entre fontes.
- **Unknowns that remain:** valor exato de drawdown/meta de lucro para Take
  Profit e Apex; regra específica de consistência entre dias operados (não
  confirmada para nenhuma das 4 mesas nesta rodada); Wesley precisa confirmar
  se os números dos vídeos antigos dele (Apex, Lucid) ainda estão atualizados.
- **Explicit instruction:** `Research não pode seguir diretamente para Script.`

## Quality Checklist

- [x] A pergunta é específica e respondível.
- [x] Mercados, idiomas e validade temporal estão definidos.
- [x] A matriz mínima de cobertura foi cumprida ou a exceção foi justificada.
- [x] Consultas nativas e resultados negativos foram registrados.
- [x] A amostra inclui fontes primárias e competitivas; sinais de audiência e
      comerciais herdados da auditoria de canal já existente.
- [x] Fatos centrais têm fonte primária ou lacuna explícita.
- [x] Cada referência tem finalidade e limitação.
- [x] Itens proibidos de copiar estão registrados.
- [x] O handoff aponta somente para Pattern Intelligence.

## Approval Status

- **Status:** `approved`
- **Reviewed by:** Claude (Global Reference Scout)
- **Reviewed at:** 2026-07-10T02:15:00Z

## Next Step

Executar `research-to-pattern.workflow.md` e preencher
`02-pattern-analysis.md`. Após registrar **Status** como `approved`, executar
`workflow-advance`.

## Stop Conditions

- Pergunta, mercado ou evidência necessária estão indefinidos.
- Fonte central não é rastreável.
- A pesquisa pretende copiar assunto ou expressão.
- Há risco de licença, privacidade ou segurança sem mitigação.
- Alguém solicita envio direto da pesquisa ao Script Strategist.
