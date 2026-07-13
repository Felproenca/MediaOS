import { readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import type { ErrorObject, ValidateFunction } from "ajv";
import type { FormatsPlugin } from "ajv-formats";
import { exists, projectRoot, readJson } from "../utils/fs.js";

type JsonSchema = Record<string, unknown>;
const require = createRequire(import.meta.url);
const { Ajv2020 } = require("ajv/dist/2020") as typeof import("ajv/dist/2020.js");
const addFormats = (
  require("ajv-formats") as { default: FormatsPlugin }
).default;

const schemaFiles = [
  "browser-evidence.schema.json",
  "channel.schema.json",
  "video.schema.json",
  "pattern.schema.json",
  "packaging.schema.json",
  "postmortem.schema.json",
  "repository-catalog.schema.json",
  "team-handoff.schema.json",
  "team-lock.schema.json",
  "team-state.schema.json",
  "transcript.schema.json",
  "workflow-state.schema.json",
  "tool-registry.schema.json",
  "tool-health.schema.json",
  "external-repo-registry.schema.json",
  "control-plane.schema.json",
  "asset-registry.schema.json",
  "video-operations.schema.json",
  "knowledge-catalog.schema.json",
];

function formatErrors(errors: ErrorObject[] | null | undefined): string {
  return (errors ?? [])
    .map((error) => `${error.instancePath || "/"} ${error.message}`)
    .join("; ");
}

async function loadValidators(): Promise<Map<string, ValidateFunction>> {
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv);
  const validators = new Map<string, ValidateFunction>();

  for (const file of schemaFiles) {
    const schema = await readJson<JsonSchema>(
      path.join(projectRoot, "core", "schemas", file),
    );
    validators.set(file, ajv.compile(schema));
  }
  return validators;
}

export async function validateProject(): Promise<void> {
  const validators = await loadValidators();
  const failures: string[] = [];
  let checked = 0;
  const channelsDir = path.join(projectRoot, "data", "channels");

  if (await exists(channelsDir)) {
    const channels = (await readdir(channelsDir, { withFileTypes: true })).filter(
      (entry) => entry.isDirectory(),
    );

    for (const channel of channels) {
      const channelDir = path.join(channelsDir, channel.name);
      const memoryPath = path.join(channelDir, "memory.json");
      if (await exists(memoryPath)) {
        const validator = validators.get("channel.schema.json")!;
        const data = await readJson<unknown>(memoryPath);
        checked += 1;
        if (!validator(data)) {
          failures.push(`${memoryPath}: ${formatErrors(validator.errors)}`);
        }
      }

      const controlPlanePath = path.join(channelDir, "control-plane.json");
      if (await exists(controlPlanePath)) {
        const validator = validators.get("control-plane.schema.json")!;
        const data = await readJson<{ channel_slug?: string }>(controlPlanePath);
        checked += 1;
        if (!validator(data)) {
          failures.push(`${controlPlanePath}: ${formatErrors(validator.errors)}`);
        } else if (data.channel_slug !== channel.name) {
          failures.push(
            `${controlPlanePath}: channel_slug deve ser "${channel.name}"`,
          );
        }
      }

      const assetRegistryPath = path.join(channelDir, "assets", "registry.json");
      if (await exists(assetRegistryPath)) {
        const validator = validators.get("asset-registry.schema.json")!;
        const data = await readJson<{ channel_slug?: string }>(assetRegistryPath);
        checked += 1;
        if (!validator(data)) {
          failures.push(`${assetRegistryPath}: ${formatErrors(validator.errors)}`);
        } else if (data.channel_slug !== channel.name) {
          failures.push(
            `${assetRegistryPath}: channel_slug deve ser "${channel.name}"`,
          );
        }
      }

      const videosDir = path.join(channelDir, "videos");
      const videos = (await exists(videosDir))
        ? (await readdir(videosDir, { withFileTypes: true })).filter((entry) =>
            entry.isDirectory(),
          )
        : [];

      for (const video of videos) {
        const videoDir = path.join(videosDir, video.name);
        const workflowPath = path.join(videoDir, "workflow-state.json");
        if (!(await exists(workflowPath))) {
          failures.push(`${workflowPath}: arquivo obrigatório ausente`);
        } else {
          const validator = validators.get("workflow-state.schema.json")!;
          const data = await readJson<{
            channel_slug?: string;
            video_slug?: string;
            status?: string;
            history?: Array<{
              to?: string;
              action?: string;
              event?: string;
              stage?: string;
              task_file?: string;
              created_at?: string;
            }>;
          }>(workflowPath);
          checked += 1;
          if (!validator(data)) {
            failures.push(
              `${workflowPath}: ${formatErrors(validator.errors)}`,
            );
          } else {
            const expectedVideoSlug = video.name.replace(/^\d{3}-/, "");
            if (data.channel_slug !== channel.name) {
              failures.push(
                `${workflowPath}: channel_slug deve ser "${channel.name}"`,
              );
            }
            if (data.video_slug !== expectedVideoSlug) {
              failures.push(
                `${workflowPath}: video_slug deve ser "${expectedVideoSlug}"`,
              );
            }
            if (data.history?.at(-1)?.to !== data.status) {
              failures.push(
                `${workflowPath}: último evento do histórico não corresponde ao status atual`,
              );
            }
            for (const [index, event] of (data.history ?? []).entries()) {
              if (
                event.action === "task_generated" &&
                (event.event !== "task_generated" ||
                  !event.stage ||
                  !event.task_file ||
                  !event.created_at)
              ) {
                failures.push(
                  `${workflowPath}: history[${index}] task_generated está incompleto`,
                );
              }
            }
          }
        }

        const packagingPath = path.join(videoDir, "04-packaging.json");
        if (await exists(packagingPath)) {
          const validator = validators.get("packaging.schema.json")!;
          const data = await readJson<unknown>(packagingPath);
          checked += 1;
          if (!validator(data)) {
            failures.push(`${packagingPath}: ${formatErrors(validator.errors)}`);
          }
        }

        const videoOperationsPath = path.join(videoDir, "video-operations.json");
        if (await exists(videoOperationsPath)) {
          const validator = validators.get("video-operations.schema.json")!;
          const data = await readJson<{
            channel_slug?: string;
            video_id?: string;
            production?: { history?: Array<{ to?: string }>; status?: string };
          }>(videoOperationsPath);
          checked += 1;
          if (!validator(data)) {
            failures.push(
              `${videoOperationsPath}: ${formatErrors(validator.errors)}`,
            );
          } else {
            if (data.channel_slug !== channel.name) {
              failures.push(
                `${videoOperationsPath}: channel_slug deve ser "${channel.name}"`,
              );
            }
            if (data.production?.history?.at(-1)?.to !== data.production?.status) {
              failures.push(
                `${videoOperationsPath}: último evento de produção não corresponde ao status atual`,
              );
            }
          }
        }

        const directionPath = path.join(videoDir, "07-video-direction.json");
        if (await exists(directionPath)) {
          const validator = validators.get("video.schema.json")!;
          const data = await readJson<unknown>(directionPath);
          checked += 1;
          if (!validator(data)) {
            failures.push(`${directionPath}: ${formatErrors(validator.errors)}`);
          }
        }
      }

      const transcriptsDir = path.join(
        channelDir,
        "production",
        "transcripts",
      );
      if (await exists(transcriptsDir)) {
        for (const entry of await readdir(transcriptsDir, {
          withFileTypes: true,
        })) {
          if (
            !entry.isFile() ||
            !entry.name.endsWith(".transcript.json")
          ) {
            continue;
          }
          const target = path.join(transcriptsDir, entry.name);
          const validator = validators.get("transcript.schema.json")!;
          const data = await readJson<{
            segments?: Array<{ start?: number; end?: number }>;
          }>(target);
          checked += 1;
          if (!validator(data)) {
            failures.push(`${target}: ${formatErrors(validator.errors)}`);
            continue;
          }
          for (const [index, segment] of (data.segments ?? []).entries()) {
            if ((segment.end ?? 0) < (segment.start ?? 0)) {
              failures.push(
                `${target}: segmento ${index} termina antes de começar`,
              );
            }
          }
        }
      }
    }
  }

  const patternDir = path.join(projectRoot, "data", "patterns");
  if (await exists(patternDir)) {
    for (const entry of await readdir(patternDir, { withFileTypes: true })) {
      if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
      const validator = validators.get("pattern.schema.json")!;
      const target = path.join(patternDir, entry.name);
      const data = await readJson<unknown>(target);
      checked += 1;
      if (!validator(data)) {
        failures.push(`${target}: ${formatErrors(validator.errors)}`);
      }
    }
  }

  const repositoryCatalogPath = path.join(
    projectRoot,
    "data",
    "references",
    "raw",
    "repositories.json",
  );
  if (await exists(repositoryCatalogPath)) {
    const validator = validators.get("repository-catalog.schema.json")!;
    const data = await readJson<unknown>(repositoryCatalogPath);
    checked += 1;
    if (!validator(data)) {
      failures.push(
        `${repositoryCatalogPath}: ${formatErrors(validator.errors)}`,
      );
    }
  }

  const browserEvidenceDir = path.join(
    projectRoot,
    "data",
    "references",
    "browser",
  );
  if (await exists(browserEvidenceDir)) {
    for (const entry of await readdir(browserEvidenceDir, {
      withFileTypes: true,
    })) {
      if (!entry.isDirectory()) continue;
      const target = path.join(browserEvidenceDir, entry.name, "evidence.json");
      if (!(await exists(target))) {
        failures.push(`${target}: arquivo obrigatório ausente`);
        continue;
      }
      const validator = validators.get("browser-evidence.schema.json")!;
      const data = await readJson<unknown>(target);
      checked += 1;
      if (!validator(data)) {
        failures.push(`${target}: ${formatErrors(validator.errors)}`);
      }
    }
  }

  const toolRegistryPath = path.join(
    projectRoot,
    "tools",
    "registry",
    "installed-tools.json",
  );
  if (await exists(toolRegistryPath)) {
    const validator = validators.get("tool-registry.schema.json")!;
    const data = await readJson<unknown>(toolRegistryPath);
    checked += 1;
    if (!validator(data)) {
      failures.push(`${toolRegistryPath}: ${formatErrors(validator.errors)}`);
    }
  }

  const toolHealthPath = path.join(
    projectRoot,
    "tools",
    "registry",
    "tool-health.json",
  );
  if (await exists(toolHealthPath)) {
    const validator = validators.get("tool-health.schema.json")!;
    const data = await readJson<unknown>(toolHealthPath);
    checked += 1;
    if (!validator(data)) {
      failures.push(`${toolHealthPath}: ${formatErrors(validator.errors)}`);
    }
  }

  const externalReposRegistryPath = path.join(
    projectRoot,
    "external-repos",
    "registry.json",
  );
  if (await exists(externalReposRegistryPath)) {
    const validator = validators.get("external-repo-registry.schema.json")!;
    const data = await readJson<unknown>(externalReposRegistryPath);
    checked += 1;
    if (!validator(data)) {
      failures.push(
        `${externalReposRegistryPath}: ${formatErrors(validator.errors)}`,
      );
    }
  }

  const knowledgeCatalogPath = path.join(projectRoot, "knowledge", "catalog.json");
  if (await exists(knowledgeCatalogPath)) {
    const validator = validators.get("knowledge-catalog.schema.json")!;
    const data = await readJson<unknown>(knowledgeCatalogPath);
    checked += 1;
    if (!validator(data)) {
      failures.push(
        `${knowledgeCatalogPath}: ${formatErrors(validator.errors)}`,
      );
    }
  }

  const coordinationDir = path.join(projectRoot, "coordination");
  if (await exists(coordinationDir)) {
    const statePath = path.join(coordinationDir, "team-state.json");
    if (!(await exists(statePath))) {
      failures.push(`${statePath}: arquivo obrigatório ausente`);
    } else {
      const validator = validators.get("team-state.schema.json")!;
      const data = await readJson<{
        event_count?: number;
        history?: unknown[];
      }>(statePath);
      checked += 1;
      if (!validator(data)) {
        failures.push(`${statePath}: ${formatErrors(validator.errors)}`);
      } else if (data.event_count !== data.history?.length) {
        failures.push(
          `${statePath}: event_count não corresponde ao tamanho do histórico`,
        );
      }
    }

    const activeHandoffs = new Map<string, string>();
    const inboxDir = path.join(coordinationDir, "inbox");
    if (await exists(inboxDir)) {
      for (const agent of ["claude", "codex", "mimo", "felipe"]) {
        const agentDir = path.join(inboxDir, agent);
        if (!(await exists(agentDir))) {
          failures.push(`${agentDir}: inbox obrigatória ausente`);
          continue;
        }
        for (const entry of await readdir(agentDir, { withFileTypes: true })) {
          if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
          const target = path.join(agentDir, entry.name);
          const validator = validators.get("team-handoff.schema.json")!;
          const data = await readJson<{
            id?: string;
            to?: string;
            status?: string;
            history?: Array<{ to_status?: string }>;
          }>(target);
          checked += 1;
          if (!validator(data)) {
            failures.push(`${target}: ${formatErrors(validator.errors)}`);
            continue;
          }
          if (data.to !== agent) {
            failures.push(`${target}: destinatário deve ser "${agent}"`);
          }
          if (["completed", "blocked", "cancelled"].includes(data.status ?? "")) {
            failures.push(`${target}: handoff terminal deve estar arquivado`);
          }
          if (data.history?.at(-1)?.to_status !== data.status) {
            failures.push(
              `${target}: último evento não corresponde ao status atual`,
            );
          }
          if (data.id) activeHandoffs.set(data.id, target);
        }
      }
    }

    const archiveDir = path.join(coordinationDir, "handoffs");
    if (await exists(archiveDir)) {
      for (const entry of await readdir(archiveDir, { withFileTypes: true })) {
        if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
        const target = path.join(archiveDir, entry.name);
        const validator = validators.get("team-handoff.schema.json")!;
        const data = await readJson<{
          status?: string;
          history?: Array<{ to_status?: string }>;
        }>(target);
        checked += 1;
        if (!validator(data)) {
          failures.push(`${target}: ${formatErrors(validator.errors)}`);
          continue;
        }
        if (!["completed", "blocked", "cancelled"].includes(data.status ?? "")) {
          failures.push(`${target}: arquivo histórico ainda está ativo`);
        }
        if (data.history?.at(-1)?.to_status !== data.status) {
          failures.push(
            `${target}: último evento não corresponde ao status atual`,
          );
        }
      }
    }

    const locksDir = path.join(coordinationDir, "locks");
    if (await exists(locksDir)) {
      for (const entry of await readdir(locksDir, { withFileTypes: true })) {
        if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
        const target = path.join(locksDir, entry.name);
        const validator = validators.get("team-lock.schema.json")!;
        const data = await readJson<{ handoff_id?: string }>(target);
        checked += 1;
        if (!validator(data)) {
          failures.push(`${target}: ${formatErrors(validator.errors)}`);
          continue;
        }
        if (!data.handoff_id || !activeHandoffs.has(data.handoff_id)) {
          failures.push(`${target}: lock sem handoff ativo correspondente`);
        }
      }
    }
  }

  if (failures.length > 0) {
    console.error(`Validação falhou em ${failures.length} arquivo(s):`);
    failures.forEach((failure) => console.error(`- ${failure}`));
    process.exitCode = 1;
    return;
  }

  console.log(`Validação concluída: ${checked} arquivo(s) JSON válido(s).`);
}
