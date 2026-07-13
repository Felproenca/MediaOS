import { readdir } from "node:fs/promises";
import path from "node:path";
import { ensureDir, exists, projectRoot, readJson } from "../utils/fs.js";

type WorkflowSummary = { status?: string };

export async function showStatus(): Promise<void> {
  const channelsDir = path.join(projectRoot, "data", "channels");
  await ensureDir(channelsDir);
  const channels = (await readdir(channelsDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  if (channels.length === 0) {
    console.log("Nenhum canal criado.");
    return;
  }

  console.log("MediaOS");
  for (const channel of channels) {
    const videosDir = path.join(channelsDir, channel.name, "videos");
    let videos: Array<{ name: string; status: string }> = [];
    try {
      const videoEntries = (await readdir(videosDir, { withFileTypes: true }))
        .filter((entry) => entry.isDirectory())
        .sort((a, b) => a.name.localeCompare(b.name));
      for (const entry of videoEntries) {
        const workflowPath = path.join(
          videosDir,
          entry.name,
          "workflow-state.json",
        );
        const workflow = (await exists(workflowPath))
          ? await readJson<WorkflowSummary>(workflowPath)
          : {};
        videos.push({
          name: entry.name,
          status: workflow.status ?? "workflow-state ausente",
        });
      }
    } catch {
      // Um canal incompleto ainda aparece no diagnóstico.
    }

    console.log(`\n${channel.name} (${videos.length} vídeo${videos.length === 1 ? "" : "s"})`);
    for (const video of videos) {
      console.log(`  - ${video.name} [${video.status}]`);
    }
  }
}
