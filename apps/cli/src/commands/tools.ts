import path from "node:path";
import { checkFfmpeg } from "../../../../tools/ffmpeg/health-check.js";
import { checkPlaywright } from "../../../../tools/playwright/health-check.js";
import { checkWhisper } from "../../../../tools/whisper/health-check.js";
import { exists, projectRoot, readJson, writeJson } from "../utils/fs.js";

type InstalledTool = {
  name: string;
  status: string;
  purpose: string;
  entry_points?: string[];
  health_check_command: string;
  documentation?: string;
  enabled: boolean;
};

type ToolCheckResult = {
  available: boolean;
  version: string;
  error?: string;
};

const registryPath = path.join(
  projectRoot,
  "tools",
  "registry",
  "installed-tools.json",
);
const healthPath = path.join(projectRoot, "tools", "registry", "tool-health.json");

const checks: Record<string, () => Promise<ToolCheckResult>> = {
  playwright: checkPlaywright,
  ffmpeg: checkFfmpeg,
  whisper: checkWhisper,
};

function printResult(name: string, result: ToolCheckResult): void {
  const label = result.available ? "ok" : "indisponível";
  const version = result.version ? ` (${result.version})` : "";
  const error = result.error ? ` — ${result.error}` : "";
  console.log(`${name}: ${label}${version}${error}`);
}

async function persistHealth(
  results: Record<string, ToolCheckResult>,
): Promise<void> {
  const current = (await exists(healthPath))
    ? await readJson<Record<string, unknown>>(healthPath)
    : {};
  const merged: Record<string, unknown> = {
    ...current,
    last_checked_at: new Date().toISOString(),
  };
  for (const [name, result] of Object.entries(results)) {
    merged[name] = result.error
      ? { available: result.available, version: result.version, last_error: result.error }
      : { available: result.available, version: result.version };
  }
  await writeJson(healthPath, merged);
}

export async function toolsList(args: string[]): Promise<void> {
  if (args.length !== 0) throw new Error("Uso: tools-list");
  if (!(await exists(registryPath))) {
    throw new Error(
      `Registry de ferramentas ausente: ${path.relative(projectRoot, registryPath)}`,
    );
  }
  const registry = await readJson<{ tools: InstalledTool[] }>(registryPath);
  console.log(`Ferramentas registradas: ${registry.tools.length}`);
  registry.tools.forEach((tool) => {
    console.log(
      `- ${tool.name} [${tool.status}] enabled=${tool.enabled}: ${tool.purpose}`,
    );
  });
}

export async function toolsCheck(args: string[]): Promise<void> {
  if (args.length !== 0) throw new Error("Uso: tools-check");
  const results: Record<string, ToolCheckResult> = {};
  for (const [name, check] of Object.entries(checks)) {
    results[name] = await check();
  }
  await persistHealth(results);
  Object.entries(results).forEach(([name, result]) => printResult(name, result));
}

export async function toolCheck(args: string[]): Promise<void> {
  if (args.length !== 1) {
    throw new Error(
      `Uso: tool-check <${Object.keys(checks).join("|")}>`,
    );
  }
  const name = args[0];
  const check = checks[name];
  if (!check) {
    throw new Error(
      `Ferramenta desconhecida: ${name}. Use: ${Object.keys(checks).join(", ")}`,
    );
  }
  const result = await check();
  await persistHealth({ [name]: result });
  printResult(name, result);
}
