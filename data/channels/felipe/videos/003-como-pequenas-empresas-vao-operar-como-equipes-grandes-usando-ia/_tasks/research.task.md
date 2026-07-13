# MediaOS Task

## Context

- Channel: `felipe`
- Video: `003-como-pequenas-empresas-vao-operar-como-equipes-grandes-usando-ia`
- Current Stage: `research`
- Workflow Status: `research_pending`
- Responsible Agent: Global Reference Scout
- Recommended Skill: `mediaos-reference-scout`
- Mode: `creator`
- Command Chain: CEO Felipe → CTO Codex → MediaOS Project Manager → Global Reference Scout

## Objective

Executar pesquisa ampla, rastreável e multilíngue; organizar sinais e referências para análise de padrões, sem propor roteiro.

## Required Reading

- `data/channels/felipe/channel-dna.md`
- `data/channels/felipe/audience.md`
- `data/channels/felipe/content-pillars.md`
- `data/channels/felipe/voice.md`
- `data/channels/felipe/visual-style.md`
- `core/agents/global-reference-scout.agent.md`
- `core/workflows/research-to-pattern.workflow.md`
- `.agents/skills/mediaos-reference-scout/SKILL.md`
- `core/policies/reference-modeling.policy.md`
- `core/policies/originality.policy.md`
- `core/templates/video/01-research-brief.md`

## Output File

- `data/channels/felipe/videos/003-como-pequenas-empresas-vao-operar-como-equipes-grandes-usando-ia/01-research-brief.md`

## Operating Rules

- Research nunca vai direto para Script.
- Referências são laboratório, não pauta final.
- Não copiar referências, formulações, estruturas reconhecíveis ou identidade.
- Preservar o Channel DNA e tratar Creator Mode e Dark Channel Mode de forma diferente.
- Executar somente esta etapa; não avançar o workflow manualmente.
- Salvar todo output no arquivo indicado.

## Quality Gate

- Definir intenção de busca, idiomas, mercados, consultas e critérios de seleção.
- Registrar candidatos com URL, origem, data de acesso, evidência e relevância.
- Distinguir fato, sinal, hipótese e lacuna; declarar explicitamente o que não pode ser copiado.
- Finalizar com `Status: approved` somente após revisão responsável.

## Stop Conditions

- A pesquisa não possui fontes rastreáveis ou diversidade suficiente.
- A demanda tenta transformar uma referência diretamente em pauta ou roteiro.
- Uma afirmação material não pode ser verificada.

## Prompt for Claude/Codex

Você está executando somente a etapa `research` do MediaOS.

Canal: `felipe`. Vídeo: `003-como-pequenas-empresas-vao-operar-como-equipes-grandes-usando-ia`. Modo: `creator`.

Atue como Global Reference Scout usando a skill `mediaos-reference-scout`.

Leia integralmente os arquivos listados em Required Reading e atualize somente `data/channels/felipe/videos/003-como-pequenas-empresas-vao-operar-como-equipes-grandes-usando-ia/01-research-brief.md`.

Executar pesquisa ampla, rastreável e multilíngue; organizar sinais e referências para análise de padrões, sem propor roteiro.

Aplique todas as Operating Rules, Quality Gate e Stop Conditions desta ordem de serviço.

Não altere `workflow-state.json`, não execute a próxima etapa e não chame APIs externas.

Ao terminar, informe objetivamente o arquivo salvo, as evidências usadas, o gate alcançado e qualquer bloqueio.
