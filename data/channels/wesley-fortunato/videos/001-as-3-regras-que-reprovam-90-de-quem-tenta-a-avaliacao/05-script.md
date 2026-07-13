# 05 — Script: As 3 regras que reprovam 90% de quem tenta a avaliação

## Purpose

Entregar a promessa do packaging em um roteiro original, verificável, falável e
estruturado para retenção.

## Responsible Agent

**Script Strategist**

## Required Inputs

- `04-packaging.json` com `approval_status: "approved"`.
- `03-original-concept.md`.
- `02-pattern-analysis.md`.
- DNA, audiência e voz do canal.

## Required Outputs

- Roteiro completo com função narrativa por bloco.
- Claims e proof points identificáveis.
- Notas de retenção e de execução por modo.
- Handoff para Fact Auditor.

## Packaging Approval Check

- **Packaging status:** `[deve ser approved]`
- **Approved by:** `[nome]`
- **Approved at:** `[ISO 8601]`
- **Title/promise being fulfilled:** `[copiar do packaging]`

> STOP: não preencher o roteiro enquanto o packaging estiver pendente ou rejeitado.

## Hook

`[primeiros segundos: tensão, especificidade e promessa]`

## Open Loop

- **Question opened:** `[pergunta]`
- **Expected payoff:** `[recompensa]`
- **Payoff location:** `[bloco]`

## Context

`[o mínimo necessário para entender por que isso importa]`

## Development Blocks

### Block 1 — [Function]

- **Narration/dialogue:** `[texto]`
- **Proof point:** `[dado, demonstração ou experiência]`
- **Visual need:** `[necessidade, não direção final]`
- **Retention risk:** `[risco]`

### Block 2 — [Function]

- **Narration/dialogue:** `[texto]`
- **Proof point:** `[evidência]`
- **Visual need:** `[necessidade]`
- **Retention risk:** `[risco]`

### Block 3 — [Function]

- **Narration/dialogue:** `[texto]`
- **Proof point:** `[evidência]`
- **Visual need:** `[necessidade]`
- **Retention risk:** `[risco]`

## Proof Points

| Claim | Proof required | Source/confirmation | Audit priority |
| --- | --- | --- | --- |
| `[claim]` | `[prova]` | `[fonte ou Felipe]` | `[low/medium/high]` |

## Pattern Interrupts

| Location | Mechanism | Narrative purpose | Risk |
| --- | --- | --- | --- |
| `[bloco]` | `[mudança]` | `[por que ajuda]` | `[risco de distração]` |

## Transitions

- `[bloco A → B: lógica e frase]`

## Payoff

`[resposta proporcional ao hook e ao open loop]`

## CTA

- **Action:** `[ação]`
- **Why it belongs here:** `[relação com valor entregue]`

## Retention Notes

- `[ponto de possível abandono e mitigação editorial]`

## Spoken Version Notes for Creator Mode

- `[respiração, naturalidade, experiência a confirmar, improviso permitido]`

## Narration Notes for Dark Channel Mode

- `[ênfase, pronúncia, pausas e como evitar voz genérica]`

## Quality Checklist

- [ ] Packaging está aprovado e foi copiado corretamente.
- [ ] Hook, desenvolvimento e payoff cumprem a mesma promessa.
- [ ] Cada bloco tem função narrativa.
- [ ] Claims e experiências estão marcados para auditoria.
- [ ] Pattern interrupts têm função, não frequência mecânica.
- [ ] A voz é específica ao modo do canal.

## Approval Status

- **Status:** `draft`
- **Prepared by:** `[nome]`
- **Prepared at:** `[ISO 8601]`

Quando o roteiro estiver completo e pronto para auditoria, altere **Status** para
`ready_for_audit`. O Workflow Runner não aceita outro valor para avançar.

## Next Step

Executar `script-to-production.workflow.md`, começando por
`06-fact-audit.md`, e então executar `workflow-advance`.

## Stop Conditions

- Packaging não está aprovado.
- Roteiro exige mudar tese, título ou promessa.
- Claim central não possui caminho de verificação.
- Research foi consultado sem Pattern Intelligence.
- Experiência de Felipe foi inventada ou não confirmada.
