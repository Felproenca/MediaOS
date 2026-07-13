import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { ensureDir, exists, projectRoot } from "./fs.js";

const doubleBraceTokenPattern = /\{\{([A-Z0-9_]+)\}\}/g;
const singleBraceTokenPattern = /\{([a-z][A-Za-z0-9_]*)\}/g;

export async function renderTemplate(
  templatePath: string,
  destinationPath: string,
  variables: Record<string, string>,
): Promise<void> {
  const raw = await readFile(templatePath, "utf8");
  const rendered = raw
    .replace(
      doubleBraceTokenPattern,
      (match, key: string) => variables[key] ?? match,
    )
    .replace(
      singleBraceTokenPattern,
      (match, key: string) => variables[key] ?? match,
    );
  await writeFile(destinationPath, rendered, "utf8");
}

export async function renderTemplateTree(
  sourceDir: string,
  targetDir: string,
  variables: Record<string, string>,
  options: { overwrite?: boolean } = {},
): Promise<void> {
  await ensureDir(targetDir);
  const entries = await readdir(sourceDir, { withFileTypes: true });

  for (const entry of entries) {
    const source = path.join(sourceDir, entry.name);
    const target = path.join(targetDir, entry.name);

    if (entry.isDirectory()) {
      await renderTemplateTree(source, target, variables, options);
      continue;
    }

    if (entry.isFile() && (options.overwrite || !(await exists(target)))) {
      await renderTemplate(source, target, variables);
    }
  }
}

export function templateDir(kind: "channel" | "video"): string {
  return path.join(projectRoot, "core", "templates", kind);
}
