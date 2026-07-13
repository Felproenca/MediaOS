import path from "node:path";
import { assertValidSlug } from "../utils/slug.js";
import { ensureDir, exists, projectRoot } from "../utils/fs.js";
import { renderTemplateTree, templateDir } from "../utils/templates.js";

export async function initChannel(slug: string): Promise<void> {
  assertValidSlug(slug);
  const target = path.join(projectRoot, "data", "channels", slug);

  if (await exists(target)) {
    throw new Error(`O canal "${slug}" já existe.`);
  }

  await ensureDir(target);
  const source = templateDir("channel");
  const variables = {
    CHANNEL_SLUG: slug,
    CHANNEL_NAME: slug.replace(/(^|-)([a-z])/g, (_, separator, letter) =>
      `${separator ? " " : ""}${letter.toUpperCase()}`,
    ),
    CREATED_AT: new Date().toISOString(),
    channelSlug: slug,
    channelName: slug.replace(/(^|-)([a-z])/g, (_, separator, letter) =>
      `${separator ? " " : ""}${letter.toUpperCase()}`,
    ),
    createdAt: new Date().toISOString(),
  };

  await renderTemplateTree(source, target, variables, { overwrite: true });
  await ensureDir(path.join(target, "videos"));
  console.log(`Canal criado: data/channels/${slug}`);
}
