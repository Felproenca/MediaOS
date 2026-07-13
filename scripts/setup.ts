import { readdir } from "node:fs/promises";
import { ensureDir, projectRoot } from "../apps/cli/src/utils/fs.js";
import {
  renderTemplateTree,
  templateDir,
} from "../apps/cli/src/utils/templates.js";
import path from "node:path";
import { ensureCoordinationStructure } from "../engine/team-coordination.js";

const directories = [
  "data/channels",
  "data/references/raw",
  "data/references/analyzed",
  "data/references/browser",
  "data/references/rejected",
  "data/concepts/backlog",
  "data/concepts/approved",
  "data/concepts/rejected",
  "data/assets/brand",
  "data/assets/broll",
  "data/assets/music",
  "data/assets/sfx",
  "data/assets/thumbnails",
  "data/assets/renders",
  "data/media/probes",
];

for (const directory of directories) {
  await ensureDir(path.join(projectRoot, directory));
}

await ensureCoordinationStructure();

const channelsDir = path.join(projectRoot, "data", "channels");
const channels = (await readdir(channelsDir, { withFileTypes: true })).filter(
  (entry) => entry.isDirectory(),
);

for (const channel of channels) {
  await renderTemplateTree(
    templateDir("channel"),
    path.join(channelsDir, channel.name),
    {
      CHANNEL_SLUG: channel.name,
      CHANNEL_NAME: channel.name.replace(
        /(^|-)([a-z])/g,
        (_, separator, letter) =>
          `${separator ? " " : ""}${letter.toUpperCase()}`,
      ),
      CREATED_AT: new Date().toISOString(),
      channelSlug: channel.name,
      channelName: channel.name.replace(
        /(^|-)([a-z])/g,
        (_, separator, letter) =>
          `${separator ? " " : ""}${letter.toUpperCase()}`,
      ),
      createdAt: new Date().toISOString(),
    },
    { overwrite: false },
  );
  await ensureDir(path.join(channelsDir, channel.name, "videos"));
}

console.log(
  `Estrutura local verificada; ${channels.length} canal(is) sincronizado(s).`,
);
