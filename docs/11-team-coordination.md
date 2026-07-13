# Team Coordination Layer

A Team Coordination Layer permite que Codex, Claude, Mimo e Felipe colaborem
entre sessões por handoffs locais, persistentes e auditáveis. Ela não inicia
processos, não chama APIs e não abre automaticamente a sessão de outra IA.

## Estrutura

```text
coordination/
├── inbox/
│   ├── claude/
│   ├── codex/
│   ├── mimo/
│   └── felipe/
├── handoffs/
├── decisions/
├── locks/
└── team-state.json
```

- `inbox/<agente>/`: handoffs abertos cujo destinatário é o agente.
- `handoffs/`: arquivo imutável dos handoffs encerrados.
- `decisions/`: decisões compartilhadas que precisem de documento próprio.
- `locks/`: locks de artefatos adquiridos ao assumir uma demanda.
- `team-state.json`: histórico global append-only das transições.

Nenhum desses JSONs deve ser editado manualmente.

## Início obrigatório de sessão

Cada IA consulta sua inbox antes de começar:

```bash
npm run team-inbox -- codex
npm run team-inbox -- claude
npm run team-inbox -- mimo
```

Felipe pode consultar:

```bash
npm run team-inbox -- felipe
npm run team-status
```

Encontrar um handoff não significa assumi-lo silenciosamente. O agente deve
conferir objetivo, entradas, saídas, decisões, incertezas e critério de aceite.

## Criar uma chamada

```bash
npm run team-request -- \
  --from=claude \
  --to=codex \
  --type=technical \
  --title="Adicionar validação" \
  --objective="Implementar a validação definida no artefato editorial." \
  --input="docs/especificacao.md" \
  --output="apps/cli/src/commands/validate.ts" \
  --acceptance="Build, testes e validate passam." \
  --next=claude
```

As opções `--input`, `--output`, `--decision`, `--uncertainty` e
`--acceptance` podem ser repetidas. Caminhos são relativos à raiz e não aceitam
`..`.

## Assumir e executar

```bash
npm run team-claim -- <handoffId> --actor=codex
npm run team-update -- <handoffId> in_progress \
  --actor=codex --note="Implementação iniciada."
npm run team-update -- <handoffId> review \
  --actor=codex --note="Pronto para revisão."
```

O claim:

1. confirma que o ator é o destinatário;
2. impede claim de handoff encerrado;
3. adquire locks para todos os arquivos de saída;
4. rejeita conflito com outro handoff ativo.

## Concluir, bloquear ou cancelar

```bash
npm run team-complete -- <handoffId> \
  --actor=codex \
  --result="Implementação concluída; build, testes e validate passaram."

npm run team-update -- <handoffId> blocked \
  --actor=codex \
  --note="Decisão de produto ausente."

npm run team-update -- <handoffId> cancelled \
  --actor=claude \
  --note="Demanda substituída por nova decisão."
```

Estados terminais arquivam o handoff e liberam seus locks. Se houver
`next_responsible`, o encerramento recomenda o retorno, mas não cria outro
handoff implicitamente.

## Estados

```text
requested
→ claimed
→ in_progress
→ review
→ completed
```

`blocked` e `cancelled` são saídas terminais controladas. Retorno de `review`
para `in_progress` é permitido.

## Regras de coesão

- Uma demanda possui uma IA responsável por vez.
- A IA não edita artefato bloqueado por outro handoff.
- Trabalho fora do papel da IA gera handoff; não gera alteração oportunista.
- O resultado durável vai para os arquivos de saída e para o handoff.
- Chat não substitui handoff.
- Felipe continua aprovando decisões irreversíveis.
- Chamada automática em tempo real só será possível com futuro Agent Runner.

