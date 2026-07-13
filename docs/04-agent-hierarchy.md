# Hierarquia de agentes

Na Fase 2, “agente” é uma responsabilidade operacional documentada em
`core/agents/`, não uma integração ativa com modelo. Os workflows em
`core/workflows/` encadeiam essas responsabilidades sem executá-las automaticamente.

## Cadeia executiva

1. **CEO — Felipe:** define estratégia, nomeia o CTO e conserva decisões
   irreversíveis.
2. **CTO — Codex:** governa arquitetura e nomeia o Gerente de Projetos.
3. **Gerente de Projetos — MediaOS Project Manager:** lê o estado, gera tasks e
   acompanha gates.
4. **Agente especialista:** executa somente a ordem de serviço da etapa.

Os limites completos estão em `docs/15-governance-and-command-chain.md`.

## Níveis operacionais

1. **Direção humana:** define objetivo, limites e aprova decisões de alto impacto.
2. **IA responsável pela demanda:** executa, registra decisões e entrega o artefato.
3. **IA revisora:** atua apenas quando o gate ou o risco exigir revisão independente.
4. **Ferramentas determinísticas:** CLI, schemas, testes e validações.

Não há edição concorrente do mesmo artefato. Um handoff deve informar objetivo,
arquivos alterados, decisões, pendências e critério de aceite.
