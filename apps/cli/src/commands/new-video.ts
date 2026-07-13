import { readdir } from "node:fs/promises";
import path from "node:path";
import { ensureDir, exists, projectRoot } from "../utils/fs.js";
import { assertValidSlug, slugify } from "../utils/slug.js";
import { renderTemplate, templateDir } from "../utils/templates.js";

export async function newVideo(channelSlug: string, videoTitle: string): Promise<void> {
  assertValidSlug(channelSlug);
  const channelDir = path.join(projectRoot, "data", "channels", channelSlug);
  if (!(await exists(channelDir))) {
    throw new Error(
      `Canal "${channelSlug}" não existe. Execute: npm run init-channel -- ${channelSlug}`,
    );
  }

  const titleSlug = slugify(videoTitle);
  if (!titleSlug) {
    throw new Error("O título precisa conter ao menos uma letra ou número.");
  }

  const videosDir = path.join(channelDir, "videos");
  await ensureDir(videosDir);
  const existing = await readdir(videosDir, { withFileTypes: true });
  const numbers = existing
    .filter((entry) => entry.isDirectory())
    .map((entry) => Number(entry.name.match(/^(\d{3})-/)?.[1] ?? 0));
  const nextNumber = Math.max(0, ...numbers) + 1;
  const sequence = String(nextNumber).padStart(3, "0");
  const folderName = `${sequence}-${titleSlug}`;
  const target = path.join(videosDir, folderName);
  await ensureDir(target);
  await ensureDir(path.join(target, "_tasks"));

  const source = templateDir("video");
  const files = await readdir(source, { withFileTypes: true });
  const variables = {
    CHANNEL_SLUG: channelSlug,
    VIDEO_TITLE: videoTitle,
    VIDEO_SLUG: titleSlug,
    VIDEO_ID: `${channelSlug}-${sequence}`,
    CREATED_AT: new Date().toISOString(),
    channelSlug,
    videoTitle,
    videoSlug: titleSlug,
    videoId: `${channelSlug}-${sequence}`,
    createdAt: new Date().toISOString(),
  };

  for (const file of files) {
    if (file.isFile()) {
      await renderTemplate(
        path.join(source, file.name),
        path.join(target, file.name),
        variables,
      );
    }
  }

  console.log(`Vídeo criado: data/channels/${channelSlug}/videos/${folderName}`);
}
