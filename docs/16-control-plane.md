# Control Plane operacional

O Control Plane é a camada lateral que transforma o MediaOS de estrutura editorial
em operação supervisionável. Ele não substitui o Workflow Runner: o runner continua
controlando a sequência editorial de cada vídeo; o Control Plane controla
prontidão de canal, portfólio, assets, produção operacional, métricas, custos,
catálogo de conhecimento e manifestos de backup.

Ele não chama Claude, OpenAI, YouTube, FFmpeg, renderização ou APIs externas.
Todos os comandos gravam arquivos locais auditáveis.

## Arquivos canônicos

| Arquivo | Escopo | Função |
| --- | --- | --- |
| `data/channels/<canal>/control-plane.json` | canal | prontidão, lifecycle, portfólio, calendário, capacidade, orçamento e alertas |
| `data/channels/<canal>/assets/registry.json` | canal | assets com hash, licença, origem, consentimento e status |
| `data/channels/<canal>/videos/<video>/video-operations.json` | vídeo | produção operacional, snapshots, custos, métricas e padrões testados |
| `knowledge/catalog.json` | global | catálogo de pesquisas, padrões, estudos, transcrições e postmortems |
| `.mediaos/backups/*.manifest.json` | global | manifestos de arquivos críticos e seus hashes |

`workflow-state.json` continua sendo controlado apenas pelo Workflow Runner. O
Control Plane pode ler esse estado, mas não o edita.

## Comandos principais

```bash
npm run control-init -- [channelSlug]
npm run control-doctor -- [channelSlug]
npm run channel-readiness -- <channelSlug>
npm run channel-readiness -- <channelSlug> --approve --actor=felipe
npm run pm-status -- [channelSlug]
```

`channel-readiness` verifica se DNA, audiência, pilares, voz e estilo visual já
parecem preenchidos de verdade. Arquivos ainda com placeholders ou conteúdo
insuficiente viram lacunas; isso não é bug quando o canal ainda está em construção.

## Portfólio e PM

```bash
npm run idea-add -- felipe "Tema" \
  --objective="Transformação prometida" \
  --pillar="pilar editorial" \
  --audience=8 --differentiation=7 --evidence=6 --feasibility=8 --business=7

npm run portfolio-list -- felipe
npm run pm-status -- felipe
```

Ideias entram no portfólio com score ponderado. O PM não aprova roteiro nem
packaging; ele mostra WIP, lacunas e status operacional.

## Assets e artefatos

```bash
npm run asset-add -- felipe assets/logo.png \
  --type=image --source=manual --license=owned
npm run asset-list -- felipe

npm run artifact-snapshot -- felipe 004 caminho/master.mp4 \
  --actor=felipe --note="primeiro master para revisão"
npm run artifact-approve -- felipe 004 caminho/master.mp4 --actor=felipe
```

Assets são recursos reutilizáveis do canal. Artefatos são entregáveis versionados
de um vídeo. Ambos usam SHA-256 para evitar ambiguidade.

## Produção operacional

```bash
npm run production-status -- felipe 004
npm run production-advance -- felipe 004 --actor=felipe
```

A produção operacional só avança quando o workflow editorial do vídeo alcança
`production_ready` ou estágio posterior. A sequência é:

```text
not_started
→ assets_pending
→ capture_pending
→ editing_pending
→ review_pending
→ final_qc
→ master_approved
```

Isso impede que uma pasta de vídeo em pesquisa seja tratada como produção pronta.

## Métricas, custos e conhecimento

```bash
npm run cost-record -- felipe 004 --estimated-cost=100 --estimated-hours=4
npm run metrics-record -- felipe 004 --window=7d --views=1000 --ctr=5.2 --avp=41

npm run knowledge-register -- data/references/raw/pesquisa.md \
  --kind=research --market=global --language=multi
npm run knowledge-list
```

Métricas são entrada manual e não coletam YouTube automaticamente. Conhecimento
registrado continua bruto até passar por análise e aprovação editorial.

## Gates

- Canal `ready` exige modo definido e documentos editoriais preenchidos.
- Produção operacional exige workflow editorial em `production_ready`.
- Assets e artefatos exigem arquivo local existente e hash calculável.
- Publicação continua exigindo confirmação humana no Workflow Runner.
- Conhecimento bruto nunca vai direto para roteiro; passa por Pattern Intelligence.

