# Runtime local de mídia — FFmpeg e Whisper

O MediaOS possui processamento local e offline para inspeção e transcrição de
mídia:

- FFmpeg e ffprobe 8.1.2;
- OpenAI Whisper 20250625;
- Python 3.11.12 isolado por `uv`;
- PyTorch CPU;
- timestamps por palavra e cache por hash.

Não existe chamada à API da OpenAI. Os modelos são baixados localmente para
`tools/whisper/models/`.

## Instalação reproduzível

```bash
uv sync --project tools/whisper --python 3.11
```

O ambiente fica em `tools/whisper/.venv/`. FFmpeg deve estar disponível no
`PATH`. No Windows atual ele é mantido pelo pacote `Gyan.FFmpeg` do winget.

## Verificar runtime

```bash
npm run media-status
npm run media:verify
```

`media:verify` gera fala sintética com FFmpeg, executa ffprobe, transcreve com o
modelo `tiny`, verifica timestamps por palavra e confirma o cache. O modelo
`tiny` é apenas para o smoke test.

## Inspecionar mídia

```bash
npm run media-probe -- "C:\caminho\arquivo.mp4"
```

O probe é salvo em `data/media/probes/`.

## Transcrever para um canal

```bash
npm run transcribe -- felipe "C:\caminho\arquivo.mp4" \
  --model=base --language=pt
```

Opções:

- `--model=tiny|base|small|medium|large|large-v1|large-v2|large-v3|turbo`;
- `--language=pt`, omitido para detecção automática;
- `--task=transcribe|translate`;
- `--force`, para ignorar cache.

Outputs:

```text
data/channels/<canal>/production/
├── audio-normalized/<sha256>.wav
└── transcripts/
    ├── <origem>.<hash>.<modelo>.<idioma>.<tarefa>.transcript.json
    ├── <origem>.<hash>.<modelo>.<idioma>.<tarefa>.txt
    └── <origem>.<hash>.<modelo>.<idioma>.<tarefa>.srt
```

O JSON é validado por `core/schemas/transcript.schema.json` e contém origem,
hash, duração, engine, idioma, segmentos, confiança e timestamps por palavra.

## Limites

- CPU é funcional, mas modelos grandes podem ser lentos.
- Whisper pode errar nomes, números, jargão e pontuação.
- SRT é derivado por segmento e não deve orientar cortes finos.
- Renderização final, edição automática e publicação continuam fora desta camada.
- Aplicar `core/policies/local-media-processing.policy.md`.

