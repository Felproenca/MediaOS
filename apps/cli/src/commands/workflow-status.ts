import { readdir } from "node:fs/promises";
import path from "node:path";
import { exists, projectRoot } from "../utils/fs.js";
import {
  listVideoLocations,
  resolveVideoLocation,
} from "../utils/videos.js";
import { getWorkflowDefinition } from "../../../../engine/workflow-definition.js";
import {
  inspectWorkflow,
  workflowStateFilename,
} from "../../../../engine/workflow-runner.js";

async function printVideoStatus(
  folderName: string,
  directory: string,
): Promise<void> {
  if (!(await exists(path.join(directory, workflowStateFilename)))) {
    console.log(`  - ${folderName} [workflow-state ausente]`);
    return;
  }
  const { state } = await inspectWorkflow(directory);
  console.log(`  - ${folderName} [${state.status}]`);
}

export async function showWorkflowStatus(
  channelSlug?: string,
  videoReference?: string,
): Promise<void> {
  if (channelSlug && videoReference) {
    const video = await resolveVideoLocation(channelSlug, videoReference);
    const inspection = await inspectWorkflow(video.directory);
    const definition = getWorkflowDefinition(inspection.state.status);
    console.log(`${channelSlug}/${video.folderName}`);
    console.log(`Estado: ${inspection.state.status}`);
    console.log(`Etapa: ${definition.label}`);
    console.log(`Responsável: ${definition.owner}`);
    console.log(`Workflow: core/workflows/${definition.workflow}`);
    console.log(`Artefato principal: ${definition.primaryArtifact}`);
    console.log(`Próximo estado: ${inspection.next ?? "nenhum"}`);
    console.log(`Gate atual: ${inspection.gate.passed ? "aprovado" : "bloqueado"}`);
    for (const reason of inspection.gate.reasons) {
      console.log(`  - ${reason}`);
    }
    if (inspection.state.status === "distribution_ready") {
      console.log(
        "  - Publicação exige workflow-advance com --confirm-published.",
      );
    }
    console.log("\nHistórico recente:");
    for (const entry of inspection.state.history.slice(-5)) {
      console.log(
        `  - ${entry.at} ${entry.action}: ${entry.from ?? "início"} → ${entry.to} (${entry.actor})${entry.note ? ` — ${entry.note}` : ""}`,
      );
    }
    return;
  }

  const channelsDir = path.join(projectRoot, "data", "channels");
  const channels = channelSlug
    ? [channelSlug]
    : (await readdir(channelsDir, { withFileTypes: true }))
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort();

  for (const channel of channels) {
    console.log(channel);
    const videos = await listVideoLocations(channel);
    if (videos.length === 0) {
      console.log("  (sem vídeos)");
      continue;
    }
    for (const video of videos) {
      await printVideoStatus(video.folderName, video.directory);
    }
  }
}
