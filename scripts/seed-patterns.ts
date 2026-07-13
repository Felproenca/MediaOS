import path from "node:path";
import { projectRoot, writeJson } from "../apps/cli/src/utils/fs.js";

const files = {
  "hook-patterns.json": "hook",
  "retention-patterns.json": "retention",
  "visual-patterns.json": "visual",
  "editing-patterns.json": "editing",
  "thumbnail-patterns.json": "thumbnail",
} as const;

for (const [file, type] of Object.entries(files)) {
  await writeJson(path.join(projectRoot, "data", "patterns", file), {
    type,
    patterns: [],
  });
}

console.log("Coleções de padrões inicializadas.");
