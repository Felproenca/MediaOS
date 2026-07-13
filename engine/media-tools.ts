import { createHash, randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import {
  mkdir,
  readFile,
  rename,
  stat,
  unlink,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { exists, projectRoot } from "../apps/cli/src/utils/fs.js";
import { slugify } from "../apps/cli/src/utils/slug.js";

export const whisperModels = [
  "tiny",
  "base",
  "small",
  "medium",
  "large",
  "large-v1",
  "large-v2",
  "large-v3",
  "turbo",
] as const;
export type WhisperModel = (typeof whisperModels)[number];

type ProcessResult = {
  stdout: string;
  stderr: string;
};

type WhisperWord = {
  word?: string;
  start?: number;
  end?: number;
  probability?: number;
};

type WhisperSegment = {
  id?: number;
  start?: number;
  end?: number;
  text?: string;
  no_speech_prob?: number;
  avg_logprob?: number;
  words?: WhisperWord[];
};

type RawWhisperResult = {
  text?: string;
  language?: string;
  segments?: WhisperSegment[];
  _mediaos?: {
    engine?: string;
    engine_version?: string;
    model?: string;
    device?: string;
    word_timestamps?: boolean;
  };
};

type ProbeFormat = {
  filename?: string;
  format_name?: string;
  format_long_name?: string;
  duration?: string;
  size?: string;
  bit_rate?: string;
  tags?: Record<string, string>;
};

type ProbeStream = {
  index?: number;
  codec_name?: string;
  codec_long_name?: string;
  codec_type?: string;
  sample_rate?: string;
  channels?: number;
  channel_layout?: string;
  width?: number;
  height?: number;
  avg_frame_rate?: string;
  duration?: string;
  tags?: Record<string, string>;
};

export type MediaProbe = {
  streams?: ProbeStream[];
  format?: ProbeFormat;
};

export type CanonicalTranscript = {
  schema_version: 1;
  transcript_id: string;
  created_at: string;
  source: {
    path: string;
    sha256: string;
    size_bytes: number;
    duration_seconds: number | null;
    format: string;
    audio_codec: string;
    sample_rate: number | null;
    channels: number | null;
  };
  engine: {
    name: "openai-whisper";
    version: string;
    model: WhisperModel;
    device: string;
    task: "transcribe" | "translate";
    language_requested: string | null;
    language_detected: string;
    word_timestamps: true;
  };
  artifacts: {
    text: string;
    srt: string;
    normalized_audio_cache: string;
  };
  text: string;
  segments: Array<{
    id: number;
    start: number;
    end: number;
    text: string;
    no_speech_probability: number | null;
    average_log_probability: number | null;
    words: Array<{
      word: string;
      start: number;
      end: number;
      probability: number | null;
    }>;
  }>;
};

async function runProcess(
  command: string,
  args: string[],
  options: { cwd?: string } = {},
): Promise<ProcessResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd ?? projectRoot,
      windowsHide: true,
      shell: false,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk: string) => {
      stderr += chunk;
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve({ stdout, stderr });
        return;
      }
      reject(
        new Error(
          `${command} encerrou com código ${code}.\n${stderr || stdout}`.trim(),
        ),
      );
    });
  });
}

async function writeAtomic(target: string, content: string): Promise<void> {
  const temporary = `${target}.${process.pid}.${randomUUID()}.tmp`;
  await writeFile(temporary, content, "utf8");
  await rename(temporary, target);
}

async function fileSha256(target: string): Promise<string> {
  const hash = createHash("sha256");
  await new Promise<void>((resolve, reject) => {
    const stream = createReadStream(target);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("error", reject);
    stream.on("end", resolve);
  });
  return hash.digest("hex");
}

function workspacePath(target: string): string {
  const relative = path.relative(projectRoot, target).replaceAll("\\", "/");
  return relative.startsWith("../") ? target : relative;
}

function whisperPython(): string {
  return path.join(
    projectRoot,
    "tools",
    "whisper",
    ".venv",
    process.platform === "win32" ? "Scripts/python.exe" : "bin/python",
  );
}

function seconds(value: string | undefined): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function integer(value: string | undefined): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : null;
}

function srtTime(value: number): string {
  const totalMilliseconds = Math.max(0, Math.round(value * 1000));
  const milliseconds = totalMilliseconds % 1000;
  const totalSeconds = Math.floor(totalMilliseconds / 1000);
  const secondsPart = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secondsPart).padStart(2, "0")},${String(milliseconds).padStart(3, "0")}`;
}

export function transcriptToSrt(
  segments: CanonicalTranscript["segments"],
): string {
  return `${segments
    .map(
      (segment, index) =>
        `${index + 1}\n${srtTime(segment.start)} --> ${srtTime(segment.end)}\n${segment.text.trim()}`,
    )
    .join("\n\n")}\n`;
}

export function parseWhisperModel(value: string): WhisperModel {
  if (!(whisperModels as readonly string[]).includes(value)) {
    throw new Error(
      `Modelo Whisper inválido: ${value}. Use: ${whisperModels.join(", ")}.`,
    );
  }
  return value as WhisperModel;
}

export async function probeMedia(inputPath: string): Promise<MediaProbe> {
  const source = path.resolve(inputPath);
  if (!(await exists(source))) {
    throw new Error(`Arquivo de mídia não encontrado: ${source}`);
  }
  const { stdout } = await runProcess("ffprobe", [
    "-v",
    "error",
    "-print_format",
    "json",
    "-show_format",
    "-show_streams",
    source,
  ]);
  return JSON.parse(stdout) as MediaProbe;
}

export async function inspectMediaRuntime(): Promise<{
  ffmpeg: string;
  ffprobe: string;
  whisper: string;
}> {
  const ffmpeg = await runProcess("ffmpeg", ["-version"]);
  const ffprobe = await runProcess("ffprobe", ["-version"]);
  const python = whisperPython();
  if (!(await exists(python))) {
    throw new Error(
      "Ambiente Whisper ausente. Execute: uv sync --project tools/whisper --python 3.11",
    );
  }
  const whisper = await runProcess(python, [
    "-c",
    "import torch, whisper; print(f'openai-whisper=20250625 torch={torch.__version__} cuda={torch.cuda.is_available()}')",
  ]);
  return {
    ffmpeg: ffmpeg.stdout.split(/\r?\n/, 1)[0] ?? "",
    ffprobe: ffprobe.stdout.split(/\r?\n/, 1)[0] ?? "",
    whisper: whisper.stdout.trim(),
  };
}

export type TranscribeMediaOptions = {
  inputPath: string;
  outputDir: string;
  model: WhisperModel;
  language?: string;
  task?: "transcribe" | "translate";
  force?: boolean;
};

export async function transcribeMedia(
  options: TranscribeMediaOptions,
): Promise<{ transcript: CanonicalTranscript; file: string; cached: boolean }> {
  const source = path.resolve(options.inputPath);
  if (!(await exists(source))) {
    throw new Error(`Arquivo de mídia não encontrado: ${source}`);
  }
  const sourceInfo = await stat(source);
  if (!sourceInfo.isFile()) throw new Error("A entrada precisa ser um arquivo.");

  const python = whisperPython();
  if (!(await exists(python))) {
    throw new Error(
      "Whisper não está instalado. Execute: uv sync --project tools/whisper --python 3.11",
    );
  }

  const outputDir = path.resolve(options.outputDir);
  const normalizedDir = path.join(outputDir, "..", "audio-normalized");
  await mkdir(outputDir, { recursive: true });
  await mkdir(normalizedDir, { recursive: true });

  const sha256 = await fileSha256(source);
  const sourceSlug = slugify(path.parse(source).name) || "media";
  const languageKey = slugify(options.language ?? "auto") || "auto";
  const task = options.task ?? "transcribe";
  const baseName = `${sourceSlug}.${sha256.slice(0, 12)}.${options.model}.${languageKey}.${task}`;
  const transcriptFile = path.join(outputDir, `${baseName}.transcript.json`);
  if (!options.force && (await exists(transcriptFile))) {
    return {
      transcript: JSON.parse(
        await readFile(transcriptFile, "utf8"),
      ) as CanonicalTranscript,
      file: transcriptFile,
      cached: true,
    };
  }

  const probe = await probeMedia(source);
  const audioStream = probe.streams?.find(
    (stream) => stream.codec_type === "audio",
  );
  if (!audioStream) throw new Error("A mídia não contém stream de áudio.");

  const normalizedAudio = path.join(normalizedDir, `${sha256}.wav`);
  if (!(await exists(normalizedAudio))) {
    await runProcess("ffmpeg", [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-i",
      source,
      "-vn",
      "-map_metadata",
      "-1",
      "-ac",
      "1",
      "-ar",
      "16000",
      "-c:a",
      "pcm_s16le",
      normalizedAudio,
    ]);
  }

  const rawFile = path.join(outputDir, `.${baseName}.${randomUUID()}.raw.json`);
  const wrapper = path.join(projectRoot, "tools", "whisper", "transcribe.py");
  const modelDir = path.join(projectRoot, "tools", "whisper", "models");
  const args = [
    wrapper,
    normalizedAudio,
    "--output",
    rawFile,
    "--model",
    options.model,
    "--task",
    task,
    "--model-dir",
    modelDir,
  ];
  if (options.language) args.push("--language", options.language);

  try {
    await runProcess(python, args);
    const raw = JSON.parse(await readFile(rawFile, "utf8")) as RawWhisperResult;
    const segments = (raw.segments ?? []).map((segment, index) => ({
      id: segment.id ?? index,
      start: segment.start ?? 0,
      end: segment.end ?? 0,
      text: segment.text?.trim() ?? "",
      no_speech_probability: segment.no_speech_prob ?? null,
      average_log_probability: segment.avg_logprob ?? null,
      words: (segment.words ?? []).map((word) => ({
        word: word.word ?? "",
        start: word.start ?? 0,
        end: word.end ?? 0,
        probability: word.probability ?? null,
      })),
    }));
    const textFile = path.join(outputDir, `${baseName}.txt`);
    const srtFile = path.join(outputDir, `${baseName}.srt`);
    const transcript: CanonicalTranscript = {
      schema_version: 1,
      transcript_id: `${sourceSlug}-${sha256.slice(0, 12)}-${options.model}-${languageKey}-${task}`,
      created_at: new Date().toISOString(),
      source: {
        path: workspacePath(source),
        sha256,
        size_bytes: sourceInfo.size,
        duration_seconds: seconds(probe.format?.duration),
        format: probe.format?.format_name ?? "",
        audio_codec: audioStream.codec_name ?? "",
        sample_rate: integer(audioStream.sample_rate),
        channels: audioStream.channels ?? null,
      },
      engine: {
        name: "openai-whisper",
        version: raw._mediaos?.engine_version ?? "20250625",
        model: options.model,
        device: raw._mediaos?.device ?? "unknown",
        task,
        language_requested: options.language ?? null,
        language_detected: raw.language ?? "",
        word_timestamps: true,
      },
      artifacts: {
        text: workspacePath(textFile),
        srt: workspacePath(srtFile),
        normalized_audio_cache: workspacePath(normalizedAudio),
      },
      text: raw.text?.trim() ?? "",
      segments,
    };
    await writeAtomic(textFile, `${transcript.text}\n`);
    await writeAtomic(srtFile, transcriptToSrt(segments));
    await writeAtomic(
      transcriptFile,
      `${JSON.stringify(transcript, null, 2)}\n`,
    );
    return { transcript, file: transcriptFile, cached: false };
  } finally {
    if (await exists(rawFile)) await unlink(rawFile);
  }
}

