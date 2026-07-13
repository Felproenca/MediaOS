import { createHash, randomUUID } from "node:crypto";
import {
  mkdir,
  open,
  readFile,
  readdir,
  rename,
  stat,
  unlink,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { projectRoot } from "../apps/cli/src/utils/fs.js";
import {
  handoffStatuses,
  handoffTypes,
  teamAgents,
  type ArtifactLock,
  type HandoffAction,
  type HandoffStatus,
  type HandoffType,
  type TeamAgent,
  type TeamHandoff,
  type TeamState,
} from "./team-types.js";

export const defaultCoordinationRoot = path.join(projectRoot, "coordination");
const transactionLockName = ".transaction.lock";
const terminalStatuses = new Set<HandoffStatus>([
  "completed",
  "blocked",
  "cancelled",
]);

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}

function assertMember<T extends readonly string[]>(
  value: string,
  values: T,
  label: string,
): asserts value is T[number] {
  if (!values.includes(value)) {
    throw new Error(`${label} invÃ¡lido: ${value}. Use: ${values.join(", ")}.`);
  }
}

export function parseTeamAgent(value: string, label = "Agente"): TeamAgent {
  assertMember(value, teamAgents, label);
  return value;
}

export function parseHandoffType(value: string): HandoffType {
  assertMember(value, handoffTypes, "Tipo de handoff");
  return value;
}

export function parseHandoffStatus(value: string): HandoffStatus {
  assertMember(value, handoffStatuses, "Status de handoff");
  return value;
}

export function normalizeArtifactPath(value: string): string {
  const normalized = value.trim().replaceAll("\\", "/").replace(/^\.\//, "");
  if (
    normalized.length === 0 ||
    path.posix.isAbsolute(normalized) ||
    /^[A-Za-z]:/.test(normalized) ||
    normalized.split("/").includes("..")
  ) {
    throw new Error(
      `Caminho de artefato invÃ¡lido: "${value}". Use caminho relativo Ã  raiz sem "..".`,
    );
  }
  return normalized;
}

function uniquePaths(values: string[]): string[] {
  return [...new Set(values.map(normalizeArtifactPath))];
}

function uniqueText(values: string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

async function exists(target: string): Promise<boolean> {
  try {
    await stat(target);
    return true;
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") return false;
    throw error;
  }
}

async function writeJsonAtomic(target: string, value: unknown): Promise<void> {
  const temporary = `${target}.${process.pid}.${randomUUID()}.tmp`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(temporary, target);
}

async function readJson<T>(target: string): Promise<T> {
  return JSON.parse(await readFile(target, "utf8")) as T;
}

function initialTeamState(now: string): TeamState {
  return {
    schema_version: 1,
    agents: [...teamAgents],
    updated_at: now,
    event_count: 0,
    history: [],
  };
}

export async function ensureCoordinationStructure(
  root = defaultCoordinationRoot,
): Promise<void> {
  await mkdir(root, { recursive: true });
  await mkdir(path.join(root, "handoffs"), { recursive: true });
  await mkdir(path.join(root, "decisions"), { recursive: true });
  await mkdir(path.join(root, "locks"), { recursive: true });
  for (const agent of teamAgents) {
    await mkdir(path.join(root, "inbox", agent), { recursive: true });
  }
  const statePath = path.join(root, "team-state.json");
  if (!(await exists(statePath))) {
    await writeJsonAtomic(statePath, initialTeamState(new Date().toISOString()));
  }
}

async function acquireTransactionLock(root: string): Promise<() => Promise<void>> {
  await mkdir(root, { recursive: true });
  const lockPath = path.join(root, transactionLockName);

  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const handle = await open(lockPath, "wx");
      await handle.writeFile(
        `${JSON.stringify({ pid: process.pid, at: new Date().toISOString() })}\n`,
        "utf8",
      );
      await handle.close();
      return async () => {
        try {
          await unlink(lockPath);
        } catch (error) {
          if (!isNodeError(error) || error.code !== "ENOENT") throw error;
        }
      };
    } catch (error) {
      if (!isNodeError(error) || error.code !== "EEXIST") throw error;
      const info = await stat(lockPath);
      if (Date.now() - info.mtimeMs > 30_000) {
        await unlink(lockPath);
        continue;
      }
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }

  throw new Error("CoordenaÃ§Ã£o ocupada. Tente novamente em alguns segundos.");
}

async function transaction<T>(
  root: string,
  operation: () => Promise<T>,
): Promise<T> {
  const release = await acquireTransactionLock(root);
  try {
    await ensureCoordinationStructure(root);
    return await operation();
  } finally {
    await release();
  }
}

function newHandoffId(now: string): string {
  const timestamp = now.replace(/[-:.]/g, "");
  const suffix = randomUUID().replaceAll("-", "").slice(0, 8);
  return `H-${timestamp}-${suffix}`;
}

function lockFilename(artifact: string): string {
  return `${createHash("sha256").update(artifact).digest("hex")}.json`;
}

async function appendStateEvent(
  root: string,
  handoff: TeamHandoff,
  action: HandoffAction,
  fromStatus: HandoffStatus | null,
  actor: TeamAgent,
  note: string,
): Promise<void> {
  const statePath = path.join(root, "team-state.json");
  const state = await readJson<TeamState>(statePath);
  const at = handoff.updated_at;
  state.updated_at = at;
  state.event_count += 1;
  state.history.push({
    handoff_id: handoff.id,
    action,
    actor,
    from_status: fromStatus,
    to_status: handoff.status,
    at,
    note,
  });
  await writeJsonAtomic(statePath, state);
}

function transition(
  handoff: TeamHandoff,
  status: HandoffStatus,
  action: HandoffAction,
  actor: TeamAgent,
  note: string,
): HandoffStatus {
  const previous = handoff.status;
  const now = new Date().toISOString();
  handoff.status = status;
  handoff.updated_at = now;
  handoff.history.push({
    action,
    from_status: previous,
    to_status: status,
    at: now,
    actor,
    note,
  });
  return previous;
}

type LocatedHandoff = {
  handoff: TeamHandoff;
  file: string;
  archived: boolean;
};

async function locateHandoff(
  root: string,
  id: string,
): Promise<LocatedHandoff> {
  for (const agent of teamAgents) {
    const file = path.join(root, "inbox", agent, `${id}.json`);
    if (await exists(file)) {
      return { handoff: await readJson<TeamHandoff>(file), file, archived: false };
    }
  }
  const archivedFile = path.join(root, "handoffs", `${id}.json`);
  if (await exists(archivedFile)) {
    return {
      handoff: await readJson<TeamHandoff>(archivedFile),
      file: archivedFile,
      archived: true,
    };
  }
  throw new Error(`Handoff nÃ£o encontrado: ${id}`);
}

async function createArtifactLocks(
  root: string,
  handoff: TeamHandoff,
  owner: TeamAgent,
): Promise<void> {
  const locks: Array<{ file: string; value: ArtifactLock }> = [];

  for (const artifact of handoff.output_files) {
    const file = path.join(root, "locks", lockFilename(artifact));
    if (await exists(file)) {
      const current = await readJson<ArtifactLock>(file);
      if (current.handoff_id !== handoff.id) {
        throw new Error(
          `Artefato bloqueado por ${current.owner} no handoff ${current.handoff_id}: ${artifact}`,
        );
      }
      continue;
    }
    locks.push({
      file,
      value: {
        schema_version: 1,
        artifact,
        handoff_id: handoff.id,
        owner,
        created_at: new Date().toISOString(),
      },
    });
  }

  for (const item of locks) {
    await writeJsonAtomic(item.file, item.value);
  }
}

async function releaseArtifactLocks(
  root: string,
  handoff: TeamHandoff,
): Promise<void> {
  for (const artifact of handoff.output_files) {
    const file = path.join(root, "locks", lockFilename(artifact));
    if (!(await exists(file))) continue;
    const current = await readJson<ArtifactLock>(file);
    if (current.handoff_id === handoff.id) {
      await unlink(file);
    }
  }
}

async function archiveHandoff(
  root: string,
  currentFile: string,
  handoff: TeamHandoff,
): Promise<void> {
  const target = path.join(root, "handoffs", `${handoff.id}.json`);
  await rename(currentFile, target);
}

export type RequestHandoffInput = {
  from: TeamAgent;
  to: TeamAgent;
  type: HandoffType;
  title: string;
  objective: string;
  inputFiles?: string[];
  outputFiles: string[];
  decisions?: string[];
  uncertainties?: string[];
  acceptanceCriteria: string[];
  nextResponsible?: TeamAgent | null;
};

export async function requestHandoff(
  input: RequestHandoffInput,
  root = defaultCoordinationRoot,
): Promise<TeamHandoff> {
  return transaction(root, async () => {
    if (input.from === input.to) {
      throw new Error("Remetente e destinatÃ¡rio precisam ser diferentes.");
    }
    const title = input.title.trim();
    const objective = input.objective.trim();
    const outputFiles = uniquePaths(input.outputFiles);
    const acceptanceCriteria = uniqueText(input.acceptanceCriteria);
    if (title.length < 3) throw new Error("TÃ­tulo precisa ter ao menos 3 caracteres.");
    if (objective.length < 10) {
      throw new Error("Objetivo precisa ter ao menos 10 caracteres.");
    }
    if (outputFiles.length === 0) {
      throw new Error("Informe ao menos um arquivo de saÃ­da.");
    }
    if (acceptanceCriteria.length === 0) {
      throw new Error("Informe ao menos um critÃ©rio de aceite.");
    }

    const now = new Date().toISOString();
    const handoff: TeamHandoff = {
      schema_version: 1,
      id: newHandoffId(now),
      type: input.type,
      title,
      objective,
      from: input.from,
      to: input.to,
      status: "requested",
      created_at: now,
      updated_at: now,
      claimed_at: null,
      completed_at: null,
      claimed_by: null,
      input_files: uniquePaths(input.inputFiles ?? []),
      output_files: outputFiles,
      decisions: uniqueText(input.decisions ?? []),
      uncertainties: uniqueText(input.uncertainties ?? []),
      acceptance_criteria: acceptanceCriteria,
      next_responsible: input.nextResponsible ?? null,
      result: "",
      history: [
        {
          action: "requested",
          from_status: null,
          to_status: "requested",
          at: now,
          actor: input.from,
          note: objective,
        },
      ],
    };
    const file = path.join(root, "inbox", handoff.to, `${handoff.id}.json`);
    await writeJsonAtomic(file, handoff);
    await appendStateEvent(root, handoff, "requested", null, input.from, objective);
    return handoff;
  });
}

export async function claimHandoff(
  id: string,
  actor: TeamAgent,
  root = defaultCoordinationRoot,
): Promise<TeamHandoff> {
  return transaction(root, async () => {
    const located = await locateHandoff(root, id);
    if (located.archived) throw new Error("Handoff jÃ¡ estÃ¡ encerrado.");
    const { handoff } = located;
    if (handoff.to !== actor) {
      throw new Error(`Somente ${handoff.to} pode assumir este handoff.`);
    }
    if (handoff.status !== "requested") {
      throw new Error(`Handoff nÃ£o pode ser assumido em ${handoff.status}.`);
    }
    await createArtifactLocks(root, handoff, actor);
    const previous = transition(
      handoff,
      "claimed",
      "claimed",
      actor,
      "Responsabilidade assumida.",
    );
    handoff.claimed_at = handoff.updated_at;
    handoff.claimed_by = actor;
    await writeJsonAtomic(located.file, handoff);
    await appendStateEvent(
      root,
      handoff,
      "claimed",
      previous,
      actor,
      "Responsabilidade assumida.",
    );
    return handoff;
  });
}

const updateTransitions: Record<
  HandoffStatus,
  Partial<Record<HandoffStatus, HandoffAction>>
> = {
  requested: { blocked: "blocked", cancelled: "cancelled" },
  claimed: {
    in_progress: "started",
    review: "submitted_for_review",
    blocked: "blocked",
    cancelled: "cancelled",
  },
  in_progress: {
    review: "submitted_for_review",
    blocked: "blocked",
    cancelled: "cancelled",
  },
  review: {
    in_progress: "started",
    blocked: "blocked",
    cancelled: "cancelled",
  },
  completed: {},
  blocked: {},
  cancelled: {},
};

function canOperate(handoff: TeamHandoff, actor: TeamAgent): boolean {
  if (actor === "felipe") return true;
  if (handoff.status === "requested") {
    return actor === handoff.from || actor === handoff.to;
  }
  return actor === handoff.claimed_by;
}

export async function updateHandoff(
  id: string,
  status: HandoffStatus,
  actor: TeamAgent,
  note: string,
  root = defaultCoordinationRoot,
): Promise<TeamHandoff> {
  return transaction(root, async () => {
    const located = await locateHandoff(root, id);
    if (located.archived) throw new Error("Handoff jÃ¡ estÃ¡ encerrado.");
    const { handoff } = located;
    if (!canOperate(handoff, actor)) {
      throw new Error("Ator nÃ£o autorizado a atualizar este handoff.");
    }
    const action = updateTransitions[handoff.status][status];
    if (!action) {
      throw new Error(`TransiÃ§Ã£o invÃ¡lida: ${handoff.status} â†’ ${status}.`);
    }
    if (note.trim().length === 0) {
      throw new Error("AtualizaÃ§Ã£o exige --note.");
    }
    const previous = transition(handoff, status, action, actor, note.trim());
    if (terminalStatuses.has(status)) {
      await releaseArtifactLocks(root, handoff);
    }
    await writeJsonAtomic(located.file, handoff);
    await appendStateEvent(root, handoff, action, previous, actor, note.trim());
    if (terminalStatuses.has(status)) {
      await archiveHandoff(root, located.file, handoff);
    }
    return handoff;
  });
}

export async function completeHandoff(
  id: string,
  actor: TeamAgent,
  result: string,
  root = defaultCoordinationRoot,
): Promise<TeamHandoff> {
  return transaction(root, async () => {
    const located = await locateHandoff(root, id);
    if (located.archived) throw new Error("Handoff jÃ¡ estÃ¡ encerrado.");
    const { handoff } = located;
    if (!["claimed", "in_progress", "review"].includes(handoff.status)) {
      throw new Error(`Handoff nÃ£o pode ser concluÃ­do em ${handoff.status}.`);
    }
    if (!canOperate(handoff, actor)) {
      throw new Error("Somente o responsÃ¡vel atual ou Felipe pode concluir.");
    }
    if (result.trim().length < 5) {
      throw new Error("ConclusÃ£o exige --result com o resultado produzido.");
    }
    const previous = transition(
      handoff,
      "completed",
      "completed",
      actor,
      result.trim(),
    );
    handoff.result = result.trim();
    handoff.completed_at = handoff.updated_at;
    await releaseArtifactLocks(root, handoff);
    await writeJsonAtomic(located.file, handoff);
    await appendStateEvent(
      root,
      handoff,
      "completed",
      previous,
      actor,
      result.trim(),
    );
    await archiveHandoff(root, located.file, handoff);
    return handoff;
  });
}

async function readJsonFiles(directory: string): Promise<TeamHandoff[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const handoffs: TeamHandoff[] = [];
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
    handoffs.push(
      await readJson<TeamHandoff>(path.join(directory, entry.name)),
    );
  }
  return handoffs;
}

export async function listInbox(
  agent: TeamAgent,
  root = defaultCoordinationRoot,
): Promise<TeamHandoff[]> {
  await ensureCoordinationStructure(root);
  const handoffs = await readJsonFiles(path.join(root, "inbox", agent));
  return handoffs.sort((left, right) =>
    left.created_at.localeCompare(right.created_at),
  );
}

export async function listHandoffs(
  root = defaultCoordinationRoot,
): Promise<TeamHandoff[]> {
  await ensureCoordinationStructure(root);
  const handoffs: TeamHandoff[] = [];
  for (const agent of teamAgents) {
    handoffs.push(...(await readJsonFiles(path.join(root, "inbox", agent))));
  }
  handoffs.push(...(await readJsonFiles(path.join(root, "handoffs"))));
  return handoffs.sort((left, right) =>
    right.updated_at.localeCompare(left.updated_at),
  );
}

export async function getHandoff(
  id: string,
  root = defaultCoordinationRoot,
): Promise<TeamHandoff> {
  await ensureCoordinationStructure(root);
  return (await locateHandoff(root, id)).handoff;
}

export async function listArtifactLocks(
  root = defaultCoordinationRoot,
): Promise<ArtifactLock[]> {
  await ensureCoordinationStructure(root);
  const entries = await readdir(path.join(root, "locks"), {
    withFileTypes: true,
  });
  const locks: ArtifactLock[] = [];
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
    locks.push(
      await readJson<ArtifactLock>(path.join(root, "locks", entry.name)),
    );
  }
  return locks.sort((left, right) => left.artifact.localeCompare(right.artifact));
}
