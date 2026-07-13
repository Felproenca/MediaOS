# Research to Pattern Workflow

## Purpose

Transformar uma pergunta editorial e referências rastreáveis em inteligência de
padrões, impedindo que pesquisa bruta chegue a conceito, packaging ou roteiro.

## Required Inputs

- `01-research-brief.md` com pergunta, hipótese e escopo.
- DNA, audiência, voz e estilo visual do canal.
- Política de modelagem de referências.
- Dossiês existentes ou autorização para pesquisa documental.

## Steps

1. O Global Reference Scout valida pergunta, recorte e tipo de evidência necessário.
2. Criar a matriz de cobertura por mercado, idioma, tipo de fonte e amostra mínima.
3. Separar pesquisa factual, pesquisa de audiência, sinais comerciais e observação competitiva.
4. Executar e registrar consultas no idioma nativo de cada mercado.
5. Coletar fontes e registrar origem, data, evidência, licença e limitações.
   Quando a evidência depender do navegador, usar a política de Browser Research
   e salvar a captura em `data/references/browser/`.
6. Registrar evidência negativa, buscas sem resultado, saturação, conflitos e lacunas.
7. Rejeitar ou colocar em quarentena referências inseguras.
8. Conferir o gate de cobertura antes de formular recomendação.
9. Atualizar lacunas e conflitos em `01-research-brief.md`.
10. O Pattern Intelligence Agent recebe apenas os dossiês salvos.
11. Decompor referências em mecanismos, contexto e sinais observáveis.
12. Avaliar evidência, transferibilidade e risco de semelhança entre mercados.
13. Registrar padrões aprovados, rejeitados e incertos em `02-pattern-analysis.md`.
14. Atualizar coleções globais somente quando o padrão for reutilizável e bem sustentado.

## Responsible Agents

- Global Reference Scout: coleta e qualificação.
- Pattern Intelligence Agent: abstração e decisão.
- Fact Auditor: consultado somente para risco factual alto.

## Output Files

- `01-research-brief.md` atualizado.
- Dossiês em `data/references/raw/` ou `knowledge/references/`.
- `02-pattern-analysis.md`.
- Análises em `data/references/analyzed/`.
- Rejeições justificadas em `data/references/rejected/`.
- Atualizações aprovadas em `data/patterns/`.

## Quality Gates

- Toda fonte é rastreável e sua finalidade está registrada.
- Pesquisa estratégica de canal cobre ao menos cinco mercados e quatro idiomas,
  com mercado-alvo, mercado anglófono e três mercados externos relevantes.
- O dossiê estratégico contém ao menos 20 fontes, incluindo 12 referências
  competitivas distribuídas, fontes primárias, sinais de audiência e sinais
  comerciais; exceções são justificadas no próprio arquivo.
- Consultas, idiomas, mercados, datas e resultados negativos estão registrados.
- Pesquisa factual e referência criativa estão separadas.
- Cada padrão explica mecanismo, evidência, contexto e risco.
- Nenhum padrão é apenas assunto, frase ou estética copiada.
- O DNA do canal foi usado para avaliar transferibilidade.
- `02-pattern-analysis.md` permite avançar sem consultar pesquisa bruta.

## Stop Conditions

- Pergunta ou escopo de pesquisa está indefinido.
- A cobertura geográfica, linguística ou de tipos de fonte está incompleta.
- A recomendação depende de um único mercado, idioma ou ranking.
- Fontes centrais não podem ser verificadas.
- A única intenção é reproduzir assunto ou execução de uma referência.
- Licença, segurança ou privacidade impede uso.
- O mecanismo não pode ser separado da expressão original.
- Há contradição de evidência que muda a conclusão e permanece sem tratamento.

## Next Workflow

Executar `pattern-to-concept.workflow.md`. Nunca enviar os dossiês diretamente ao
Script Strategist.
