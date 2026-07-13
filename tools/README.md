# Tools

Este diretório é a camada de **governança de ferramentas locais**: o que está
instalado, para que serve e como confirmar que continua funcionando.

Ele não reimplementa capacidades que já existem em `engine/` e `scripts/`.
Cada ferramenta aqui aponta para sua implementação real:

- **Playwright** → pesquisa visual, automação de navegação, screenshots,
  inspeção de páginas e auditoria de referências. Implementação:
  `scripts/browser-research.ts` (`npm run research-page`). Health check
  isolado: `tools/playwright/health-check.ts`.
- **FFmpeg** → corte, concatenação, extração de áudio, conversão, thumbnails,
  compressão e preparação de assets. Implementação: `engine/media-tools.ts`
  (`npm run media-probe`, `npm run media-status`). Health check isolado:
  `tools/ffmpeg/health-check.ts`.
- **Whisper** → transcrição de vídeos, extração de roteiro real, legendas e
  reaproveitamento de conteúdo. Implementação: `tools/whisper/` (ambiente
  Python real via `uv`) + `engine/media-tools.ts` (`npm run transcribe`).
  Documentação completa: `docs/13-local-media-runtime.md`. Health check
  isolado: `tools/whisper/health-check.ts`.

## Registry

- `tools/registry/installed-tools.json`: catálogo das ferramentas instaladas,
  seu propósito e o comando de health check.
- `tools/registry/tool-health.json`: último resultado conhecido de cada
  health check. É sobrescrito por `npm run tools-check` / `npm run tool-check`.

## Comandos

```bash
npm run tools-list
npm run tools-check
npm run tool-check -- playwright
npm run tool-check -- ffmpeg
npm run tool-check -- whisper
```

Os health checks aqui verificam apenas **disponibilidade e versão**. Eles não
substituem `npm run media:verify` (smoke test completo de FFmpeg + Whisper) e
não fazem captura de página real como `npm run research-page`.
