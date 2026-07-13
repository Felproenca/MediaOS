import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import {
  probeMedia,
  transcribeMedia,
} from "../engine/media-tools.js";

const require = createRequire(import.meta.url);
const { Ajv2020 } = require("ajv/dist/2020") as typeof import("ajv/dist/2020.js");
const addFormats = (
  require("ajv-formats") as {
    default: (ajv: InstanceType<typeof Ajv2020>) => unknown;
  }
).default;

async function run(command: string, args: string[]): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, {
      windowsHide: true,
      shell: false,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stderr = "";
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk: string) => {
      stderr += chunk;
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} falhou (${code}): ${stderr}`));
    });
  });
}

const directory = await mkdtemp(path.join(os.tmpdir(), "mediaos-media-verify-"));
const resolvedTemp = path.resolve(os.tmpdir());
const resolvedDirectory = path.resolve(directory);
if (!resolvedDirectory.startsWith(`${resolvedTemp}${path.sep}`)) {
  throw new Error("Diretório temporário fora da raiz esperada.");
}

try {
  const source = path.join(directory, "spoken-test.wav");
  await run("ffmpeg", [
    "-hide_banner",
    "-loglevel",
    "error",
    "-y",
    "-f",
    "lavfi",
    "-i",
    "flite=text='Media OS local transcription is working':voice=slt",
    "-ar",
    "16000",
    "-ac",
    "1",
    source,
  ]);

  const probe = await probeMedia(source);
  assert.ok(Number(probe.format?.duration) > 0);
  assert.equal(
    probe.streams?.some((stream) => stream.codec_type === "audio"),
    true,
  );

  const outputDir = path.join(directory, "transcripts");
  const first = await transcribeMedia({
    inputPath: source,
    outputDir,
    model: "tiny",
    language: "en",
    force: true,
  });
  assert.equal(first.cached, false);
  assert.ok(first.transcript.text.length > 0);
  assert.ok(
    first.transcript.segments.some((segment) => segment.words.length > 0),
  );
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv);
  const schema = JSON.parse(
    await readFile(
      path.join(process.cwd(), "core", "schemas", "transcript.schema.json"),
      "utf8",
    ),
  ) as Record<string, unknown>;
  const validate = ajv.compile(schema);
  assert.equal(
    validate(first.transcript),
    true,
    JSON.stringify(validate.errors),
  );

  const second = await transcribeMedia({
    inputPath: source,
    outputDir,
    model: "tiny",
    language: "en",
  });
  assert.equal(second.cached, true);
  assert.equal(second.file, first.file);

  console.log("FFmpeg probe: OK");
  console.log(`Whisper tiny: "${first.transcript.text}"`);
  console.log("Timestamps por palavra: OK");
  console.log("Schema de transcrição: OK");
  console.log("Cache por hash: OK");
} finally {
  await rm(resolvedDirectory, { recursive: true, force: true });
}
