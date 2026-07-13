# Agent Skills no MediaOS

`.agents/skills/` expõe capacidades operacionais pequenas e carregáveis para
Claude, Codex e outros agentes compatíveis com o padrão Agent Skills.

Antes de usar qualquer skill, ler `docs/10-current-state.md`. Para relatar canais,
vídeos ou estados, executar `npm run status`, `npm run workflow-status` e
`npm run team-status`. Cada IA consulta sua inbox no início da sessão.

Cada skill possui:

- `SKILL.md`: gatilho e procedimento curto;
- `references/`: contrato detalhado carregado apenas quando necessário;
- `agents/openai.yaml`: metadados de interface para clientes compatíveis.

## Relação com a camada operacional

As skills não substituem a arquitetura existente:

| Camada | Função |
| --- | --- |
| `core/agents/` | responsabilidade, regras, qualidade e falhas do agente |
| `core/workflows/` | ordem, gates e handoffs |
| `core/templates/` | formato persistente dos outputs |
| `core/policies/` | limites obrigatórios e critérios transversais |
| `.agents/skills/` | ponto de entrada carregável para as camadas acima |

## Quando usar

| Skill | Ativar para |
| --- | --- |
| `mediaos-channel-architect` | criar ou revisar identidade de canal |
| `mediaos-reference-scout` | pesquisar mercados, idiomas, nichos e referências |
| `mediaos-pattern-intelligence` | extrair mecanismos de referências salvas |
| `mediaos-concept-lab` | criar conceitos originais a partir de padrões |
| `mediaos-packaging` | desenvolver título, thumbnail, promessa e ângulo |
| `mediaos-script-strategist` | escrever roteiro após packaging aprovado |
| `mediaos-fact-auditor` | auditar fatos, direitos, promessa e originalidade |
| `mediaos-creative-director` | planejar direção audiovisual e produção |
| `mediaos-distribution` | preparar metadados e distribuição multiplataforma |
| `mediaos-operator` | operar CLI, status, build, validação e workflow |

## Verificação no VS Code

1. Abrir a raiz do MediaOS no VS Code.
2. Abrir o chat do agente compatível.
3. Executar `/skills`.
4. Confirmar que as dez skills `mediaos-*` aparecem.
5. Se o cliente não atualizar imediatamente, recarregar a janela ou iniciar uma
   nova sessão na raiz do projeto.

A descoberta da skill não pula gates. O agente ainda deve ler os arquivos
indicados, salvar outputs nos templates e respeitar o Workflow Runner.

Agent Skills é uma camada transversal; não deve ser descrita como uma segunda
“Fase 4”.

Demandas de mídia usam o runtime local descrito em
`docs/13-local-media-runtime.md`. FFmpeg e Whisper não removem gates editoriais.
