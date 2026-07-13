# Avaliação técnica — cinco ideias de integração da Fase 6

## Decisão resumida

Nenhuma ideia deve ser implementada dentro deste handoff. A melhor próxima
candidata é a Ideia 2, por fechar um loop editorial já pertencente ao MediaOS
sem introduzir provedor, renderização ou dependência externa. Cada implementação
aprovada deve nascer em demanda separada, com schema, migração e testes próprios.

| Ideia | Viabilidade | Prioridade | Recomendação |
| --- | --- | --- | --- |
| 2. Postmortem → padrões | alta | P1 | desenhar agora; implementar após decisão de Felipe |
| 3. Tool health nos gates | média | P2, reformulada | usar preflight contextual; não bloquear todo workflow |
| 1. Governança para INEMA | média | P3 | piloto contratual futuro, sem acoplar os núcleos |
| 5. Taxonomia A–F | média | parking lot | esperar abertura da produção e evidência de uso |
| 4. Artifact efêmero | alta, sem código | Claude | executar como prática, fora do produto |

## Ideia 1 — MediaOS como governança do ecossistema INEMA

É tecnicamente possível reutilizar contratos de auditoria e conceitos do runner,
mas o Workflow Runner atual resolve vídeos dentro de `data/channels/` e valida
artefatos MediaOS específicos. Conectá-lo diretamente a outros repositórios
criaria acoplamento prematuro.

Desenho recomendado:

1. definir um contrato de entrada e saída independente de filesystem;
2. testar um único pacote INEMA exportado para uma área de intake;
3. executar auditoria no MediaOS sem escrever no repositório de origem;
4. devolver um relatório versionado, nunca uma aprovação automática.

Critérios antes de implementar: caso piloto escolhido, ownership, política de
direitos, formato de intercâmbio e decisão explícita entre adapter ou operação
manual. Prioridade P3.

## Ideia 2 — fechar o loop postmortem → padrão

É a integração de maior valor imediato. `retention-patterns.json` já possui IDs
estáveis, mas `evidence` mistura origem externa e resultado operacional em texto.
O postmortem pode citar quais padrões foram aplicados e alimentar evidência por
vídeo sem afirmar causalidade.

Desenho recomendado:

- adicionar ao postmortem uma lista `applied_pattern_ids`;
- criar evidência estruturada separada, com `video_id`, janela, métricas,
  baseline, resultado, contexto e nível de confiança;
- manter a evidência de origem do padrão imutável;
- fazer a atualização somente após postmortem aprovado;
- impedir ID inexistente e duplicidade do mesmo vídeo;
- registrar correlação e hipótese, nunca “padrão vencedor” automaticamente.

Impacto: `postmortem.schema.json`, `pattern.schema.json`, templates, validação,
runner/memory manager e testes de migração dos padrões existentes. Prioridade P1,
dependente de decisão de produto e especificação própria.

## Ideia 3 — tool health como precondição

Usar disponibilidade como gate global seria frágil. `tool-health.json` é um
snapshot de versão/saúde e pode estar desatualizado; além disso, fact audit não
depende necessariamente de Whisper. Um vídeo pesquisado por fontes textuais não
deve parar porque uma ferramenta de áudio está indisponível.

Reformulação recomendada:

- a task declara capacidades necessárias para aquela execução;
- `next-task` mostra preflight quando a etapa realmente depende da ferramenta;
- falha gera bloqueio operacional contextual, não mudança editorial universal;
- exigir freshness máxima do health check antes de usá-lo;
- manter gates editoriais separados de readiness técnico.

Exemplos: Whisper é requisito apenas quando há transcrição pendente; FFmpeg,
quando existe probe/conversão necessária; Playwright, quando a aquisição exige
página navegável. Prioridade P2 após estabilizar o Execution Handoff.

## Ideia 4 — Artifact efêmero produzido por Claude

Não exige código ou mudança arquitetural. Pode ser usado como artefato privado
de trabalho, desde que qualquer decisão durável seja transferida para o arquivo
canônico do MediaOS. Ownership: Claude.

## Ideia 5 — taxonomia A–F no pattern schema

A taxonomia pode ampliar o vocabulário futuro, mas hoje não há evidência de que
as categorias atuais impeçam a operação editorial. Alterar o enum agora cria
migração e compromisso sem consumidor ativo.

Antes de implementar:

1. documentar a taxonomia A–F com exemplos e fronteiras;
2. mapear sobreposição com `hook`, `retention`, `visual`, `editing` e
   `thumbnail`;
3. coletar pelo menos três padrões reais que não caibam no schema atual;
4. decidir entre novas categorias, tags compostas ou um campo de domínio.

Manter em parking lot até a fase de produção. Se ativada, exige política de
direitos de imagem para referências de pessoas reais.

## Ordem recomendada

1. Felipe decide se quer abrir o desenho da Ideia 2.
2. Após uso real do `next-task`, avaliar a versão contextual da Ideia 3.
3. Pilotar a Ideia 1 somente quando houver um projeto INEMA concreto.
4. Manter a Ideia 5 sem alteração de schema até haver demanda observável.

Nenhuma dessas recomendações autoriza implementação automática.
