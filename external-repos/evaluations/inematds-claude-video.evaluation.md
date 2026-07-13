# Repository Evaluation

## Repository
- Name: inematds-claude-video
- URL: https://github.com/inematds/claude-video
- Local Path: (não definido)
- Added At: 2026-07-05T00:22:07.918Z
- Status: evaluated

## Classification
tool_candidate

## What This Repo Does

É um fork de `bradautomates/claude-video` (autor original: Brad Bonanno), com
contribuições de `inemapro`. Empacota uma Agent Skill (`/watch`) que dá a um
agente (Claude Code, Codex, Cursor etc.) a capacidade de "assistir" a um
vídeo: baixa apenas o necessário via `yt-dlp`, extrai frames com `ffmpeg`
(seletor de keyframes ou detecção de cena, com deduplicação por diferença de
brilho entre frames), obtém transcrição (legendas nativas do `yt-dlp` como
primeira opção, Whisper via Groq/OpenAI como fallback) e entrega frames +
transcrição com timestamps para o agente responder com base no que viu e
ouviu — não apenas no título ou numa transcrição textual.

## Why It Matters for MediaOS

O MediaOS já tem Whisper e FFmpeg locais (`engine/media-tools.ts`), mas só
para arquivos de mídia já em disco — não existe hoje um caminho para baixar e
"assistir" (frames + áudio) um vídeo de referência a partir de uma URL
pública. Isso é exatamente o insumo que falta para o Global Reference Scout e
o Pattern Intelligence: hoje a pesquisa visual do MediaOS (`research-page`)
captura páginas web, não vídeos.

## Possible Use Cases

- Alimentar Pattern Intelligence com decomposição visual real de um vídeo de
  referência (hook, ritmo de corte, linguagem visual), não só a transcrição.
- Auditar um vídeo próprio já publicado (revisão de produção/postmortem).
- Diagnosticar problemas em gravações de tela (produção/QA).

## Files or Concepts Worth Studying

- `scripts/frames.py`: lógica de auto-fps e orçamento de frames por duração
  (mecanismo de "sparse scan" para vídeos longos).
- Deduplicação de frames por diferença média de brilho entre thumbnails 16×16
  (mecanismo simples, sem libs de imagem).
- `scripts/download.py` e o wrapper de `yt-dlp` (suporte a uma centena de
  origens além do YouTube).
- O contrato `SKILL.md` como unidade auto-contida (mesmo padrão que
  `.agents/skills/mediaos-*` já usa).

## Dependencies

`yt-dlp`, `ffmpeg` (já presente no MediaOS), Whisper via API paga (Groq ou
OpenAI — diferente do Whisper local já usado pelo MediaOS), Python stdlib
para o resto.

## Risks
- Security: baixo. Roda local, mas `yt-dlp` baixa conteúdo de terceiros —
  mesma cautela de rede que já existe em `scripts/browser-research.ts`.
- Maintenance: repositório pequeno, poucas estrelas; depende da manutenção
  ativa de `bradautomates/claude-video` upstream se for adotado por
  atualização contínua.
- Licensing: MIT no upstream — baixo risco, mas exige manter atribuição se
  código for reaproveitado.
- Complexity: baixa a moderada — poucos scripts Python, sem framework pesado.
- Outdated code: não aparenta; commits recentes.
- Bad architectural influence: nenhuma identificada — é uma Agent Skill,
  mesmo padrão arquitetural que o MediaOS já usa em `.agents/skills/`.

## What Must Not Be Copied

O texto do `SKILL.md`/README e a marca "Claude Video" não devem ser copiados
como está — apenas o mecanismo (download seletivo, extração de frames com
orçamento por duração, dedup por brilho, fallback de transcrição) deve ser
modelado, nunca a expressão literal do projeto original de Brad Bonanno.
Chamada a Whisper via API paga (Groq/OpenAI) contraria a política atual do
MediaOS de rodar Whisper 100% local — se adotado, o fallback deveria apontar
para `tools/whisper/` em vez de uma API externa.

## Recommended Integration Strategy
extract_pattern

## Required Adapter
Se aplicável:
- Adapter name: (nenhum ainda — extrair o padrão primeiro, não a implementação)
- Input: URL ou caminho local de vídeo
- Output: frames selecionados + transcrição com timestamps, no formato que já
  existe em `CanonicalTranscript` (`engine/media-tools.ts`)
- Where it connects in MediaOS: um novo `engine/video-reference-tools.ts`
  (nome provisório), reaproveitando `probeMedia`/Whisper local já existentes,
  sem depender de Whisper pago.

## Decision

Recomendação de Claude (pendente de confirmação de Felipe): modelar o
mecanismo de extração de frames + orçamento por duração como um padrão em
`data/patterns/`, mantendo Whisper 100% local (sem API paga). Não integrar
código diretamente.

## Next Action

Felipe decidir se este mecanismo (assistir vídeo de referência) entra no
roadmap da Fase 6/7, e só então abrir uma demanda formal para o Codex
desenhar o adapter.
