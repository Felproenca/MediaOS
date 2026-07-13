# Triagem inicial dos repositórios

Data da triagem: 3 de julho de 2026.

Esta análise registra oportunidades; não autoriza copiar código, instalar
dependências ou executar scripts. A adoção exige demanda própria, revisão de
licença, segurança e compatibilidade.

| Repositório | O que estudar | IA principal | Decisão inicial |
| --- | --- | --- | --- |
| `AgriciDaniel/claude-youtube` | roteamento de habilidades, templates editoriais e gates para YouTube | Claude | modelar conceitos, sem importar prompts cegamente |
| `lovell/sharp` | composição, redimensionamento e exportação de thumbnails | Codex | melhor candidato a dependência futura de imagem |
| `zhouxiaoka/autoclip` | detecção de highlights, filas assíncronas e progresso de jobs | Codex | estudar arquitetura; não trazer frontend/API nesta fase |
| `Monet-AI-Editor/Monet` | edição local-first, timeline determinística e ponte para agentes | Codex | referência forte para fase futura de edição |
| `filipedeschamps/video-maker` | pipeline por robôs e separação entre conteúdo e execução | Codex | referência histórica; integrações antigas não devem ser herdadas |
| `mazsola2k/ai-video-editor` | análise por Vision LLM, cenas, FCPXML/DaVinci e teaser | Codex | estudar contratos e pipeline, validando alegações de desempenho |
| `heygen-com/hyperframes` | render determinístico de HTML/CSS, skills para agentes, CLI e composição de mídia | Codex | candidato forte; Apache-2.0, mas requer Node.js 22+ |
| `remotion-dev/remotion` | composição em React, Player, render em lote e infraestrutura de renderização | Codex | candidato forte; adoção depende de revisão da licença própria |

## Ordem sugerida de análise

1. `claude-youtube`, para contratos editoriais e qualidade.
2. `video-maker`, para o padrão simples de orquestração.
3. `ai-video-editor`, para modelagem de cenas e timelines.
4. `autoclip`, para jobs de clipping e highlights.
5. `Monet`, para interação determinística entre agente e editor.
6. `sharp`, quando a fase de thumbnails começar.
7. Comparar `Hyperframes` e `Remotion` com um mesmo vídeo mínimo antes de
   escolher o motor de renderização.

## Decisão futura de renderização

Hyperframes e Remotion resolvem problemas próximos com modelos de autoria
diferentes. O primeiro usa HTML/CSS e animações seekable; o segundo usa
componentes React. A escolha deve medir:

- fidelidade e determinismo do mesmo projeto de teste;
- facilidade de autoria por Codex, Claude e Mimo;
- tempo e custo de renderização;
- suporte a áudio, legendas, fontes e assets;
- operação local, em lote e futuramente na nuvem;
- compatibilidade com a versão de Node.js do MediaOS;
- obrigações comerciais da licença.

Nenhum dos dois entra no `package.json` antes desse comparativo.

Cada análise deve produzir padrões abstratos em `data/patterns/`; código externo
só entra após uma decisão de dependência explícita.
