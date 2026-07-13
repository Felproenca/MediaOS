import { chromium } from "@playwright/test";

export type ToolCheckResult = {
  available: boolean;
  version: string;
  error?: string;
};

export async function checkPlaywright(): Promise<ToolCheckResult> {
  try {
    const browser = await chromium.launch({ headless: true });
    const version = browser.version();
    await browser.close();
    return { available: true, version };
  } catch (error) {
    return {
      available: false,
      version: "",
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
