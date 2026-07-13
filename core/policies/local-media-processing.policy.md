# Política de processamento local de mídia

FFmpeg e OpenAI Whisper formam a camada local de inspeção, normalização e
transcrição do MediaOS. Eles não autorizam renderização ou publicação sem os
gates editoriais e de produção.

## Originais

- Nunca alterar o arquivo de origem.
- Executar `ffprobe` antes de processar mídia.
- Identificar cada origem por SHA-256; nome ou data não substituem hash.
- Normalizar apenas uma cópia de trabalho para WAV PCM, mono, 16 kHz.
- Manter áudio normalizado como cache descartável.

## Transcrição

- O JSON com timestamps por palavra é o artefato canônico.
- TXT e SRT são derivados de conveniência; não substituem o JSON.
- Reutilizar cache quando hash, modelo, idioma e tarefa forem iguais.
- `--force` só deve ser usado quando houver razão documentada.
- Preservar texto reconhecido; correções editoriais devem ser registradas fora do
  resultado bruto.
- Não tratar ASR como prova factual, citação perfeita ou identificação de pessoa.
- Conferir manualmente nomes, números, termos técnicos, trechos de baixa
  confiança e toda citação material.
- Não usar boundary de legenda como boundary de corte; cortes usam timestamps de
  palavra com padding e verificação audiovisual.

## Modelos

- `tiny`: somente smoke tests, rascunhos rápidos e material simples.
- `base`: padrão local inicial para equilíbrio entre custo e qualidade.
- `small` ou superior: usar quando a qualidade justificar tempo e memória.
- `turbo`: transcrição rápida; não usar para `translate`.

## Segurança e direitos

- Processar apenas mídia autorizada.
- Não extrair voz para clonagem ou identificação biométrica.
- Não publicar transcrição sem auditoria de privacidade, direitos e contexto.
- Modelos e ambientes locais ficam fora do controle de versão.

