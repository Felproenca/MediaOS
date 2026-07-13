# Create Video Workflow

## Purpose

Orquestrar o ciclo documental completo de um vídeo, criando a pasta do projeto e
avançando somente pelos workflows especializados aprovados.

## Required Inputs

- Canal com identidade aprovada e `memory.json` válido.
- Título de trabalho ou pergunta editorial inicial.
- Objetivo do vídeo, formato pretendido e restrições conhecidas.
- Capacidade e prazo de produção.

## Steps

1. Executar `npm run new-video -- <channelSlug> "<título>"`.
2. Confirmar que os dez artefatos editoriais e `workflow-state.json` foram criados.
3. Registrar pergunta, hipótese, fatos e lacunas em `01-research-brief.md`.
4. Executar `research-to-pattern.workflow.md`.
5. Executar `pattern-to-concept.workflow.md`.
6. Executar `concept-to-packaging.workflow.md`.
7. Executar `packaging-to-script.workflow.md`.
8. Executar `script-to-production.workflow.md`.
9. Após confirmação humana de produção concluída, executar `distribution.workflow.md`.
10. Após publicação e obtenção manual de dados, executar `performance-review.workflow.md`.
11. Encerrar com `postmortem.workflow.md`.
12. Atualizar o estado do vídeo apenas quando o gate correspondente estiver aprovado.

## Responsible Agents

- Concept Lab Agent: dono editorial inicial.
- Global Reference Scout e Pattern Intelligence Agent: pesquisa e padrões.
- Packaging Agent e Script Strategist: promessa e roteiro.
- Fact Auditor e Creative Director: segurança e produção.
- Distribution Agent, Performance Auditor e Growth Manager: publicação e aprendizado.
- Felipe: aprova gates humanos e confirma eventos reais.

## Output Files

- `01-research-brief.md`.
- `02-pattern-analysis.md`.
- `03-original-concept.md`.
- `04-packaging.json`.
- `05-script.md`.
- `06-fact-audit.md`.
- `07-video-direction.json`.
- `08-production-plan.md`.
- `09-distribution-pack.md`.
- `10-postmortem-template.md`.
- `workflow-state.json`.

## Quality Gates

- Nenhuma etapa consumiu pesquisa sem Pattern Intelligence.
- Conceito é original e aderente ao DNA.
- Packaging foi aprovado antes do roteiro.
- Auditoria foi aprovada antes da direção e do plano de produção.
- Cada output foi salvo e contém decisão de avanço.
- O Workflow Runner avançou somente um estado após cada gate.
- `npm run validate` aprova os JSONs do projeto.
- Eventos reais, como gravação e publicação, têm confirmação humana.

## Stop Conditions

- O canal não está pronto ou o projeto não possui objetivo.
- Um workflow anterior não passou no gate.
- Um agente tenta avançar por conteúdo mantido apenas no chat.
- A promessa muda sem retornar ao workflow responsável.
- Produção, publicação ou métrica é declarada sem evidência humana.
- O trabalho exige API, renderização ou integração fora do escopo.

## Next Workflow

Começar por `research-to-pattern.workflow.md`. Este workflow retorna a si mesmo
somente para coordenar o próximo gate; não substitui nenhum workflow especializado.
