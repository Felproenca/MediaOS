import path from "node:path";
import {
  inspectMediaRuntime,
  parseWhisperModel,
  probeMedia,
  transcribeMedia,
} from "../../../../engine/media-tools.js";
import {
  ensureDir,
  exists,
  projectRoot,
  writeJson,
} from "../utils/fs.js";
import { assertValidSlug, slugify } from "../utils/slug.js";

function optionValue(args: string[], name: string): string | undefined {
  const prefix = `--${name}=`;
  return args.find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
}

function timestamp(): string {
  return new Date().toISOString().replace(/[-:.]/g, "");
}

export async function mediaStatus(args: string[]): Promise<void> {
  if (args.length !== 0) throw new Error("Uso: media-status");
  const runtime = await inspectMediaRuntime();
  console.log(runtime.ffmpeg);
  console.log(runtime.ffprobe);
  console.log(runtime.whisper);
}

export async function mediaProbe(args: string[]): Promise<void> {
  const positional = args.filter((arg) => !arg.startsWith("--"));
  if (positional.length !== 1) {
    throw new Error("Uso: media-probe <arquivo> [--output=caminho.json]");
  }
  const source = path.resolve(positional[0]);
  const probe = await probeMedia(source);
  const defaultDir = path.join(projectRoot, "data", "media", "probes");
  await ensureDir(defaultDir);
  const defaultName = `${timestamp()}-${slugify(path.parse(source).name) || "media"}.probe.json`;
  const output = path.resolve(
    optionValue(args, "output") ?? path.join(defaultDir, defaultName),
  );
  await ensureDir(path.dirname(output));
  const relativeSource = path.relative(projectRoot, source).replaceAll("\\", "/");
  await writeJson(output, {
    schema_version: 1,
    probed_at: new Date().toISOString(),
    source: relativeSource.startsWith("../") ? source : relativeSource,
    ffprobe: probe,
  });
  console.log(`Probe salvo: ${path.relative(projectRoot, output)}`);
}

export async function mediaTranscribe(args: string[]): Promise<void> {
  const positional = args.filter((arg) => !arg.startsWith("--"));
  if (positional.length !== 2) {
    throw new Error(
      "Uso: transcribe <channelSlug> <arquivo> [--model=base] [--language=pt] [--task=transcribe|translate] [--force]",
    );
  }
  const [channelSlug, inputPath] = positional;
  assertValidSlug(channelSlug);
  const channelDir = path.join(projectRoot, "data", "channels", channelSlug);
  if (!(await exists(channelDir))) {
    throw new Error(`Canal não encontrado: ${channelSlug}`);
  }
  const model = parseWhisperModel(optionValue(args, "model") ?? "base");
  const language = optionValue(args, "language");
  const taskValue = optionValue(args, "task") ?? "transcribe";
  if (!["transcribe", "translate"].includes(taskValue)) {
    throw new Error("Task inválida. Use transcribe ou translate.");
  }
  if (taskValue === "translate" && model === "turbo") {
    throw new Error("O modelo turbo não suporta tradução. Use medium ou large.");
  }

  const outputDir = path.join(channelDir, "production", "transcripts");
  const result = await transcribeMedia({
    inputPath,
    outputDir,
    model,
    language,
    task: taskValue as "transcribe" | "translate",
    force: args.includes("--force"),
  });
  console.log(
    `${result.cached ? "Transcrição reutilizada do cache" : "Transcrição criada"}: ${path.relative(projectRoot, result.file)}`,
  );
  console.log(`Idioma detectado: ${result.transcript.engine.language_detected}`);
  console.log(`Dispositivo: ${result.transcript.engine.device}`);
  console.log(`Segmentos: ${result.transcript.segments.length}`);
  console.log(
    `Palavras: ${result.transcript.segments.reduce((total, segment) => total + segment.words.length, 0)}`,
  );
}
