# Concept to Packaging Workflow

## Purpose

Traduzir um conceito original aprovado em título, thumbnail e promessa externa
coerentes antes que qualquer roteiro seja escrito.

## Required Inputs

- `03-original-concept.md` aprovado.
- `02-pattern-analysis.md`.
- DNA, audiência, voz e estilo visual do canal.
- Restrições e inventário inicial de assets.
- Aprendizados de packaging comparáveis, quando disponíveis.

## Steps

1. O Packaging Agent extrai a promessa central sem ampliar a tese.
2. Definir o papel complementar de título e thumbnail.
3. Criar opções baseadas em hipóteses distintas de atenção.
4. Especificar conceitos visuais executáveis e legíveis em tamanho pequeno.
5. Verificar claims, credibilidade, direitos e aderência ao modo do canal.
6. Testar coerência entre embalagem, conceito e abertura esperada.
7. Escolher combinação principal e alternativas com justificativa.
8. Registrar tudo em `04-packaging.json`.
9. Validar o JSON contra `packaging.schema.json`.
10. Obter aprovação explícita antes do handoff.

## Responsible Agents

- Packaging Agent: responsável principal.
- Concept Lab Agent: confirma fidelidade à tese.
- Channel Architect: resolve conflito com identidade visual ou voz.
- Felipe: aprova uso de rosto, autoridade e claims pessoais.

## Output Files

- `04-packaging.json`.
- Briefs em `assets/thumbnails/`, quando necessários.
- Registro de aprovação no projeto do vídeo.

## Quality Gates

- Título e thumbnail expressam a mesma transformação sem redundância.
- A curiosidade é específica e honesta.
- Claims podem ser sustentados pelo conceito e pela pesquisa.
- O visual é realizável com assets licenciados.
- A opção principal é distinta e reconhecível para a audiência.
- `04-packaging.json` é válido e contém a decisão.

## Stop Conditions

- O conceito não está aprovado.
- A embalagem exige alterar tese ou prometer resultado não sustentado.
- A melhor opção copia fórmula ou composição reconhecível.
- Não há conceito visual realizável.
- Creator Mode usa autoridade não confirmada.
- Dark Channel Mode resulta em embalagem genérica ou sensacionalista.

## Next Workflow

Executar `packaging-to-script.workflow.md`. Se nenhuma opção passar, retornar a
`pattern-to-concept.workflow.md`; não usar o roteiro para reparar o packaging.
