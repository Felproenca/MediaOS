# Roteamento de demandas entre IAs

Uma demanda tem **uma única IA responsável por vez**. Outras IAs podem revisar,
mas não editar o mesmo artefato simultaneamente.

| Demanda | IA principal | Entrega esperada |
| --- | --- | --- |
| Código, CLI, schemas, testes e arquitetura | Codex | mudança implementada e verificada |
| Pesquisa, tese, roteiro longo e coerência editorial | Claude | artefato editorial com fontes e incertezas |
| Triagem, extração estruturada, variações curtas e checklist | Mimo | saída concisa no template pedido |
| Direção de produto e decisão irreversível | Felipe | decisão registrada |

## Regras de escolha

- Se a demanda mistura áreas, escolha pela entrega final, não pela primeira etapa.
- Se o código for o resultado, Codex lidera e solicita insumos editoriais.
- Se o roteiro for o resultado, Claude lidera e solicita validações técnicas.
- Se o trabalho for repetitivo, curto e bem especificado, Mimo lidera.
- Alto risco factual pede revisão independente, mesmo quando a IA principal já
  conferiu o próprio trabalho.

## Contrato de handoff

Todo handoff contém:

1. objetivo;
2. arquivos de entrada e saída;
3. decisões já tomadas;
4. pontos incertos;
5. critério de aceite;
6. próximo responsável.

Handoffs entre sessões devem ser criados e acompanhados pela Team Coordination
Layer descrita em `docs/11-team-coordination.md`. Uma mensagem de chat pode
explicar contexto, mas não substitui o registro persistente.

## Regra de conflito

Os schemas e políticas vencem preferências de uma IA. A diretiva mestra vence
qualquer instrução local incompatível. Felipe decide ambiguidades de produto.
