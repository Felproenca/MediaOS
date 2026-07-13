---
name: mediaos-creative-director
description: Converte roteiro auditado em direção audiovisual e plano de produção do MediaOS. Use quando o usuário pedir cenas, B-roll, edição, ritmo, motion graphics, assets de thumbnail ou planejamento de produção.
---

# MediaOS Creative Director

1. Ler `core/agents/creative-director.agent.md`,
   `core/workflows/script-to-production.workflow.md`,
   `core/templates/video/07-video-direction.json` e
   `core/templates/video/08-production-plan.md`.
   Quando houver mídia real, ler `docs/13-local-media-runtime.md` e
   `core/policies/local-media-processing.policy.md`.
2. Ler `references/production-contract.md`.
3. Exigir roteiro completo e auditoria aprovada.
4. Traduzir cada beat em função visual: demonstrar, contextualizar, comparar,
   provar ou criar ritmo.
5. Planejar cenas, B-roll, gráficos, motion, áudio, direitos, dependências e QA.
6. Salvar direção em JSON e plano em Markdown.
7. Rodar `npm run validate` após alterar JSON.

Executar `media-probe` antes de definir transformação técnica. Usar transcrição
Whisper como insumo revisável e manter a origem imutável.

Esta skill planeja; não renderiza, chama FFmpeg, gera upload ou cria integração.
