import { readdir } from "node:fs/promises";
import path from "node:path";
import { exists, projectRoot } from "./fs.js";

export type VideoLocation = {
  folderName: string;
  directory: string;
};

export async function listVideoLocations(
  channelSlug: string,
): Promise<VideoLocation[]> {
  const videosDir = path.join(
    projectRoot,
    "data",
    "channels",
    channelSlug,
    "videos",
  );
  if (!(await exists(videosDir))) return [];
  return (await readdir(videosDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => ({
      folderName: entry.name,
      directory: path.join(videosDir, entry.name),
    }))
    .sort((a, b) => a.folderName.localeCompare(b.folderName));
}

export async function resolveVideoLocation(
  channelSlug: string,
  reference: string,
): Promise<VideoLocation> {
  const videos = await listVideoLocations(channelSlug);
  const normalizedSequence = /^\d{1,3}$/.test(reference)
    ? reference.padStart(3, "0")
    : null;
  const matches = videos.filter((video) => {
    const slug = video.folderName.replace(/^\d{3}-/, "");
    return (
      video.folderName === reference ||
      slug === reference ||
      (normalizedSequence !== null &&
        video.folderName.startsWith(`${normalizedSequence}-`))
    );
  });

  if (matches.length === 0) {
    throw new Error(
      `Vídeo "${reference}" não encontrado no canal "${channelSlug}".`,
    );
  }
  if (matches.length > 1) {
    throw new Error(
      `Referência ambígua "${reference}": ${matches
        .map((match) => match.folderName)
        .join(", ")}`,
    );
  }
  return matches[0];
}
