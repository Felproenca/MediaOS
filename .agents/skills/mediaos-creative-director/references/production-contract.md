# Contrato de produção

## Entradas

- `05-script.md` completo.
- `06-fact-audit.md` aprovado.
- `visual-style.md`, `voice.md` e inventário de assets.

## Saídas

- `data/channels/{channelSlug}/videos/{videoSlug}/07-video-direction.json`
- `data/channels/{channelSlug}/videos/{videoSlug}/08-production-plan.md`

## Regras

- Cada elemento visual deve possuir função narrativa.
- Diferenciar ativo existente, licenciado, a capturar e a criar.
- Não usar imagem sintética realista como evidência.
- Registrar licença, origem e risco de cada ativo crítico.
- Definir ritmo por intenção, não por cortes automáticos.
- Executar ffprobe e registrar codec, duração, resolução e áudio antes da edição.
- Para fala, preservar o JSON do Whisper com timestamps por palavra; SRT é
  derivado e não determina cortes finos.
- Incluir QA de áudio, legibilidade em TV, fatos visuais e exportação futura.

Parar se a auditoria estiver bloqueada ou se ativos essenciais não tiverem origem
e plano de substituição.
