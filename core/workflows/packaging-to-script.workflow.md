# Packaging to Script Workflow

## Purpose

Converter packaging aprovado em roteiro que entrega a promessa com voz própria,
progressão clara e claims preparados para auditoria.

## Required Inputs

- `04-packaging.json` válido e aprovado.
- `03-original-concept.md`.
- `02-pattern-analysis.md`.
- DNA, audiência e voz do canal.
- Duração, formato e restrições conhecidas.

## Steps

1. O Script Strategist confirma a combinação de packaging aprovada.
2. Mapear promessa, pergunta de abertura, progressão e recompensa.
3. Criar outline com função narrativa para cada bloco.
4. Aplicar padrões de retenção somente quando servirem ao conteúdo.
5. Escrever o roteiro na voz e no modo do canal.
6. Marcar claims, citações, experiências e necessidades de evidência.
7. Marcar necessidades visuais sem produzir direção detalhada.
8. Fazer leitura de coerência, oralidade, duração e cumprimento da promessa.
9. Salvar a versão completa em `05-script.md`.
10. Encaminhar para auditoria sem iniciar produção.

## Responsible Agents

- Script Strategist: responsável principal.
- Packaging Agent: confirma alinhamento da promessa.
- Concept Lab Agent: consultado quando o roteiro altera a tese.
- Felipe: confirma experiências e posições pessoais em Creator Mode.

## Output Files

- `05-script.md`.
- Claims e lacunas claramente identificados para `06-fact-audit.md`.
- Solicitações de pesquisa adicional registradas em arquivo.

## Quality Gates

- Packaging foi aprovado antes da primeira versão do roteiro.
- Hook e conclusão cumprem a mesma promessa.
- Cada bloco tem função e progressão.
- Claims auditáveis são identificáveis.
- A voz é específica ao canal e adequada para leitura oral.
- O modo Creator ou Dark muda concretamente a narração.
- O roteiro não consome pesquisa bruta fora do caminho de padrões.

## Stop Conditions

- `04-packaging.json` está ausente, inválido ou sem aprovação.
- O roteiro exige mudar título, thumbnail ou tese.
- Claims centrais não têm caminho de verificação.
- A experiência atribuída a Felipe não foi confirmada.
- O texto é genérico, derivativo ou incompatível com a duração.
- Pesquisa adicional seria necessária e ainda não passou por Pattern Intelligence.

## Next Workflow

Executar `script-to-production.workflow.md`, iniciando pela auditoria factual. Se
for necessária nova pesquisa, retornar a `research-to-pattern.workflow.md`.
