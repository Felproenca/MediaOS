import path from "node:path";
import { projectRoot, readJson, writeJson } from "../apps/cli/src/utils/fs.js";

export type ChannelMemory = {
  channelSlug: string;
  createdAt: string;
  mode: "creator" | "dark" | "undecided";
  status: "draft" | "active" | "paused" | "archived";
  decisions: string[];
  learnings: string[];
};

export async function readChannelMemory(slug: string): Promise<ChannelMemory> {
  return readJson<ChannelMemory>(
    path.join(projectRoot, "data", "channels", slug, "memory.json"),
  );
}

export async function writeChannelMemory(memory: ChannelMemory): Promise<void> {
  await writeJson(
    path.join(projectRoot, "data", "channels", memory.channelSlug, "memory.json"),
    memory,
  );
}
