# Catálogo de repositórios externos

Fonte canônica dos URLs: `data/references/raw/repositories.json`.
Triagem e finalidade: `data/references/analyzed/repository-intake.md`.

## Regra de uso

Os repositórios são referências, não componentes do MediaOS. Nenhuma IA deve:

- clonar um projeto para dentro do núcleo sem uma demanda aprovada;
- executar instaladores copiados de README;
- adicionar dependência sem revisar licença, manutenção e superfície de risco;
- transportar prompts, fluxos ou código sem registrar a transformação;
- tratar métricas declaradas pelo autor como evidência independente.

## Processo de adoção

1. Definir a capacidade necessária no MediaOS.
2. Selecionar uma única referência pertinente.
3. Registrar mecanismos e trade-offs.
4. Decidir entre modelar, adaptar com atribuição ou instalar como dependência.
5. Fazer revisão de segurança e licença.
6. Implementar isoladamente e passar pelos gates do projeto.

O diretório `external-references/` só deverá existir quando houver necessidade
real de checkout local. Até lá, o catálogo e as análises ficam em `data/`.

## Camada de supervisão operacional

A triagem inicial acima alimenta `external-repos/registry.json`, que
acompanha continuamente cada repositório com `status` (`supervised`,
`evaluated`, `approved`, `rejected`, `archived`) e `classification`
(`reference_only`, `tool_candidate`, `adapter_candidate`, `pattern_source`,
`architecture_reference`, `deprecated`, `rejected`). Comandos:
`repo-add`, `repo-list`, `repo-evaluate`, `repo-status`. A avaliação de cada
repositório fica em `external-repos/evaluations/`; adapters só nascem em
`external-repos/adapters/` depois de uma avaliação com estratégia
`create_adapter`. Contrato completo: `external-repos/README.md`.
