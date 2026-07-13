import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  activeTaskStage,
  generateNextTask,
  listGeneratedTasks,
  taskFileForStage,
  type TaskStage,
} from "../../../../engine/execution-tasks.js";
import {
  advanceWorkflow,
  readWorkflowState,
} from "../../../../engine/workflow-runner.js";
import { exists, projectRoot, readJson } from "../utils/fs.js";
import { resolveVideoLocation } from "../utils/videos.js";

export async function nextTask(
  channelSlug: string,
  videoReference: string,
  actor: string,
): Promise<void> {
  const video = await resolveVideoLocation(channelSlug, videoReference);
  const result = await generateNextTask(
    channelSlug,
    video.directory,
    video.folderName,
    actor,
  );
  console.log(`Current stage: ${result.stage}`);
  console.log(`Prompt generated: ${result.taskFile}`);
}

export async function taskList(
  channelSlug: string,
  videoReference: string,
): Promise<void> {
  const video = await resolveVideoLocation(channelSlug, videoReference);
  const tasks = await listGeneratedTasks(video.directory);
  if (tasks.length === 0) {
    console.log("Nenhuma task gerada.");
    return;
  }
  console.log(`Tasks: ${channelSlug}/${video.folderName}`);
  for (const task of tasks) {
    console.log(
      `- ${task.stage} [${task.status}] ${task.createdAt} — ${task.file}`,
    );
  }
}

export async function taskOpen(
  channelSlug: string,
  videoReference: string,
  stage: string,
): Promise<void> {
  const video = await resolveVideoLocation(channelSlug, videoReference);
  const taskFile = taskFileForStage(video.directory, stage);
  if (!(await exists(path.join(projectRoot, taskFile)))) {
    throw new Error(
      `Task ainda não gerada: ${taskFile}. Execute next-task primeiro.`,
    );
  }
  console.log(taskFile);
}

async function requireMarkdown(
  videoDir: string,
  file: string,
  fragments: string[],
): Promise<void> {
  const content = await readFile(path.join(videoDir, file), "utf8");
  const missing = fragments.filter((fragment) => !content.includes(fragment));
  if (missing.length > 0) {
    throw new Error(
      `${file} não passou pelo gate: faltando ${missing.join(", ")}.`,
    );
  }
}

export async function completeStage(
  channelSlug: string,
  videoReference: string,
  stage: TaskStage,
  actor: string,
): Promise<void> {
  const video = await resolveVideoLocation(channelSlug, videoReference);
  const state = await readWorkflowState(video.directory);

  if (stage === "fact_audit") {
    if (state.status !== "audit_pending") {
      throw new Error("fact_audit só pode ser concluído em audit_pending.");
    }
    await requireMarkdown(video.directory, "06-fact-audit.md", [
      "- **Decision:** `approved`",
      "- **Production gate:** `open`",
    ]);
    console.log(
      "Etapa concluída: fact_audit. Estado preservado em audit_pending; gere creative_direction com next-task.",
    );
    return;
  }

  if (stage === "creative_direction") {
    if (state.status !== "audit_pending") {
      throw new Error(
        "creative_direction só pode ser concluído em audit_pending.",
      );
    }
    const direction = await readJson<{ approval_status?: string }>(
      path.join(video.directory, "07-video-direction.json"),
    );
    if (direction.approval_status !== "approved") {
      throw new Error(
        '07-video-direction.json precisa ter approval_status igual a "approved".',
      );
    }
    console.log(
      "Etapa concluída: creative_direction. Estado preservado em audit_pending; gere production_plan com next-task.",
    );
    return;
  }

  const active = await activeTaskStage(video.directory, state.status);
  if (active !== stage) {
    throw new Error(
      `Stage incompatível: solicitado ${stage}, ativo ${active ?? state.status}.`,
    );
  }
  const updated = await advanceWorkflow(video.directory, {
    actor,
    note: `Etapa operacional concluída: ${stage}.`,
  });
  console.log(
    `Etapa concluída: ${stage}. Workflow → ${updated.status}`,
  );
}

type Packaging = {
  status?: string;
  approval_status?: string;
  approved_by?: string;
  approved_at?: string;
  [key: string]: unknown;
};

export async function approvePackaging(
  channelSlug: string,
  videoReference: string,
  actor: string,
): Promise<void> {
  if (actor.toLowerCase() !== "felipe") {
    throw new Error("Packaging é uma decisão humana reservada a Felipe.");
  }
  const video = await resolveVideoLocation(channelSlug, videoReference);
  const state = await readWorkflowState(video.directory);
  if (state.status !== "packaging_pending") {
    throw new Error(
      `approve-packaging exige packaging_pending; estado atual: ${state.status}.`,
    );
  }
  const packagingPath = path.join(video.directory, "04-packaging.json");
  const packaging = await readJson<Packaging>(packagingPath);
  const required = [
    "target_viewer",
    "core_promise",
    "title_main",
    "thumbnail_prompt",
    "ctr_hypothesis",
    "originality_notes",
  ];
  const missing = required.filter(
    (field) =>
      typeof packaging[field] !== "string" ||
      (packaging[field] as string).trim().length === 0,
  );
  if (missing.length > 0) {
    throw new Error(
      `Packaging incompleto; preencha antes da aprovação: ${missing.join(", ")}.`,
    );
  }
  const now = new Date().toISOString();
  packaging.status = "approved";
  packaging.approval_status = "approved";
  packaging.approved_by = actor;
  packaging.approved_at = now;
  const temporary = `${packagingPath}.${process.pid}.tmp`;
  await writeFile(
    temporary,
    `${JSON.stringify(packaging, null, 2)}\n`,
    "utf8",
  );
  await rename(temporary, packagingPath);
  const updated = await advanceWorkflow(video.directory, {
    actor,
    note: "Packaging aprovado explicitamente por Felipe.",
  });
  console.log(
    `Packaging aprovado: ${channelSlug}/${video.folderName} → ${updated.status}`,
  );
}
