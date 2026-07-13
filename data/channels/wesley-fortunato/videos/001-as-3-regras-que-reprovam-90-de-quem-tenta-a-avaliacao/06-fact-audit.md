# 06 — Fact and Originality Audit: As 3 regras que reprovam 90% de quem tenta a avaliação

## Purpose

Bloquear produção até que fatos, promessas, originalidade, direitos e riscos do
roteiro estejam verificados.

## Responsible Agent

**Fact Auditor**

## Required Inputs

- `05-script.md`.
- `04-packaging.json` aprovado.
- `01-research-brief.md` e fontes rastreáveis.
- Políticas de originalidade e referência.

## Required Outputs

- Matriz completa de claims e evidências.
- Auditorias de originalidade, promessa e direitos.
- Decisão `approved`, `conditional` ou `rejected`.
- Correções específicas para o Script Strategist.

## Claims List

| ID | Claim | Source needed? | Source/evidence | Verification status | Required action |
| --- | --- | --- | --- | --- | --- |
| `C-001` | `[afirmação]` | `[yes/no]` | `[fonte]` | `[pending/verified/failed]` | `[ação]` |

## Originality Check

- **Copied wording risk:** `[low/medium/high + evidência]`
- **Copied structure risk:** `[low/medium/high + evidência]`
- **Copied visual concept risk:** `[low/medium/high + evidência]`
- **Transformative choices:** `[o que torna a execução própria]`

## Reference Dependency Check

- O conceito funciona sem a referência? `[yes/no + justificativa]`
- Há elemento reconhecível demais? `[lista]`
- A pesquisa passou por Pattern Intelligence? `[yes/no]`

## Exaggerated Promise Check

- **Packaging claim supported:** `[yes/no]`
- **Script payoff proportional:** `[yes/no]`
- **Missing caveats:** `[lista]`

## Copyright Risk

- **Assets/quotes requiring permission:** `[lista]`
- **License status:** `[status]`
- **Attribution required:** `[lista]`

## AI Disclosure Risk

- **Synthetic material planned:** `[lista]`
- **Could it be mistaken for real evidence?** `[yes/no]`
- **Disclosure required:** `[yes/no + placement]`

## Approval Decision

- **Decision:** `pending`
- **Reason:** `[justificativa]`
- **Audited by:** `[nome diferente do autor, quando possível]`
- **Audited at:** `[ISO 8601]`

## Required Fixes

1. `[arquivo/trecho → correção → responsável]`

## Quality Checklist

- [ ] Todo claim material possui status e evidência.
- [ ] Números incluem unidade, período e contexto.
- [ ] Fato, opinião, inferência e experiência estão separados.
- [ ] Originalidade e dependência de referência foram testadas.
- [ ] Promessa exagerada, copyright e disclosure foram avaliados.
- [ ] A decisão de aprovação está explícita.

## Approval Status

- **Status:** `pending`
- **Production gate:** `blocked`

Para liberar produção, o Fact Auditor deve registrar **Decision** como `approved`
e **Production gate** como `open`. O Workflow Runner exige ambos.

## Next Step

Se `approved`, preencher `07-video-direction.json`. Caso contrário, retornar ao
Script Strategist e repetir esta auditoria.

## Stop Conditions

- Claim central não pode ser verificado.
- Há citação, dado ou experiência fabricada.
- A correção mudaria tese ou packaging.
- Direitos ou disclosure permanecem indefinidos.
- O auditor está sendo solicitado a aprovar sem evidência.
