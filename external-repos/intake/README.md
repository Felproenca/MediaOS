# Repository Intake

Ponto de entrada rápido para novos links de repositórios externos. Adicionar
um link aqui **não aprova integração** — apenas registra o repositório com
`status: intake_pending` para supervisão futura.

## Um link por vez

```bash
npm run repo-intake -- https://github.com/owner/repo
```

Normaliza a URL, deriva `id`/`name` (`owner-repo` para GitHub), verifica
duplicidade e registra em `external-repos/registry.json` com
`status: intake_pending`, `classification: unclassified` e
`integration_decision: not_evaluated`.

## Vários links de uma vez

Crie um arquivo `.md` ou `.txt` com uma URL por linha (linhas vazias e
iniciadas com `#` são ignoradas) — veja `repo-links.example.md` — e rode:

```bash
npm run repo-intake-file -- external-repos/intake/repo-links.md
```

A saída resume total lido, adicionados, duplicados e inválidos.

## Fluxo completo

```text
intake (link recebido, intake_pending)
  → supervised (após npm run repo-evaluate)
  → evaluated (após preencher a avaliação e decidir)
  → approved_for_adapter | reference_only | rejected | archived
```

Nenhuma etapa clona, instala ou copia código do repositório. Consulte
`external-repos/README.md` para a regra completa de supervisão e o
`docs/08-external-repositories.md` para a política de origem.
