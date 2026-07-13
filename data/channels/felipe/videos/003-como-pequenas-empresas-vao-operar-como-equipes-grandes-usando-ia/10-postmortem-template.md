# 10 — Performance Review and Postmortem: Como pequenas empresas vão operar como equipes grandes usando IA

## Purpose

Converter métricas fornecidas manualmente em diagnóstico, experimentos e
atualizações prudentes da memória do canal.

## Responsible Agent

**Performance Auditor**, com handoff para **Growth Manager**.

## Required Inputs

- Confirmação humana de publicação.
- Métricas com origem, unidade, período e data.
- Todos os artefatos aprovados do vídeo.
- Baselines e postmortems comparáveis.

## Required Outputs

- Diagnóstico separado entre observado, inferido e desconhecido.
- Padrões vencedores e perdedores candidatos.
- Próximos experimentos com critério de decisão.
- Instruções específicas de atualização de `memory.json`.

## Performance Data

- **Publish date:** `[ISO 8601]`
- **Video URL:** `[URL]`
- **Measurement window:** `[período]`
- **Data source:** `[origem manual]`
- **Impressions:** `[número]`
- **CTR:** `[percentual]`
- **Average view duration:** `[tempo]`
- **First 30s retention:** `[percentual]`
- **Revenue:** `[valor/moeda ou unavailable]`
- **RPM:** `[valor/moeda ou unavailable]`

## Retention Drop Points

| Timestamp | Drop | Script/scene context | Observation | Hypotheses |
| --- | --- | --- | --- | --- |
| `[tempo]` | `[valor]` | `[contexto]` | `[o que ocorreu]` | `[explicações possíveis]` |

## Comments Analysis

- **Themes:** `[temas recorrentes]`
- **Questions:** `[dúvidas]`
- **Trust signals:** `[sinais]`
- **Confusion or objections:** `[sinais]`
- **Representative comments:** `[trechos anonimizados]`

## What Worked

- `[decisão → evidência → confiança]`

## What Failed

- `[decisão → evidência → confiança]`

## Responsible Agent Diagnosis

- **Observed:** `[somente fatos nos dados]`
- **Inferred:** `[hipóteses com confiança]`
- **Unknown:** `[o que não pode ser concluído]`
- **Alternative explanations:** `[lista]`

## Winning Patterns to Save

- `[padrão candidato → evidência → enviar a Pattern Intelligence]`

## Losing Patterns to Avoid

- `[padrão candidato → evidência → condição de reteste]`

## Next Experiments

| Hypothesis | Single main variable | Metric | Decision rule | Owner |
| --- | --- | --- | --- | --- |
| `[hipótese]` | `[variável]` | `[métrica]` | `[regra]` | `[nome]` |

## Memory Update Instructions

- **Update `winning_patterns`:** `[itens validados, não hipótese isolada]`
- **Update `losing_patterns`:** `[itens validados]`
- **Update `title_patterns`:** `[itens]`
- **Update `thumbnail_patterns`:** `[itens]`
- **Update `hook_patterns`:** `[itens]`
- **Update `retention_notes`:** `[itens]`
- **Update `audience_comments`:** `[itens]`
- **Update `experiments`:** `[itens]`
- **Update `strategic_decisions`:** `[somente decisões aprovadas]`
- **Update `production_notes`:** `[itens]`
- **Set `updated_at`:** `[ISO 8601]`

## Quality Checklist

- [ ] Métricas têm origem, unidade e janela.
- [ ] Observação, inferência e causalidade estão separadas.
- [ ] Explicações alternativas foram consideradas.
- [ ] Um único vídeo não virou regra permanente sem ressalva.
- [ ] Experimentos têm variável e decisão mensuráveis.
- [ ] Atualizações de memória são específicas e aprováveis.

## Approval Status

- **Performance review:** `pending`
- **Growth review:** `pending`
- **Memory updated:** `no`

## Next Step

Executar `postmortem.workflow.md`, atualizar `memory.json` e iniciar o próximo
ciclo somente com aprendizados aprovados.

## Stop Conditions

- Métricas não têm origem, janela ou correspondência com o vídeo.
- Amostra não sustenta a conclusão.
- Há tentativa de inventar métricas ausentes.
- Diagnóstico contradiz o DNA sem revisão do Channel Architect.
- Atualização estratégica ainda não recebeu aprovação humana.
