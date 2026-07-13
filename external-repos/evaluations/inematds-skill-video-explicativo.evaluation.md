# Repository Evaluation

## Repository
- Name: inematds-skill-video-explicativo
- URL: https://github.com/inematds/skill-video-explicativo
- Local Path: (não definido)
- Added At: 2026-07-05T00:22:07.921Z
- Status: evaluated

## Classification
architecture_reference

## What This Repo Does

Projeto próprio de Felipe (marca INEMA.CLUB, contribuidores `inematds` +
`inemapro` + `claude`). É uma Agent Skill para Claude Code que gera vídeos
explicativos narrados em PT-BR (16:9 e 9:16), 100% locais e sem chave de API,
usando o framework HyperFrames (HTML → MP4 via Chrome headless + FFmpeg) para
composição e render, GSAP para animação e uma voz clonada própria (`inemavox`,
com Kokoro como fallback) para narração. O pipeline é: plano de cenas →
roteiro curto por cena → projeto HyperFrames com estilo fixo (dark âmbar) →
fontes locais → narração por cena → composição data-driven (array de cenas)
→ validação (lint/inspect) → render nos dois formatos, sempre terminando numa
cena de CTA fixa. Inclui também um curso completo (INEMA.CLUB) que ensina o
uso da skill.

## Why It Matters for MediaOS

Isto é a resposta prática à pergunta que o próprio catálogo do MediaOS deixou
em aberto em `docs/08-external-repositories.md`: "Hyperframes vs Remotion" —
aqui há uma implementação real e em produção do caminho HyperFrames,
incluindo geração de roteiro por cena, TTS local e verificação de qualidade
antes do render. Isso adianta boa parte do comparativo entre motores de
renderização que a Fase 6 do MediaOS ainda não fez.

## Possible Use Cases

- Referência arquitetural direta para decidir o motor de renderização do
  MediaOS (quando a fase de produção chegar lá).
- Modelo para o formato "plano de cenas → roteiro por cena → validação →
  render" que pode informar templates futuros de direção/produção do
  MediaOS.
- A técnica de narração por voz clonada local (`inemavox`) como alternativa a
  qualquer TTS pago, se o MediaOS um dia produzir narração automática.

## Files or Concepts Worth Studying

- O gerador data-driven (array de cenas → N dinâmico) e a CTA anexada
  automaticamente como última cena — separa conteúdo de apresentação.
- A etapa de validação (lint + inspect, "0 erros de layout") antes do
  render — um quality gate técnico equivalente em espírito aos gates
  editoriais que o MediaOS já tem.
- O sistema de tokens CSS para paleta (fácil de trocar identidade visual por
  canal — relevante para múltiplos canais dark do MediaOS).
- A escolha de fontes locais em vez de CDN — mesma disciplina de "roda 100%
  local" que o MediaOS já aplica ao Whisper.

## Dependencies

Node 22+, FFmpeg, HyperFrames (Chrome headless), `inemavox` (clonagem de voz
local, projeto próprio, não incluso neste repo), Kokoro como fallback de TTS,
GSAP.

## Risks
- Security: baixo — 100% local, sem chamada de API.
- Maintenance: projeto próprio de Felipe, ativamente mantido (16 commits,
  versão 1.10.3).
- Licensing: repositório sem license file explícito visível na página
  capturada; como é IP do próprio Felipe (INEMA.CLUB), o risco de licença é
  interno, diferente do sentido usual da política para repositório de
  terceiro.
- Complexity: moderada — pipeline com várias etapas (roteiro, TTS,
  composição, validação, render), mas bem documentado.
- Outdated code: não; é o projeto mais recente e ativo entre os seis
  avaliados.
- Bad architectural influence: nenhuma — reforça a disciplina "local first"
  que o MediaOS já segue.

## What Must Not Be Copied

A CTA fixa da marca INEMA.CLUB, a paleta "dark âmbar" e a voz clonada própria
são identidade do canal de Felipe — se o MediaOS modelar este mecanismo para
outro canal, precisa trocar identidade visual e de voz, nunca herdar a marca
INEMA.CLUB por padrão (mesma regra de `docs/03-reference-modeling-policy.md`,
aplicada aqui mesmo entre projetos do próprio Felipe).

## Recommended Integration Strategy
future_review

## Required Adapter
Se aplicável:
- Adapter name: (não aplicável ainda — MediaOS não está na fase de produção/render)
- Input: direção de vídeo aprovada + roteiro cena a cena
- Output: MP4 16:9 e 9:16 narrados
- Where it connects in MediaOS: futura camada de produção (pós Fase 6/7),
  quando o roadmap chegar a "renderização real" (hoje fora do escopo da
  fundação, conforme `docs/01-product-vision.md`).

## Decision

Recomendação de Claude (pendente de confirmação de Felipe): não integrar
agora — é `architecture_reference` de altíssimo valor para quando o MediaOS
avançar para produção/render, e resolve na prática o comparativo HyperFrames
vs Remotion citado em `docs/08-external-repositories.md`. Vale revisar de
novo nesse momento, não descartar.

## Next Action

Registrar este repositório como referência principal quando o MediaOS abrir
a fase de renderização; até lá, mantê-lo em `future_review`.
