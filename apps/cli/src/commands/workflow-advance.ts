import { resolveVideoLocation } from "../utils/videos.js";
import { advanceWorkflow } from "../../../../engine/workflow-runner.js";

export async function workflowAdvance(
  channelSlug: string,
  videoReference: string,
  options: {
    actor: string;
    note?: string;
    confirmPublished: boolean;
  },
): Promise<void> {
  const video = await resolveVideoLocation(channelSlug, videoReference);
  const state = await advanceWorkflow(video.directory, options);
  console.log(
    `Workflow avançou: ${channelSlug}/${video.folderName} → ${state.status}`,
  );
}
