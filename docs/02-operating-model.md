# Modelo operacional

## Fluxo de canal

1. Criar o canal.
2. Definir DNA, audiência, pilares, voz e estilo visual.
3. Aprovar o modo (`creator` ou `dark`) em `memory.json`.
4. Alimentar estratégia com ideias, tópicos quentes e pesquisa de audiência.
5. Organizar referências, estudos e sinais de SEO no conhecimento do canal.
6. Registrar decisões e aprendizados duráveis.

## Áreas operacionais de um canal

| Área | Responsabilidade |
| --- | --- |
| `strategy/` | ideias, oportunidades e pesquisa de audiência |
| `knowledge/` | referências, estudos e SEO específicos do canal |
| `videos/` | projetos editoriais numerados |
| `assets/` | mídia e identidade exclusivas do canal |
| `automations/` | parâmetros e rotinas locais |
| `experiments/` | simulações e provas de conceito |
| `production/` | transcrições, cortes, timelines e renders |

Código, skills, políticas, schemas e assets compartilhados permanecem no núcleo
ou nos diretórios globais; não devem ser duplicados dentro de cada canal.

## Fluxo de vídeo

1. Pesquisa.
2. Análise de padrões.
3. Conceito original.
4. Packaging.
5. Roteiro.
6. Auditoria factual.
7. Direção audiovisual.
8. Plano de produção.
9. Distribuição.
10. Postmortem.

As etapas são gates, não mera burocracia. Uma etapa só avança quando seu
artefato contém informação suficiente para a próxima.

## Estados

- Canal: `draft`, `active`, `paused`, `archived`.
- Vídeo: `research_pending`, `pattern_pending`, `concept_pending`,
  `packaging_pending`, `packaging_approved`, `script_pending`, `audit_pending`,
  `production_ready`, `distribution_ready`, `published`, `postmortem_done`.

O estado canônico fica em `workflow-state.json`; transições são feitas pelo
Workflow Runner e nunca por edição manual do status.

## Registro

O conteúdo do chat é transitório. Qualquer decisão que altere produto, política,
canal ou vídeo deve ser registrada no arquivo correspondente.

Os templates da Fase 3 registram o gate dentro de cada artefato. Campos em branco
ou status `pending` não significam aprovação implícita. `memory.json` usa
`updated_at` e listas temáticas para receber somente aprendizados aprovados no
postmortem.
