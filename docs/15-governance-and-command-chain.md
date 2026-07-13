# Governança e cadeia de comando

O MediaOS adota uma cadeia simples de autoridade:

```text
Felipe, CEO
  └── nomeia Codex, CTO
      └── nomeia MediaOS Project Manager
          └── aciona o agente especialista da etapa
```

O CEO é humano e conserva estratégia, packaging, publicação e decisões
irreversíveis. O CTO responde por arquitetura, código, schemas, ferramentas,
testes e contratação do Gerente de Projetos. O Gerente de Projetos não é um
novo provedor de IA: é a função operacional que lê o estado e gera ordens de
serviço pelo `next-task`.

Claude, Codex e Mimo não se tornam subordinados permanentes de uma tarefa. Cada
demanda é atribuída à IA mais adequada, com um único responsável por vez. A Team
Coordination Layer registra a troca de responsabilidade entre sessões; a
Execution Handoff Layer registra a ordem de serviço editorial.

## Limites de autoridade

| Papel | Pode | Não pode |
| --- | --- | --- |
| CEO | definir prioridade, nomear CTO, aprovar packaging e publicação | dispensar direitos, políticas ou trilha de auditoria |
| CTO | nomear PM, alterar código e contratos com testes | aprovar pelo CEO ou assumir autoria editorial |
| Gerente de Projetos | gerar tasks, acompanhar gates e escalar bloqueios | editar estado, aprovar artefatos ou pular etapa |
| Agente especialista | produzir o output da task dentro do contrato | executar a etapa seguinte ou mudar a cadeia de comando |

Os contratos completos estão em `core/agents/ceo.agent.md`,
`core/agents/cto.agent.md` e `core/agents/project-manager.agent.md`.
