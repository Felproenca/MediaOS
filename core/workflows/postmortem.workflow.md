# Postmortem Workflow

## Purpose

Encerrar o ciclo do vídeo convertendo diagnóstico de performance em aprendizados
duráveis, experimentos e próximos passos sem racionalização retrospectiva.

## Required Inputs

- `10-postmortem-template.md` com dados e diagnóstico preliminar.
- Todos os artefatos do vídeo.
- `memory.json` do canal.
- Backlog em `strategy/ideas/`.
- Experimentos existentes e postmortems comparáveis.

## Steps

1. O Performance Auditor confirma evidências, limitações e confiança.
2. Reconstruir decisões do ciclo com base nos arquivos, não na memória do chat.
3. Identificar o que funcionou, falhou e permaneceu inconclusivo.
4. Separar aprendizado específico do vídeo de padrão potencialmente transferível.
5. O Growth Manager compara o resultado com ciclos anteriores.
6. Definir ações, experimentos e perguntas de pesquisa.
7. Atualizar `10-postmortem-template.md` com decisão final.
8. Atualizar `memory.json` apenas com aprendizados duráveis.
9. Priorizar ideias ou revisões em `strategy/ideas/`.
10. Enviar padrões candidatos ao Pattern Intelligence Agent.
11. Solicitar revisão do Channel Architect se a evidência desafiar o DNA.
12. Marcar o ciclo como encerrado somente após todos os registros.

## Responsible Agents

- Performance Auditor: integridade do diagnóstico.
- Growth Manager: consolidação e priorização.
- Pattern Intelligence Agent: valida padrões candidatos.
- Channel Architect: revisa mudanças estratégicas.
- Felipe: decide conflitos e alterações de alto impacto.

## Output Files

- `10-postmortem-template.md` concluído.
- `memory.json` atualizado.
- Experimentos em `experiments/`.
- Prioridades em `strategy/ideas/`.
- Solicitações de pesquisa ou revisão registradas em arquivo.

## Quality Gates

- Decisões do ciclo são rastreáveis aos artefatos.
- Observação, inferência e aprendizado durável estão separados.
- Memória não contém conclusão baseada em um único sinal fraco.
- Cada ação tem responsável e critério de decisão.
- Padrões candidatos foram enviados para validação, não promovidos diretamente.
- Mudanças de DNA têm aprovação do Channel Architect e de Felipe.

## Stop Conditions

- Performance review está incompleta ou sem dados rastreáveis.
- Arquivos do ciclo não correspondem à versão publicada.
- A conclusão ignora explicações alternativas relevantes.
- Há tentativa de transformar tendência isolada em regra.
- Ação proposta contradiz política ou identidade do canal.
- Uma decisão estratégica exige aprovação humana ainda ausente.

## Next Workflow

Iniciar um novo `create-video.workflow.md` com os aprendizados aprovados. Quando a
evidência exigir mudança estrutural do canal, retornar a
`create-channel.workflow.md` para revisão controlada.
