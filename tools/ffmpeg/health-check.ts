import { spawn } from "node:child_process";

export type ToolCheckResult = {
  available: boolean;
  version: string;
  error?: string;
};

function runVersionCheck(command: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, ["-version"], {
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
        resolve(stdout);
        return;
      }
      reject(new Error(stderr || stdout || `${command} encerrou com código ${code}.`));
    });
  });
}

export async function checkFfmpeg(): Promise<ToolCheckResult> {
  try {
    const output = await runVersionCheck("ffmpeg");
    return { available: true, version: output.split(/\r?\n/, 1)[0] ?? "" };
  } catch (error) {
    return {
      available: false,
      version: "",
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
