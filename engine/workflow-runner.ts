import { rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { readJson } from "../apps/cli/src/utils/fs.js";
import {
  getWorkflowDefinition,
  workflowStatusIndex,
} from "./workflow-definition.js";
import { evaluateWorkflowGate } from "./workflow-gates.js";
import type {
  GateResult,
  WorkflowState,
  WorkflowStatus,
} from "./workflow-types.js";

export const workflowStateFilename = "workflow-state.json";

export type WorkflowInspection = {
  state: WorkflowState;
  gate: GateResult;
  next: WorkflowStatus | null;
};

async function writeStateAtomic(
  videoDir: string,
  state: WorkflowState,
): Promise<void> {
  const target = path.join(videoDir, workflowStateFilename);
  const temporary = `${target}.${process.pid}.tmp`;
  await writeFile(temporary, `${JSON.stringify(state, null, 2)}\n`, "utf8");
  await rename(temporary, target);
}

export async function readWorkflowState(
  videoDir: string,
): Promise<WorkflowState> {
  return readJson<WorkflowState>(path.join(videoDir, workflowStateFilename));
}

export async function recordTaskGenerated(
  videoDir: string,
  options: {
    stage: string;
    taskFile: string;
    actor: string;
  },
): Promise<WorkflowState> {
  const state = await readWorkflowState(videoDir);
  const now = new Date().toISOString();
  state.updated_at = now;
  state.history.push({
    from: state.status,
    to: state.status,
    action: "task_generated",
    event: "task_generated",
    stage: options.stage,
    task_file: options.taskFile,
    created_at: now,
    at: now,
    actor: options.actor,
    note: `Ordem de serviço gerada para ${options.stage}.`,
  });
  await writeStateAtomic(videoDir, state);
  return state;
}

export async function inspectWorkflow(
  videoDir: string,
): Promise<WorkflowInspection> {
  const state = await readWorkflowState(videoDir);
  const definition = getWorkflowDefinition(state.status);
  const gate = await evaluateWorkflowGate(videoDir, state.status);
  return { state, gate, next: definition.next };
}

export async function advanceWorkflow(
  videoDir: string,
  options: {
    actor: string;
    note?: string;
    confirmPublished?: boolean;
  },
): Promise<WorkflowState> {
  const state = await readWorkflowState(videoDir);
  const definition = getWorkflowDefinition(state.status);
  if (definition.next === null) {
    throw new Error("O workflow já está concluído.");
  }

  if (state.status === "distribution_ready" && !options.confirmPublished) {
    const reasons = [
      "A publicação precisa de confirmação humana explícita com --confirm-published.",
    ];
    state.blocked_reasons = reasons;
    state.updated_at = new Date().toISOString();
    await writeStateAtomic(videoDir, state);
    throw new Error(`Workflow bloqueado:\n- ${reasons.join("\n- ")}`);
  }

  const gate = await evaluateWorkflowGate(videoDir, state.status);
  if (!gate.passed) {
    state.blocked_reasons = gate.reasons;
    state.updated_at = new Date().toISOString();
    await writeStateAtomic(videoDir, state);
    throw new Error(`Workflow bloqueado:\n- ${gate.reasons.join("\n- ")}`);
  }

  const previous = state.status;
  const now = new Date().toISOString();
  state.status = definition.next;
  state.updated_at = now;
  state.blocked_reasons = [];
  state.history.push({
    from: previous,
    to: definition.next,
    action: "advanced",
    at: now,
    actor: options.actor,
    note: options.note ?? "",
  });
  await writeStateAtomic(videoDir, state);
  return state;
}

export async function reopenWorkflow(
  videoDir: string,
  target: WorkflowStatus,
  options: { actor: string; reason: string },
): Promise<WorkflowState> {
  const state = await readWorkflowState(videoDir);
  if (workflowStatusIndex(target) >= workflowStatusIndex(state.status)) {
    throw new Error(
      "Reabertura só pode retornar para um estado anterior ao atual.",
    );
  }

  const previous = state.status;
  const now = new Date().toISOString();
  state.status = target;
  state.updated_at = now;
  state.blocked_reasons = [];
  state.history.push({
    from: previous,
    to: target,
    action: "reopened",
    at: now,
    actor: options.actor,
    note: options.reason,
  });
  await writeStateAtomic(videoDir, state);
  return state;
}

export type WorkflowStep = {
  id: string;
  run: () => Promise<void>;
};

export async function runWorkflow(steps: WorkflowStep[]): Promise<void> {
  for (const step of steps) {
    await step.run();
  }
}
