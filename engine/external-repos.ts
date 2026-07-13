import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  ensureDir,
  exists,
  projectRoot,
  readJson,
  writeJson,
} from "../apps/cli/src/utils/fs.js";
import { parseRepoUrl } from "./repo-url-parser.js";

export const repoStatuses = [
  "intake_pending",
  "supervised",
  "evaluated",
  "approved_for_adapter",
  "reference_only",
  "rejected",
  "archived",
] as const;
export type RepoStatus = (typeof repoStatuses)[number];

export const repoClassifications = [
  "unclassified",
  "reference_only",
  "tool_candidate",
  "adapter_candidate",
  "pattern_source",
  "architecture_reference",
  "deprecated",
  "rejected",
] as const;
export type RepoClassification = (typeof repoClassifications)[number];

export const repoIntegrationDecisions = [
  "not_evaluated",
  "do_not_integrate",
  "reference_only",
  "create_adapter",
  "extract_pattern",
  "create_skill",
  "future_review",
] as const;
export type RepoIntegrationDecision = (typeof repoIntegrationDecisions)[number];

export const repoPriorities = ["low", "normal", "high", "critical"] as const;
export type RepoPriority = (typeof repoPriorities)[number];

export const repoRiskLevels = ["unknown", "low", "medium", "high"] as const;
export type RepoRiskLevel = (typeof repoRiskLevels)[number];

export const repoSources = [
  "manual_registration",
  "manual_link",
  "manual_batch",
] as const;
export type RepoSource = (typeof repoSources)[number];

export type SupervisedRepo = {
  id: string;
  name: string;
  url: string;
  provider: "github" | "other";
  owner: string | null;
  repo: string | null;
  local_path: string | null;
  added_at: string;
  updated_at: string;
  status: RepoStatus;
  classification: RepoClassification;
  priority: RepoPriority;
  tags: string[];
  notes: string;
  evaluation_file: string | null;
  integration_decision: RepoIntegrationDecision;
  risk_level: RepoRiskLevel;
  source: RepoSource;
};

export type RepoListFilters = {
  status?: RepoStatus;
  classification?: RepoClassification;
  priority?: RepoPriority;
};

const externalReposDir = path.join(projectRoot, "external-repos");
const registryPath = path.join(externalReposDir, "registry.json");
const evaluationsDir = path.join(externalReposDir, "evaluations");
const templatePath = path.join(evaluationsDir, "_evaluation-template.md");

function assertMember<T extends readonly string[]>(
  value: string,
  values: T,
  label: string,
): asserts value is T[number] {
  if (!values.includes(value)) {
    throw new Error(`${label} inválido: ${value}. Use: ${values.join(", ")}.`);
  }
}

export function parseRepoStatus(value: string): RepoStatus {
  assertMember(value, repoStatuses, "Status de repositório");
  return value;
}

export function parseRepoClassification(value: string): RepoClassification {
  assertMember(value, repoClassifications, "Classificação de repositório");
  return value;
}

export function parseRepoPriority(value: string): RepoPriority {
  assertMember(value, repoPriorities, "Prioridade de repositório");
  return value;
}

async function readRegistry(): Promise<{ repos: SupervisedRepo[] }> {
  if (!(await exists(registryPath))) return { repos: [] };
  return readJson<{ repos: SupervisedRepo[] }>(registryPath);
}

async function writeRegistry(registry: {
  repos: SupervisedRepo[];
}): Promise<void> {
  await ensureDir(externalReposDir);
  await writeJson(registryPath, registry);
}

function findDuplicate(
  repos: SupervisedRepo[],
  id: string,
  normalizedUrl: string,
): SupervisedRepo | undefined {
  return repos.find(
    (repo) =>
      repo.id === id ||
      repo.url.toLowerCase() === normalizedUrl.toLowerCase(),
  );
}

export async function addRepo(options: {
  name: string;
  url: string;
  localPath?: string;
}): Promise<SupervisedRepo> {
  const parsed = parseRepoUrl(options.url);
  const registry = await readRegistry();
  const duplicate = findDuplicate(registry.repos, parsed.name, parsed.normalizedUrl);
  if (duplicate) {
    throw new Error(
      `Repositório já registrado com id "${duplicate.id}". Use repo-status para consultar.`,
    );
  }

  const now = new Date().toISOString();
  const repo: SupervisedRepo = {
    id: parsed.name,
    name: options.name,
    url: parsed.normalizedUrl,
    provider: parsed.provider,
    owner: parsed.owner,
    repo: parsed.repo,
    local_path: options.localPath ?? null,
    added_at: now,
    updated_at: now,
    status: "supervised",
    classification: "unclassified",
    priority: "normal",
    tags: [],
    notes: "",
    evaluation_file: null,
    integration_decision: "not_evaluated",
    risk_level: "unknown",
    source: "manual_registration",
  };
  registry.repos.push(repo);
  await writeRegistry(registry);
  return repo;
}

export async function intakeRepo(rawUrl: string): Promise<{
  repo: SupervisedRepo;
  duplicate: boolean;
}> {
  const parsed = parseRepoUrl(rawUrl);
  const registry = await readRegistry();
  const duplicate = findDuplicate(registry.repos, parsed.name, parsed.normalizedUrl);
  if (duplicate) {
    return { repo: duplicate, duplicate: true };
  }

  const now = new Date().toISOString();
  const repo: SupervisedRepo = {
    id: parsed.name,
    name: parsed.name,
    url: parsed.normalizedUrl,
    provider: parsed.provider,
    owner: parsed.owner,
    repo: parsed.repo,
    local_path: null,
    added_at: now,
    updated_at: now,
    status: "intake_pending",
    classification: "unclassified",
    priority: "normal",
    tags: [],
    notes: "",
    evaluation_file: null,
    integration_decision: "not_evaluated",
    risk_level: "unknown",
    source: "manual_link",
  };
  registry.repos.push(repo);
  await writeRegistry(registry);
  return { repo, duplicate: false };
}

export type IntakeFileSummary = {
  total: number;
  added: SupervisedRepo[];
  duplicated: string[];
  invalid: Array<{ line: string; error: string }>;
};

export async function intakeFromFile(filePath: string): Promise<IntakeFileSummary> {
  const source = path.resolve(filePath);
  if (!(await exists(source))) {
    throw new Error(`Arquivo não encontrado: ${source}`);
  }
  const content = await readFile(source, "utf8");
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));

  const summary: IntakeFileSummary = {
    total: lines.length,
    added: [],
    duplicated: [],
    invalid: [],
  };

  const registry = await readRegistry();
  for (const line of lines) {
    let parsed;
    try {
      parsed = parseRepoUrl(line);
    } catch (error) {
      summary.invalid.push({
        line,
        error: error instanceof Error ? error.message : String(error),
      });
      continue;
    }
    const duplicate =
      findDuplicate(registry.repos, parsed.name, parsed.normalizedUrl) ||
      summary.added.find(
        (repo) =>
          repo.id === parsed.name ||
          repo.url.toLowerCase() === parsed.normalizedUrl.toLowerCase(),
      );
    if (duplicate) {
      summary.duplicated.push(line);
      continue;
    }
    const now = new Date().toISOString();
    const repo: SupervisedRepo = {
      id: parsed.name,
      name: parsed.name,
      url: parsed.normalizedUrl,
      provider: parsed.provider,
      owner: parsed.owner,
      repo: parsed.repo,
      local_path: null,
      added_at: now,
      updated_at: now,
      status: "intake_pending",
      classification: "unclassified",
      priority: "normal",
      tags: [],
      notes: "",
      evaluation_file: null,
      integration_decision: "not_evaluated",
      risk_level: "unknown",
      source: "manual_batch",
    };
    registry.repos.push(repo);
    summary.added.push(repo);
  }

  if (summary.added.length > 0) {
    await writeRegistry(registry);
  }
  return summary;
}

export async function listRepos(filters: RepoListFilters = {}): Promise<SupervisedRepo[]> {
  const repos = (await readRegistry()).repos;
  return repos.filter((repo) => {
    if (filters.status && repo.status !== filters.status) return false;
    if (filters.classification && repo.classification !== filters.classification) {
      return false;
    }
    if (filters.priority && repo.priority !== filters.priority) return false;
    return true;
  });
}

export async function getRepo(id: string): Promise<SupervisedRepo> {
  const repo = (await readRegistry()).repos.find((entry) => entry.id === id);
  if (!repo) {
    throw new Error(`Repositório não encontrado: ${id}. Use repo-list para consultar.`);
  }
  return repo;
}

async function mutateRepo(
  id: string,
  mutate: (repo: SupervisedRepo) => void,
): Promise<SupervisedRepo> {
  const registry = await readRegistry();
  const repo = registry.repos.find((entry) => entry.id === id);
  if (!repo) {
    throw new Error(`Repositório não encontrado: ${id}. Use repo-list para consultar.`);
  }
  mutate(repo);
  repo.updated_at = new Date().toISOString();
  await writeRegistry(registry);
  return repo;
}

export async function evaluateRepo(
  id: string,
): Promise<{ repo: SupervisedRepo; file: string; created: boolean }> {
  const registry = await readRegistry();
  const repo = registry.repos.find((entry) => entry.id === id);
  if (!repo) {
    throw new Error(`Repositório não encontrado: ${id}. Use repo-list para consultar.`);
  }

  await ensureDir(evaluationsDir);
  const evaluationFile = path.join(evaluationsDir, `${id}.evaluation.md`);
  const relativeEvaluationFile = path
    .relative(projectRoot, evaluationFile)
    .replaceAll("\\", "/");

  const alreadyExists = await exists(evaluationFile);
  if (!alreadyExists) {
    if (!(await exists(templatePath))) {
      throw new Error(
        `Template de avaliação ausente: ${path.relative(projectRoot, templatePath).replaceAll("\\", "/")}`,
      );
    }
    const template = await readFile(templatePath, "utf8");
    const filled = template
      .replace("- Name:", `- Name: ${repo.name}`)
      .replace("- URL:", `- URL: ${repo.url}`)
      .replace("- Local Path:", `- Local Path: ${repo.local_path ?? "(não definido)"}`)
      .replace("- Added At:", `- Added At: ${repo.added_at}`)
      .replace(
        /- Status: .*/,
        `- Status: ${repo.status}`,
      );
    await writeFile(evaluationFile, filled, "utf8");
  }

  let changed = false;
  if (repo.evaluation_file !== relativeEvaluationFile) {
    repo.evaluation_file = relativeEvaluationFile;
    changed = true;
  }
  if (repo.status === "intake_pending") {
    repo.status = "supervised";
    changed = true;
  }
  if (changed) {
    repo.updated_at = new Date().toISOString();
    await writeRegistry(registry);
  }

  return { repo, file: relativeEvaluationFile, created: !alreadyExists };
}

export async function prioritizeRepo(
  id: string,
  priority: RepoPriority,
): Promise<SupervisedRepo> {
  return mutateRepo(id, (repo) => {
    repo.priority = priority;
  });
}

export async function tagRepo(id: string, tag: string): Promise<SupervisedRepo> {
  const normalized = tag.trim().toLowerCase();
  if (!normalized) throw new Error("Tag vazia.");
  return mutateRepo(id, (repo) => {
    if (!repo.tags.includes(normalized)) {
      repo.tags.push(normalized);
    }
  });
}
