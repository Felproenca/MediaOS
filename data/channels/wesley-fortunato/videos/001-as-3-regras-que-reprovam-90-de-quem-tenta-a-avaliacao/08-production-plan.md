# 08 — Production Plan: As 3 regras que reprovam 90% de quem tenta a avaliação

## Purpose

Transformar direção aprovada em um plano manual de captação e edição, sem
executar ferramentas, renderização ou integrações.

## Responsible Agent

**Creative Director**

## Required Inputs

- `07-video-direction.json` aprovado.
- `05-script.md` auditado e `06-fact-audit.md` aprovado.
- Assets disponíveis, recursos, responsáveis e prazo.

## Required Outputs

- Modo de produção e responsáveis definidos.
- Checklists executáveis por etapa.
- Assets ausentes, riscos e dependências registrados.
- Confirmação humana antes de produzir.

## Production Mode

- **Mode:** `[human recording | AI narration | hybrid]`
- **Why this mode:** `[razão editorial e operacional]`
- **Owner:** `[responsável]`
- **Target date:** `[ISO 8601]`

## Required Assets

| Asset | Purpose | Source/license | Owner | Status |
| --- | --- | --- | --- | --- |
| `[asset]` | `[função]` | `[origem]` | `[nome]` | `[missing/ready]` |

## Recording Checklist

- [ ] Roteiro auditado é a versão em uso.
- [ ] Local, enquadramento, luz, áudio e armazenamento foram conferidos.
- [ ] Claims pessoais estão confirmados.
- [ ] Takes críticos e margem de segurança estão planejados.

## Editing Checklist

- [ ] Estrutura e payoff foram preservados.
- [ ] Ritmo segue função narrativa.
- [ ] B-roll esclarece ou prova.
- [ ] Música, SFX e gráficos têm direitos.
- [ ] Versão de revisão foi identificada.

## Voiceover Checklist

- [ ] Pronúncias e ênfases estão marcadas.
- [ ] Voz não cria experiência ou identidade falsa.
- [ ] Ritmo e pausas respeitam o modo do canal.
- [ ] Disclosure foi planejado quando necessário.

## Caption Checklist

- [ ] Texto corresponde ao áudio.
- [ ] Quebras preservam sentido.
- [ ] Safe areas e legibilidade foram verificadas.
- [ ] Termos, nomes e números foram revisados.

## Thumbnail Checklist

- [ ] Packaging aprovado é a fonte.
- [ ] Assets têm resolução e direitos.
- [ ] Texto e composição funcionam em tamanho pequeno.
- [ ] Exportações e variações estão nomeadas.

## Export Checklist

- [ ] Resolução, aspecto, fps e áudio foram definidos.
- [ ] Nome, versão e destino do arquivo estão definidos.
- [ ] Revisão factual e visual final tem responsável.
- [ ] Nenhum render é marcado como final sem aprovação humana.

## Risks

- `[risco → impacto → mitigação → responsável]`

## Missing Assets

- `[asset → prazo → fallback]`

## Quality Checklist

- [ ] Todos os checklists têm responsáveis.
- [ ] Direitos e assets críticos estão resolvidos.
- [ ] Escopo cabe no prazo e nos recursos.
- [ ] Nenhuma integração externa foi presumida.
- [ ] Produção só começa após auditoria e direção aprovadas.

## Approval Status

- **Status:** `pending`
- **Approved by:** `[nome]`
- **Approved at:** `[ISO 8601]`

## Next Step

Executar produção manual. Após confirmação humana do vídeo final, preencher
`09-distribution-pack.md`. Para liberar o gate, registrar **Status** como
`approved`.

## Stop Conditions

- Direção ou auditoria não está aprovada.
- Asset crítico está ausente ou sem direito.
- Responsável, prazo ou modo de produção não está definido.
- O plano exige API, FFmpeg, renderização ou integração não disponível.
