import { isWorkflowStatus } from "../../../../engine/workflow-definition.js";
import { reopenWorkflow } from "../../../../engine/workflow-runner.js";
import { resolveVideoLocation } from "../utils/videos.js";

export async function workflowReopen(
  channelSlug: string,
  videoReference: string,
  target: string,
  options: { actor: string; reason: string },
): Promise<void> {
  if (!isWorkflowStatus(target)) {
    throw new Error(`Estado de destino inválido: ${target}`);
  }
  if (!options.reason.trim()) {
    throw new Error("Reabertura exige --reason=<motivo>.");
  }
  const video = await resolveVideoLocation(channelSlug, videoReference);
  const state = await reopenWorkflow(video.directory, target, options);
  console.log(
    `Workflow reaberto: ${channelSlug}/${video.folderName} → ${state.status}`,
  );
}
