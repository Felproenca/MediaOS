import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { exists } from "../../apps/cli/src/utils/fs.js";

export type ToolCheckResult = {
  available: boolean;
  version: string;
  error?: string;
};

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, "..", "..");

function whisperPython(): string {
  return path.join(
    projectRoot,
    "tools",
    "whisper",
    ".venv",
    process.platform === "win32" ? "Scripts/python.exe" : "bin/python",
  );
}

function runImportCheck(python: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      python,
      [
        "-c",
        "import torch, whisper; print(f'openai-whisper=20250625 torch={torch.__version__} cuda={torch.cuda.is_available()}')",
      ],
      { windowsHide: true, shell: false },
    );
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
        resolve(stdout);
        return;
      }
      reject(new Error(stderr || stdout || `python encerrou com código ${code}.`));
    });
  });
}

export async function checkWhisper(): Promise<ToolCheckResult> {
  const python = whisperPython();
  if (!(await exists(python))) {
    return {
      available: false,
      version: "",
      error:
        "Ambiente Whisper ausente. Execute: uv sync --project tools/whisper --python 3.11",
    };
  }
  try {
    const output = await runImportCheck(python);
    return { available: true, version: output.trim() };
  } catch (error) {
    return {
      available: false,
      version: "",
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
