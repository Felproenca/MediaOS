# Hipóteses de pauta inicial — Wesley Fortunato

- **Data:** 2026-07-08
- **Status:** hipótese para validação, não pauta aprovada nem roteiro.
- **Base:** `channel-dna.md`, `audience.md` e `content-pillars.md` (rascunhos
  pendentes de aprovação de Wesley/Felipe) + auditoria do canal real em
  `data/references/browser/20260708T174124884Z-fortunato-ninja-trader-canal/`.

Objetivo deste documento: dar a Wesley 8 ideias já prontas para avaliar e
gravar, para o canal não ficar sem publicar enquanto DNA/audiência/pilares
são formalmente aprovados. Nenhuma delas passou por Packaging ou Fact Audit
— antes de virar `04-packaging.json`, precisa passar pelo fluxo normal do
MediaOS (`npm run new-video`).

## Pilar: Mesas Proprietárias (prioridade 10)

1. **"As 3 regras que reprovam 90% de quem tenta a avaliação"** — comparativo
   real entre mesas já operadas por Wesley, focado nas regras que mais
   pegam iniciante desprevenido.
2. **"Qual mesa eu escolheria hoje, se estivesse começando do zero"** —
   resposta direta e pessoal, ligada à autoridade de uso real (não review
   genérico).

## Pilar: NinjaTrader — Configuração (prioridade 9)

3. **"Os 3 erros de configuração que fazem você perder ordem certa"** —
   tutorial de tela, formato já validado pelo canal (playlist "do Zero").
4. **"Atalhos que eu uso todo dia e ninguém me ensinou"** — formato curto,
   bom para Shorts, prático e específico.

## Pilar: Psicologia do Trader (prioridade 8 — pilar novo, sem cobertura ainda)

5. **"O que eu faço nos 5 minutos depois de um stop"** — relato pessoal de
   Wesley (marcar como claim a confirmar antes de gravar, conforme
   `voice.md`), liga-se à dor de maior urgência da audiência.
6. **"Por que seguir o método fica mais difícil depois de 3 perdas seguidas"**
   — conecta psicologia ao método IFVG já ensinado no canal.

## Pilar: Método IFVG (prioridade 7)

7. **"Um trade real, do sinal à saída — sem cortar o que deu errado"** —
   mostrar decisão em tempo real, incluindo erro, reforça autoridade sem
   prometer infalibilidade (regra de linguagem proibida).

## Pilar: Bastidores e Comunidade (prioridade 6)

8. **"O que aconteceu com o aluno que foi aprovado essa semana"** — bastidor
   real (com autorização do aluno), prova social não encenada.

## Regra de seleção

- Priorizar as pautas 1–4 primeiro: maior prioridade de pilar, menor
  dependência de aprovação/gravação de terceiro (aluno).
- Nenhuma pauta usa a frase "garantido" ou promete resultado certo (regra de
  `voice.md` e `channel-dna.md`).
- Qualquer número citado (alunos, contas aprovadas) precisa ser confirmado
  por Wesley antes do roteiro, não copiado deste documento sem checagem.

## Próximo passo formal

Para cada pauta escolhida por Wesley/Felipe, abrir o vídeo pelo fluxo padrão:

```bash
npm run new-video -- wesley-fortunato "<título de trabalho>"
```

Isso cria o projeto com `workflow-state.json` e os dez artefatos editoriais,
começando em `research_pending` — as hipóteses acima alimentam o research
brief, não substituem a etapa.
