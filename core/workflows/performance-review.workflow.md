# Performance Review Workflow

## Purpose

Transformar métricas fornecidas manualmente em diagnóstico prudente e hipóteses
testáveis, sem confundir desempenho observado com causalidade.

## Required Inputs

- Confirmação humana de publicação.
- Métricas com origem, janela, unidade e data de coleta.
- `03-original-concept.md`.
- `04-packaging.json`.
- `05-script.md`.
- `09-distribution-pack.md`.
- Baselines comparáveis, quando disponíveis.

## Steps

1. O Performance Auditor valida origem, período e definição das métricas.
2. Registrar dados recebidos sem corrigir ou estimar valores ausentes.
3. Comparar impressão/clique, retenção, recompensa e sinais de satisfação.
4. Relacionar pontos de queda a blocos do roteiro sem presumir causa.
5. Comparar resultado com hipótese de packaging e distribuição.
6. Considerar explicações alternativas e contexto do canal.
7. Separar observado, inferido e desconhecido.
8. Preencher resultado e evidências em `10-postmortem-template.md`.
9. Propor experimentos com uma variável principal.
10. Encaminhar diagnóstico ao workflow de postmortem.

## Responsible Agents

- Performance Auditor: responsável principal.
- Distribution Agent: fornece hipótese e contexto de publicação.
- Packaging Agent e Script Strategist: consultados sobre decisões anteriores.

## Output Files

- Seções de resultado e evidência em `10-postmortem-template.md`.
- Dados e contexto registrados no projeto do vídeo.
- Propostas preliminares em `experiments/`.

## Quality Gates

- Métricas têm origem, janela, unidade e baseline compatível.
- Diagnósticos apontam para evidência concreta.
- Inferência e causalidade não são confundidas.
- Explicações alternativas relevantes foram consideradas.
- Experimentos têm variável, métrica e condição de decisão.
- Resultados negativos e incertezas permanecem visíveis.

## Stop Conditions

- Métricas são incompletas, incompatíveis ou não rastreáveis.
- O conjunto de dados não corresponde ao vídeo analisado.
- A amostra não sustenta a conclusão solicitada.
- Dados restritos ou pessoais não têm autorização.
- A análise tenta otimizar contra o DNA ou manipular métricas.
- Ainda não passou tempo suficiente para a janela definida.

## Next Workflow

Executar `postmortem.workflow.md` para consolidar aprendizados e decidir o que
entra na memória do canal.
