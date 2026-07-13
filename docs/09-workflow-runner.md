# Workflow Runner

O Workflow Runner da Fase 4 controla a sequência operacional de cada vídeo. Ele
não executa IA, pesquisa, produção, renderização ou publicação. Sua função é
ler aprovações escritas, impedir saltos e registrar cada transição.

## Estado canônico

Cada projeto de vídeo contém `workflow-state.json`, validado por
`core/schemas/workflow-state.schema.json`.

```text
research_pending
→ pattern_pending
→ concept_pending
→ packaging_pending
→ packaging_approved
→ script_pending
→ audit_pending
→ production_ready
→ distribution_ready
→ published
→ postmortem_done
```

`status` é a etapa atual, `blocked_reasons` explica o gate que falhou e `history`
é um log append-only de inicialização, avanço, reabertura e tasks geradas.

## Comandos

```bash
# Visão de todos os vídeos
npm run workflow-status

# Visão de um canal ou vídeo
npm run workflow-status -- felipe
npm run workflow-status -- felipe 003

# Avançar exatamente um estado
npm run workflow-advance -- felipe 003 --actor=felipe --note="pesquisa aprovada"

# Confirmar publicação humana
npm run workflow-advance -- felipe 003 --actor=felipe --confirm-published

# Retornar a um estado anterior
npm run workflow-reopen -- felipe 003 script_pending \
  --actor=felipe --reason="claim factual precisa ser corrigido"

# Gerar ordem de serviço sem avançar o estado
npm run next-task -- felipe 003
```

O vídeo pode ser identificado pela pasta completa, pelo slug sem sequência ou
pelo número (`003`).

## Gates

| Estado atual | Evidência para avançar |
| --- | --- |
| `research_pending` | `01-research-brief.md`: `Status: approved` |
| `pattern_pending` | `02-pattern-analysis.md`: `Status: approved` |
| `concept_pending` | `03-original-concept.md`: `Status: approved` |
| `packaging_pending` | `04-packaging.json`: `approval_status = approved` |
| `packaging_approved` | packaging continua aprovado |
| `script_pending` | `05-script.md`: `Status: ready_for_audit` |
| `audit_pending` | auditoria aprovada/gate aberto, direção e plano aprovados |
| `production_ready` | `09-distribution-pack.md`: `Status: approved` |
| `distribution_ready` | flag humana `--confirm-published` |
| `published` | performance/growth aprovados e memória atualizada |

## Garantias

- Um comando avança no máximo um estado.
- Não existe comando de salto para frente.
- Gate reprovado preserva o estado e registra os bloqueios.
- Publicação nunca é inferida.
- Reabertura só retorna e exige ator e motivo.
- Escrita do estado é atômica.
- `npm run validate` exige estado em todo vídeo e confere histórico e identidade.

## Limites

O runner valida sinais explícitos; ele não avalia a qualidade intelectual do
conteúdo. A aprovação continua sendo responsabilidade do agente e do humano
definidos no workflow. Editar `workflow-state.json` manualmente quebra a trilha
de auditoria e não é um fluxo suportado.
