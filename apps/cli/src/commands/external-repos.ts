import {
  addRepo,
  evaluateRepo,
  getRepo,
  intakeFromFile,
  intakeRepo,
  listRepos,
  parseRepoClassification,
  parseRepoPriority,
  parseRepoStatus,
  prioritizeRepo,
  tagRepo,
  type RepoListFilters,
} from "../../../../engine/external-repos.js";

function optionValue(args: string[], name: string): string | undefined {
  const prefix = `--${name}=`;
  return args.find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
}

export async function repoAdd(args: string[]): Promise<void> {
  const positional = args.filter((arg) => !arg.startsWith("--"));
  if (positional.length !== 2) {
    throw new Error("Uso: repo-add <name> <url> [--local-path=caminho]");
  }
  const [name, url] = positional;
  const repo = await addRepo({
    name,
    url,
    localPath: optionValue(args, "local-path"),
  });
  console.log(`Repositório registrado: ${repo.id} [${repo.status}]`);
  console.log(`Próximo passo: npm run repo-evaluate -- ${repo.id}`);
}

export async function repoIntake(args: string[]): Promise<void> {
  const positional = args.filter((arg) => !arg.startsWith("--"));
  if (positional.length !== 1) {
    throw new Error("Uso: repo-intake <url>");
  }
  const { repo, duplicate } = await intakeRepo(positional[0]);
  if (duplicate) {
    console.log(`Repositório já registrado: ${repo.id} [${repo.status}]`);
    return;
  }
  console.log("Repository added to intake:");
  console.log(`- name: ${repo.name}`);
  console.log(`- status: ${repo.status}`);
  console.log(`- next: npm run repo-evaluate -- ${repo.id}`);
}

export async function repoIntakeFile(args: string[]): Promise<void> {
  const positional = args.filter((arg) => !arg.startsWith("--"));
  if (positional.length !== 1) {
    throw new Error("Uso: repo-intake-file <arquivo>");
  }
  const summary = await intakeFromFile(positional[0]);
  console.log(`Linhas lidas: ${summary.total}`);
  console.log(`Adicionados: ${summary.added.length}`);
  summary.added.forEach((repo) => console.log(`  - ${repo.id}`));
  console.log(`Duplicados: ${summary.duplicated.length}`);
  summary.duplicated.forEach((line) => console.log(`  - ${line}`));
  console.log(`Inválidos: ${summary.invalid.length}`);
  summary.invalid.forEach(({ line, error }) => console.log(`  - ${line}: ${error}`));
}

export async function repoList(args: string[]): Promise<void> {
  const filters: RepoListFilters = {};
  const status = optionValue(args, "status");
  if (status) filters.status = parseRepoStatus(status);
  const classification = optionValue(args, "classification");
  if (classification) filters.classification = parseRepoClassification(classification);
  const priority = optionValue(args, "priority");
  if (priority) filters.priority = parseRepoPriority(priority);

  const repos = await listRepos(filters);
  console.log(`Repositórios: ${repos.length}`);
  repos.forEach((repo) => {
    console.log(
      `- ${repo.id} [${repo.status}] classification=${repo.classification} priority=${repo.priority} — ${repo.url}`,
    );
  });
}

export async function repoEvaluate(args: string[]): Promise<void> {
  if (args.length !== 1) throw new Error("Uso: repo-evaluate <name>");
  const { repo, file, created } = await evaluateRepo(args[0]);
  console.log(
    `${created ? "Avaliação criada" : "Avaliação já existente"}: ${file}`,
  );
  console.log(`Repositório: ${repo.id} [${repo.status}]`);
  console.log("Preencha o arquivo antes de decidir a integração.");
}

export async function repoStatus(args: string[]): Promise<void> {
  if (args.length !== 1) throw new Error("Uso: repo-status <name>");
  const repo = await getRepo(args[0]);
  console.log(`${repo.id} — ${repo.name}`);
  console.log(`URL: ${repo.url}`);
  console.log(`Provider: ${repo.provider}`);
  console.log(`Local path: ${repo.local_path ?? "(não definido)"}`);
  console.log(`Status: ${repo.status}`);
  console.log(`Classificação: ${repo.classification}`);
  console.log(`Prioridade: ${repo.priority}`);
  console.log(`Risco: ${repo.risk_level}`);
  console.log(`Decisão de integração: ${repo.integration_decision}`);
  console.log(`Tags: ${repo.tags.length > 0 ? repo.tags.join(", ") : "(nenhuma)"}`);
  console.log(`Avaliação: ${repo.evaluation_file ?? "(não criada)"}`);
  console.log(`Adicionado em: ${repo.added_at}`);
  console.log(`Atualizado em: ${repo.updated_at}`);
}

export async function repoPrioritize(args: string[]): Promise<void> {
  const positional = args.filter((arg) => !arg.startsWith("--"));
  if (positional.length !== 2) {
    throw new Error("Uso: repo-prioritize <name> <low|normal|high|critical>");
  }
  const [name, priorityValue] = positional;
  const repo = await prioritizeRepo(name, parseRepoPriority(priorityValue));
  console.log(`${repo.id}: prioridade = ${repo.priority}`);
}

export async function repoTag(args: string[]): Promise<void> {
  const positional = args.filter((arg) => !arg.startsWith("--"));
  if (positional.length !== 2) {
    throw new Error("Uso: repo-tag <name> <tag>");
  }
  const [name, tag] = positional;
  const repo = await tagRepo(name, tag);
  console.log(`${repo.id}: tags = ${repo.tags.join(", ")}`);
}
