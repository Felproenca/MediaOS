# Cronograma — primeiro mês (Wesley Fortunato)

- **Data:** 2026-07-08
- **Status:** proposta de cadência, não pauta aprovada individualmente —
  cada vídeo ainda passa pelo fluxo formal (`npm run new-video` → research →
  pattern → conceito → packaging → roteiro → auditoria → direção → Video
  Editor → distribuição).
- **Base:** as 8 hipóteses de `strategy/ideas/2026-07-08-hipoteses-de-pauta-inicial.md`,
  organizadas para resolver o maior risco do diagnóstico — **cadência
  irregular** — com 2 vídeos longos por semana + 1 recorte semanal da live
  de sábado (ritual que já existe, custo de produção zero).

## Por que essa cadência

- 2 vídeos longos/semana é sustentável para gravação solo e mantém o
  intervalo baixo o bastante para não quebrar hábito de retorno (o gap de
  semanas/meses identificado no diagnóstico é o problema a resolver, não
  volume).
- A live de sábado já acontece — o recorte semanal não exige gravação nova,
  só edição (`core/agents/video-editor.agent.md`), o que sustenta o
  Pilar 5 (Bastidores) sem esforço extra de produção.
- Nenhuma semana repete pilar nos dois vídeos longos — evita que a audiência
  perceba o canal como "só tutorial" de novo (o próprio risco que o
  reposicionamento tenta resolver).

## Semana 1

| | Pauta | Pilar | Formato | Insight-chave a costurar |
| --- | --- | --- | --- | --- |
| Vídeo 1 (já aberto: `001`) | As 3 regras que reprovam 90% de quem tenta a avaliação | Mesas Proprietárias | comparativo em tela | dor "não sabe qual mesa escolher" — mostrar regra específica, não opinião genérica |
| Vídeo 2 | O que eu faço nos 5 minutos depois de um stop | Psicologia do Trader (novo) | relato pessoal de Wesley | dor de maior urgência da audiência (medo pós-stop); é a estreia do pilar novo — sinaliza o reposicionamento já na primeira semana |
| Short | Recorte da live de sábado + "Atalhos que eu uso todo dia" | Bastidores / NinjaTrader | corte de live + short tutorial | prova social (live real) + utilidade rápida |

**Direção de roteiro — Vídeo 2 (estreia do pilar Psicologia):**
- Hook: nomear o momento exato (o minuto depois do stop), não o tema
  genérico "psicologia do trader".
- Corpo: o que Wesley faz de fato nesse intervalo (ação concreta, não
  conselho abstrato) — marcar como claim pessoal a confirmar antes de gravar
  (`voice.md`).
- Fechamento: conectar de volta ao método (IFVG) — o vídeo não pode parecer
  motivacional solto, tem que reforçar "método testado, não sorte" (tese
  central do `channel-dna.md`).

## Semana 2

| | Pauta | Pilar | Formato | Insight-chave a costurar |
| --- | --- | --- | --- | --- |
| Vídeo 3 | Os 3 erros de configuração que fazem você perder ordem certa | NinjaTrader | tutorial em tela | dor "não sabe configurar corretamente" — formato já validado pelo canal (playlist "do Zero") |
| Vídeo 4 | Qual mesa eu escolheria hoje, se estivesse começando do zero | Mesas Proprietárias | resposta pessoal e direta | reforça autoridade por experiência real, não review genérico |
| Short | Recorte da live de sábado | Bastidores | corte de live | manter ritmo semanal de prova social |

**Direção de roteiro — Vídeo 4:**
- Hook: pergunta direta que o público já faz em comentário ("qual mesa você
  escolheria hoje?").
- Corpo: critério de decisão explicado (não só o nome da mesa) — isso é o
  que separa de review genérico de concorrente.
- Fechamento: CTA para o grupo de cupom (funil já existente, ver
  `relationship.md`).

## Semana 3

| | Pauta | Pilar | Formato | Insight-chave a costurar |
| --- | --- | --- | --- | --- |
| Vídeo 5 | Um trade real, do sinal à saída — sem cortar o que deu errado | Método IFVG | replay narrado | mostrar erro real reforça "método testado" sem prometer infalibilidade (regra de linguagem proibida) |
| Vídeo 6 | Por que seguir o método fica mais difícil depois de 3 perdas seguidas | Psicologia do Trader | reflexão + exemplo prático | conecta psicologia ao método IFVG já ensinado — evita que o pilar novo pareça desconectado do resto do canal |
| Short | Recorte da live de sábado | Bastidores | corte de live | — |

**Direção de roteiro — Vídeo 5:**
- Hook: prometer o trade completo, incluindo a parte que deu errado (tensão:
  a maioria só mostra o que deu certo).
- Corpo: narração em tempo real da decisão, com timestamps na tela.
- Fechamento: o que Wesley faria diferente — liga de volta à Semana 1
  (regras/erros), criando continuidade entre os pilares.

## Semana 4

| | Pauta | Pilar | Formato | Insight-chave a costurar |
| --- | --- | --- | --- | --- |
| Vídeo 7 | O que aconteceu com o aluno que foi aprovado essa semana | Bastidores e Comunidade | bastidor real (com autorização) | prova social não encenada — direto contra a crença bloqueadora "pode ser papo de guru" |
| Vídeo 8 | Repescagem — pauta com melhor resultado da semana 1-3, aprofundada | pilar a definir pelo resultado real | formato derivado do vídeo original | primeira decisão baseada em dado do próprio canal, não só hipótese |
| Short | Recorte da live de sábado + melhores momentos do mês | Bastidores | compilação | fecha o ciclo mensal, prepara repescagem do mês seguinte |

**Direção de roteiro — Vídeo 7:**
- Hook: mostrar o resultado primeiro (a aprovação), depois voltar ao
  processo — cria curiosidade sobre "como".
- Corpo: jornada real do aluno, com autorização explícita de uso de imagem
  registrada antes de gravar.
- Fechamento: convite direto para quem está no mesmo ponto que o aluno
  estava.

## Regra de repescagem (Vídeo 8)

Antes de gravar o Vídeo 8, revisar `npm run workflow-status -- wesley-fortunato`
e os resultados reais (visualização, retenção) dos vídeos 1–6. Escolher o que
performou melhor e aprofundar — essa é a primeira decisão do cronograma
baseada em dado do canal, não em hipótese do diagnóstico.

## Regras válidas para todo o cronograma

- Nenhum vídeo entra em produção sem passar por `new-video` → research →
  pattern → conceito → packaging → roteiro → auditoria (`docs/09-workflow-runner.md`).
- Nenhum claim pessoal de Wesley (número, experiência, resultado) entra no
  roteiro sem confirmação dele antes da gravação (`voice.md`).
- Se uma semana não fechar os dois vídeos longos, prioridade é o recorte da
  live — nunca deixar a semana sem publicação nenhuma (resolve o risco de
  cadência irregular do diagnóstico).

## Próximo passo formal

Para cada pauta desta lista, abrir o projeto quando for a vez de produzir:

```bash
npm run new-video -- wesley-fortunato "<título de trabalho>"
npm run next-task -- wesley-fortunato <videoSlug>
```

O vídeo 1 (Semana 1) já está aberto e com a task de pesquisa gerada.
