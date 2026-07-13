# Create Channel Workflow

## Purpose

Criar um canal operacional com identidade, audiência, modo, limites e memória
suficientes para orientar decisões editoriais consistentes.

## Required Inputs

- Brief humano com objetivo, restrições, modelo de negócio e disponibilidade.
- Slug válido e nome do canal.
- Definição inicial de Creator Mode ou Dark Channel Mode.
- `docs/00-master-directive.md` e `docs/01-product-vision.md`.
- Pesquisa de audiência disponível, ou lacunas explicitamente assumidas.

## Steps

1. Executar `npm run init-channel -- <slug>` para materializar o template.
2. Confirmar proprietário, objetivo, modo e critério de sucesso.
3. O Channel Architect preenche `channel-dna.md` e explicita hipóteses.
4. Definir audiência, exclusões e problema principal em `audience.md`.
5. Definir pilares distintos e limites de cada pilar.
6. Definir voz e estilo visual de forma executável.
7. Atualizar `memory.json` com modo, estado e decisões aprovadas.
8. Revisar coerência entre promessa, audiência, pilares, voz e visual.
9. Registrar lacunas de pesquisa em `strategy/audience-research/`.
10. Obter aprovação humana antes de marcar o canal como `active`.

## Responsible Agents

- Channel Architect: responsável principal.
- Growth Manager: consultado apenas se o canal deriva de dados anteriores.
- Felipe: aprova modo, promessa e ativação.

## Output Files

- `data/channels/<slug>/channel-dna.md`.
- `data/channels/<slug>/audience.md`.
- `data/channels/<slug>/content-pillars.md`.
- `data/channels/<slug>/voice.md`.
- `data/channels/<slug>/visual-style.md`.
- `data/channels/<slug>/memory.json`.
- Lacunas documentadas em `strategy/audience-research/`.

## Quality Gates

- Todos os arquivos obrigatórios existem e não contêm decisões contraditórias.
- `memory.json` valida contra `channel.schema.json`.
- Creator Mode contém limites e autoridade reais de Felipe.
- Dark Channel Mode contém autoria editorial e padrões de qualidade próprios.
- Audiência e pilares permitem rejeitar ideias inadequadas.
- Promessa e modo receberam aprovação humana registrada.

## Stop Conditions

- Modo do canal não foi escolhido.
- Audiência, promessa ou vantagem editorial permanecem genéricas.
- A identidade depende de copiar outro canal.
- Há atribuição não confirmada de experiência a Felipe.
- Dark Channel Mode depende de escala automática ou conteúdo intercambiável.
- O decisor humano não aprovou uma mudança de alto impacto.

## Next Workflow

Usar `create-video.workflow.md` para o primeiro projeto. Se faltarem evidências de
audiência, executar pesquisa documentada antes de ativar o canal.
