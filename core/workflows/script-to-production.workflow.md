# Script to Production Workflow

## Purpose

Auditar o roteiro e, somente após aprovação, transformá-lo em direção audiovisual
e plano de produção documentados, sem executar captação ou renderização.

## Required Inputs

- `05-script.md` completo.
- `04-packaging.json` aprovado.
- `01-research-brief.md` e fontes rastreáveis.
- DNA, voz e estilo visual do canal.
- Inventário de assets, recursos, prazo e restrições.

## Steps

1. O Fact Auditor inventaria claims do roteiro e do packaging.
2. Verificar fontes, números, citações, contexto, direitos e experiências.
3. Preencher `06-fact-audit.md` com evidência, confiança, ação e decisão.
4. Se houver correções, devolver ao Script Strategist e repetir a auditoria.
5. Bloquear produção até a decisão ser `approved`.
6. O Creative Director divide o roteiro aprovado em unidades narrativas.
7. Definir propósito, visual e áudio de cada cena em `07-video-direction.json`.
8. Mapear captação, assets, edição, áudio, motion, legendas e responsáveis.
9. Preencher `08-production-plan.md`.
10. Validar direção, direitos, viabilidade e alinhamento com packaging.
11. Obter confirmação humana antes de qualquer produção real.

## Responsible Agents

- Fact Auditor: dono do gate factual.
- Script Strategist: executa correções solicitadas.
- Creative Director: direção e plano após aprovação.
- Felipe: confirma experiências, recursos e início da produção.

## Output Files

- `06-fact-audit.md`.
- `05-script.md` corrigido, quando necessário.
- `07-video-direction.json`.
- `08-production-plan.md`.
- Briefs de assets e registros em `production/`.

## Quality Gates

- Todo claim material tem decisão e evidência.
- Auditoria está explicitamente `approved`.
- O roteiro auditado é a versão usada pela direção.
- Cada cena possui propósito, visual e áudio.
- Assets essenciais têm origem e direitos definidos.
- O plano é executável com recursos e prazo disponíveis.
- `07-video-direction.json` valida contra `video.schema.json`.

## Stop Conditions

- Auditoria está `conditional`, `rejected` ou incompleta.
- Correções alteram tese ou packaging sem retornar aos workflows anteriores.
- Há experiência não confirmada ou direito ausente.
- A direção exige representar como real algo não comprovado.
- O plano depende de API, renderização, FFmpeg ou integração não implementada.
- O responsável humano não autorizou o início da produção real.

## Next Workflow

Após confirmação humana, o Video Editor executa o corte a partir da direção e
do plano aprovados (`core/agents/video-editor.agent.md`). Após o arquivo final
e o `editing-log.md` aprovados, executar `distribution.workflow.md`. Antes
disso, o workflow termina no pacote de produção.
