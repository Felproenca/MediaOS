# External Repos — Supervision Layer

Nenhum repositório externo entra direto no núcleo do MediaOS. Todo repositório
passa por registro, avaliação, classificação e decisão explícita antes de
qualquer integração. Esta camada complementa (não substitui)
`docs/08-external-repositories.md` e o catálogo em
`data/references/raw/repositories.json`: o catálogo registra a triagem
inicial; esta camada opera a supervisão contínua e a decisão de integração.

## Estrutura

- `registry.json`: lista de repositórios supervisionados, com `status` e
  `classification`.
- `evaluations/`: uma avaliação por repositório, a partir de
  `_evaluation-template.md`.
- `adapters/`: código de adaptação isolado, só depois de uma decisão
  `create_adapter` registrada na avaliação. Vazio até existir essa decisão.
- `rejected/`: registro do que foi avaliado e recusado, para não reabrir a
  mesma discussão sem novo motivo.

## Classificações possíveis

```text
reference_only
tool_candidate
adapter_candidate
pattern_source
architecture_reference
deprecated
rejected
```

## Fluxo de trabalho

```bash
npm run repo-add -- <name> <url> [--local-path=<caminho>]
npm run repo-evaluate -- <name>
# preencher a avaliação gerada em external-repos/evaluations/<name>.evaluation.md
npm run repo-status -- <name>
npm run repo-list
```

`repo-add` só registra metadados de governança (nome, URL, caminho local). Ele
não clona, não instala e não executa nada do repositório. `repo-evaluate` cria
o arquivo de avaliação a partir do template; o preenchimento e a decisão
continuam manuais, feitos pela IA ou humano responsável pela demanda.

## Regra principal

Nenhum código de repositório supervisionado deve ser copiado para `apps/`,
`engine/`, `core/` ou `tools/` sem que a avaliação correspondente registre
`Recommended Integration Strategy: create_adapter` (ou equivalente) e passe
pelos gates de `docs/05-quality-gates.md`.
