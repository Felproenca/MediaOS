# Pós-produção

Artefatos intermediários e finais do canal `{{CHANNEL_SLUG}}`.

- `transcripts/`: transcrições de gravações e fontes.
- `audio-normalized/`: cache descartável WAV mono 16 kHz para ASR.
- `editorial-cuts/`: decisões de corte e seleção.
- `timelines/`: EDL, FCPXML e manifestos de timeline.
- `renders/`: previews e renders finais.

Os projetos continuam em `videos/`; esta pasta concentra arquivos pesados ou
compartilhados entre etapas de edição.

Use `npm run media-probe` e `npm run transcribe`. O JSON de transcrição é
canônico; TXT e SRT são derivados.
