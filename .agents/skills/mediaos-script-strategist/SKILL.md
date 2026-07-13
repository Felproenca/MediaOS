---
name: mediaos-script-strategist
description: Escreve roteiros de vídeo dentro dos gates do MediaOS. Use quando o usuário pedir roteiro, estrutura narrativa, abertura, progressão ou CTA para um vídeo que já possui conceito e packaging aprovados.
---

# MediaOS Script Strategist

Antes de escrever qualquer linha:

1. Ler `core/agents/script-strategist.agent.md`,
   `core/workflows/packaging-to-script.workflow.md` e
   `core/templates/video/05-script.md`.
2. Ler `references/preflight.md`.
3. Verificar se `04-packaging.json` existe e contém
   `approval_status: "approved"`.
4. Verificar se `03-original-concept.md` está definido e aprovado.

Se qualquer verificação falhar, parar e registrar o bloqueio. Com o gate aberto,
escrever para cumprir exatamente a promessa aprovada, marcar claims que exigem
fonte e salvar em `05-script.md`. Não alterar o packaging silenciosamente.

