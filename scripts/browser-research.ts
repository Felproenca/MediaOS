import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium, type ConsoleMessage } from "@playwright/test";
import { projectRoot } from "../apps/cli/src/utils/fs.js";

type ConsoleEntry = {
  type: string;
  text: string;
  location: { url: string; lineNumber: number; columnNumber: number };
};

type NetworkEntry = {
  url: string;
  method: string;
  resource_type: string;
  status: number | null;
  failure: string | null;
};

type LinkEntry = {
  text: string;
  href: string;
  external: boolean;
};

function optionValue(args: string[], name: string): string | undefined {
  const prefix = `--${name}=`;
  return args.find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
}

function slug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function timestamp(value: Date): string {
  return value.toISOString().replace(/[-:.]/g, "");
}

function isPrivateHostname(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return (
    normalized === "localhost" ||
    normalized === "::1" ||
    normalized.endsWith(".local") ||
    /^127\./.test(normalized) ||
    /^10\./.test(normalized) ||
    /^192\.168\./.test(normalized) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(normalized)
  );
}

function normalizeText(value: string): string {
  return value
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function consoleEntry(message: ConsoleMessage): ConsoleEntry {
  const location = message.location();
  return {
    type: message.type(),
    text: message.text(),
    location: {
      url: location.url,
      lineNumber: location.lineNumber,
      columnNumber: location.columnNumber,
    },
  };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const rawUrl = args.find((arg) => !arg.startsWith("--"));
  if (!rawUrl) {
    throw new Error(
      "Uso: npm run research-page -- <url> [--label=nome] [--allow-local]",
    );
  }

  const requestedUrl = new URL(rawUrl);
  if (!["http:", "https:"].includes(requestedUrl.protocol)) {
    throw new Error("Somente URLs HTTP ou HTTPS são permitidas.");
  }
  if (isPrivateHostname(requestedUrl.hostname) && !args.includes("--allow-local")) {
    throw new Error(
      "Destino local ou privado exige --allow-local. Não use essa opção para pesquisa externa.",
    );
  }

  const capturedAt = new Date();
  const label =
    slug(optionValue(args, "label") ?? requestedUrl.hostname) || "pagina";
  const outputDir = path.join(
    projectRoot,
    "data",
    "references",
    "browser",
    `${timestamp(capturedAt)}-${label}`,
  );
  await mkdir(outputDir, { recursive: true });

  const consoleEntries: ConsoleEntry[] = [];
  const networkByRequest = new Map<string, NetworkEntry>();
  const warnings: string[] = [
    "Captura automatizada é fonte bruta e deve passar por Pattern Intelligence.",
    "Trace pode conter URLs e conteúdo público carregado pela página; não usar em sessão autenticada.",
  ];
  let navigationError: string | null = null;
  let statusCode: number | null = null;
  let finalUrl = requestedUrl.toString();
  let title = "";
  let description = "";
  let language = "";
  let html = "";
  let text = "";
  let links: LinkEntry[] = [];

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  await context.tracing.start({
    screenshots: true,
    snapshots: true,
    sources: true,
  });
  const page = await context.newPage();

  page.on("console", (message) => consoleEntries.push(consoleEntry(message)));
  page.on("pageerror", (error) => {
    consoleEntries.push({
      type: "pageerror",
      text: error.message,
      location: { url: page.url(), lineNumber: 0, columnNumber: 0 },
    });
  });
  page.on("request", (request) => {
    networkByRequest.set(request.url(), {
      url: request.url(),
      method: request.method(),
      resource_type: request.resourceType(),
      status: null,
      failure: null,
    });
  });
  page.on("response", (response) => {
    const current = networkByRequest.get(response.url());
    if (current) current.status = response.status();
  });
  page.on("requestfailed", (request) => {
    const current = networkByRequest.get(request.url());
    if (current) current.failure = request.failure()?.errorText ?? "unknown";
  });

  try {
    const response = await page.goto(requestedUrl.toString(), {
      waitUntil: "domcontentloaded",
      timeout: 30_000,
    });
    statusCode = response?.status() ?? null;
    try {
      await page.waitForLoadState("networkidle", { timeout: 5_000 });
    } catch {
      warnings.push(
        "A página não atingiu networkidle em 5 segundos; a captura continuou.",
      );
    }

    finalUrl = page.url();
    title = await page.title();
    description =
      (await page
        .locator('meta[name="description"]')
        .getAttribute("content")
        .catch(() => null)) ?? "";
    language =
      (await page.locator("html").getAttribute("lang").catch(() => null)) ?? "";
    html = await page.content();
    text = normalizeText(await page.locator("body").innerText());
    links = await page.locator("a[href]").evaluateAll((anchors) => {
      const currentOrigin = window.location.origin;
      const unique = new Map<string, LinkEntry>();
      for (const anchor of anchors) {
        const element = anchor as HTMLAnchorElement;
        if (!["http:", "https:"].includes(element.protocol)) continue;
        const href = element.href;
        if (!unique.has(href)) {
          unique.set(href, {
            text: (element.innerText || element.getAttribute("aria-label") || "")
              .replace(/\s+/g, " ")
              .trim(),
            href,
            external: element.origin !== currentOrigin,
          });
        }
      }
      return [...unique.values()];
    });
    await page.screenshot({
      path: path.join(outputDir, "screenshot.png"),
      fullPage: true,
      animations: "disabled",
      caret: "hide",
    });
  } catch (error) {
    navigationError = error instanceof Error ? error.message : String(error);
    warnings.push(`Falha de navegação: ${navigationError}`);
    html = await page.content().catch(() => "");
    text = normalizeText(
      await page
        .locator("body")
        .innerText()
        .catch(() => ""),
    );
    await page
      .screenshot({
        path: path.join(outputDir, "screenshot.png"),
        fullPage: true,
      })
      .catch(() => undefined);
  } finally {
    await context.tracing.stop({ path: path.join(outputDir, "trace.zip") });
    await browser.close();
  }

  const htmlHash = createHash("sha256").update(html).digest("hex");
  const networkEntries = [...networkByRequest.values()].slice(0, 2_000);
  await writeFile(path.join(outputDir, "page.html"), html, "utf8");
  await writeFile(path.join(outputDir, "page.txt"), `${text}\n`, "utf8");
  await writeFile(
    path.join(outputDir, "links.json"),
    `${JSON.stringify(links, null, 2)}\n`,
    "utf8",
  );
  await writeFile(
    path.join(outputDir, "console.json"),
    `${JSON.stringify(consoleEntries, null, 2)}\n`,
    "utf8",
  );
  await writeFile(
    path.join(outputDir, "network.json"),
    `${JSON.stringify(networkEntries, null, 2)}\n`,
    "utf8",
  );

  const evidence = {
    schema_version: 1,
    captured_at: capturedAt.toISOString(),
    requested_url: requestedUrl.toString(),
    final_url: finalUrl,
    status_code: statusCode,
    title,
    description,
    language,
    viewport: { width: 1440, height: 900 },
    artifacts: {
      screenshot: "screenshot.png",
      trace: "trace.zip",
      html: "page.html",
      text: "page.txt",
      links: "links.json",
      console: "console.json",
      network: "network.json",
    },
    counts: {
      links: links.length,
      console_entries: consoleEntries.length,
      network_entries: networkEntries.length,
      text_characters: text.length,
    },
    content_sha256: htmlHash,
    navigation_error: navigationError,
    warnings,
  };
  await writeFile(
    path.join(outputDir, "evidence.json"),
    `${JSON.stringify(evidence, null, 2)}\n`,
    "utf8",
  );

  console.log(`Evidência salva em: ${path.relative(projectRoot, outputDir)}`);
  console.log(`Título: ${title || "(não disponível)"}`);
  console.log(`URL final: ${finalUrl}`);
  console.log(`Status: ${statusCode ?? "indisponível"}`);
  console.log(`Links: ${links.length}`);
  console.log(
    `Trace: npx playwright show-trace "${path.join(outputDir, "trace.zip")}"`,
  );
  if (navigationError) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

