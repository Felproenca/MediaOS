# Operational Runbook

Este runbook opera o MediaOS V0 no VS Code sem chamar Claude, OpenAI, YouTube ou
qualquer API de LLM. A CLI gera uma ordem de serviço; o operador entrega o prompt
à IA escolhida; a IA salva o resultado no arquivo indicado; o Workflow Runner
confere o gate e controla o avanço.

## Cadeia operacional

```text
CEO Felipe → CTO Codex → Gerente de Projetos → agente especialista
```

Felipe conserva aprovação de packaging, publicação e decisões irreversíveis.
Codex mantém a arquitetura. O Gerente de Projetos usa `next-task` para transformar
o estado canônico em trabalho executável. Nenhum desses papéis pode pular gate.

## 1. Criar ou conferir o canal

```bash
npm run init-channel felipe
npm run control-init -- felipe
npm run channel-readiness -- felipe
npm run status
```

`init-channel` é idempotente: se o canal já existe, ele não deve ser recriado.
Preencha e aprove o DNA, audiência, pilares, voz e estilo visual antes de operar
vídeos reais. `channel-readiness` transforma esses vazios em lacunas explícitas
no Control Plane.

## 2. Criar um vídeo

```bash
npm run new-video felipe "Tema do vídeo"
npm run workflow-status felipe <videoSlug>
```

O vídeo recebe os dez artefatos editoriais, `workflow-state.json` e `_tasks/`.
O estado sempre começa em `research_pending`. Também recebe
`video-operations.json`, que controla produção operacional, snapshots, custos e
métricas sem alterar o workflow editorial.

## 3. Gerar e executar a próxima ordem

```bash
npm run next-task felipe <videoSlug>
npm run task-open felipe <videoSlug> research
npm run task-list felipe <videoSlug>
```

Leia `_tasks/research.task.md`, copie a seção `Prompt for Claude/Codex` para a IA
responsável e mantenha os arquivos de leitura anexos ou acessíveis no workspace.
A IA deve executar somente a etapa, salvar `01-research-brief.md` e reportar
bloqueios. Ela nunca edita `workflow-state.json`.

Quando o output cumprir o gate:

```bash
npm run complete-stage felipe <videoSlug> research --actor=felipe
npm run next-task felipe <videoSlug>
npm run complete-stage felipe <videoSlug> pattern_analysis --actor=felipe
npm run next-task felipe <videoSlug>
npm run complete-stage felipe <videoSlug> original_concept --actor=felipe
```

`complete-stage` não aprova conteúdo por conveniência. Ele usa os gates existentes
e rejeita arquivos pendentes, insuficientes ou incompatíveis com o estado.

## 4. Aprovar packaging e liberar roteiro

Depois que a task de packaging preencher `04-packaging.json`, Felipe revisa a
promessa, título, thumbnail, originalidade e risco de clickbait:

```bash
npm run approve-packaging felipe <videoSlug> --actor=felipe
npm run complete-stage felipe <videoSlug> packaging --actor=felipe
npm run next-task felipe <videoSlug>
```

`approve-packaging` rejeita campos críticos vazios e move o estado para
`packaging_approved`. `complete-stage packaging` confirma o gate e libera
`script_pending`. Nenhuma IA pode aprovar em nome de Felipe.

## 5. Roteiro, auditoria e produção

```bash
npm run complete-stage felipe <videoSlug> script --actor=felipe
npm run next-task felipe <videoSlug>
npm run complete-stage felipe <videoSlug> fact_audit --actor=felipe
npm run next-task felipe <videoSlug>
npm run complete-stage felipe <videoSlug> creative_direction --actor=felipe
npm run next-task felipe <videoSlug>
npm run complete-stage felipe <videoSlug> production_plan --actor=felipe
```

Fact audit, creative direction e production plan compartilham o estado
`audit_pending`, mas possuem ordens e outputs separados. As duas primeiras
conclusões preservam o estado; a aprovação do plano fecha o gate composto e move
o workflow para `production_ready`. Produção e renderização continuam manuais.

## 6. Distribuição, publicação e postmortem

```bash
npm run next-task felipe <videoSlug>
npm run complete-stage felipe <videoSlug> distribution --actor=felipe
npm run workflow-advance felipe <videoSlug> --actor=felipe --confirm-published
npm run next-task felipe <videoSlug>
npm run complete-stage felipe <videoSlug> postmortem --actor=felipe
```

O pacote de distribuição não publica. A flag `--confirm-published` é a confirmação
humana separada. O postmortem só encerra após Performance Auditor e Growth
Manager aprovarem e a atualização de memória estar registrada.

## 7. Pesquisa e ferramentas locais

Para aquisição rastreável, use Playwright em páginas públicas e Whisper para
material local autorizado:

```bash
npm run research-page https://example.com --label=referencia
npm run transcribe felipe "C:\caminho\video.mp4" --model=base --language=pt
npm run tools-check
```

Capturas e transcrições são pesquisa bruta. Elas obrigatoriamente passam por
Research e Pattern Intelligence; não alimentam Script diretamente.

## 8. Repositórios externos

```bash
npm run repo-intake https://github.com/owner/repo
npm run repo-list -- --status=intake_pending
npm run repo-evaluate owner-repo
```

Intake não clona, instala nem copia código. Mantenha o núcleo limpo: qualquer
integração exige avaliação e decisão explícita; adapters ficam isolados.

## 9. Recuperação e diagnóstico

```bash
npm run workflow-status felipe <videoSlug>
npm run task-list felipe <videoSlug>
npm run team-status
npm run control-doctor -- felipe
npm run pm-status -- felipe
npm run validate
npm run build
```

Se um artefato aprovado precisar ser corrigido, use `workflow-reopen` com ator e
motivo. Nunca edite estado, histórico, inbox ou locks manualmente.

## Definição de V0 operacional

O V0 está operacional quando a CLI cria o projeto, emite task completa,
registra `task_generated`, preserva o estado, bloqueia avanço sem gate e mantém
aprovações humanas. Isso não significa renderização ou publicação automática.

## 10. Control Plane diário

```bash
npm run pm-status -- felipe
npm run idea-add -- felipe "Tema" --objective="..." --pillar="..."
npm run portfolio-list -- felipe
npm run production-status -- felipe <videoSlug>
npm run cost-record -- felipe <videoSlug> --estimated-hours=4
npm run metrics-record -- felipe <videoSlug> --window=7d --views=1000 --ctr=5 --avp=40
npm run knowledge-list
npm run backup-create
```

Use essa rotina para saber o que falta no canal, quantos vídeos estão em WIP,
quais assets/artefatos têm hash, quais pesquisas estão catalogadas e quais
decisões precisam voltar para Felipe. Produção operacional só avança se o vídeo
já estiver em `production_ready`.
