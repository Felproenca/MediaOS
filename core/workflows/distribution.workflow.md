# Distribution Workflow

## Purpose

Preparar um pacote manual de publicação e reaproveitamento coerente com o vídeo
final, sem chamar APIs nem publicar automaticamente.

## Required Inputs

- Confirmação humana de que existe vídeo final aprovado.
- `04-packaging.json`.
- `05-script.md` e `06-fact-audit.md` aprovados.
- `08-production-plan.md`.
- DNA, audiência e voz do canal.
- Restrições de direitos e calendário.

## Steps

1. O Distribution Agent compara o vídeo final confirmado com promessa e roteiro.
2. Se houver divergência material, bloquear e devolver ao agente responsável.
3. Consolidar título principal e alternativas ainda válidas.
4. Escrever descrição, capítulos, comentário fixado e CTA.
5. Planejar recortes com contexto, formato, duração e objetivo próprios.
6. Definir checklist, dependências, responsável e data proposta.
7. Registrar hipótese de distribuição e métricas de decisão.
8. Preencher `09-distribution-pack.md`.
9. Conferir direitos, claims e consistência do pacote.
10. Entregar para publicação humana; não declarar publicação automaticamente.

## Responsible Agents

- Distribution Agent: responsável principal.
- Packaging Agent: consultado para mudança de embalagem.
- Fact Auditor: consultado para novos claims ou recortes sensíveis.
- Felipe: aprova e realiza ou delega a publicação manual.

## Output Files

- `09-distribution-pack.md`.
- Briefs em `production/editorial-cuts/`.
- Checklist e hipótese de publicação registrados.

## Quality Gates

- Vídeo final foi confirmado por humano.
- Packaging, abertura final e metadados são coerentes.
- Nenhum texto ou recorte cria claim novo.
- Capítulos e recortes preservam contexto.
- Direitos e configurações necessárias estão documentados.
- O pacote define hipótese e métrica para revisão posterior.

## Stop Conditions

- O vídeo final não existe ou não foi aprovado.
- O resultado diverge do roteiro auditado.
- Packaging mudou sem aprovação.
- Um recorte altera o sentido factual.
- Direitos permanecem incertos.
- A etapa exige API ou publicação automática.

## Next Workflow

Após publicação manual e coleta suficiente de dados, executar
`performance-review.workflow.md`.
