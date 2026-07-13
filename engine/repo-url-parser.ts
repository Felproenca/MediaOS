import { slugify } from "../apps/cli/src/utils/slug.js";

export type ParsedRepoUrl = {
  provider: "github" | "other";
  owner: string | null;
  repo: string | null;
  name: string;
  normalizedUrl: string;
};

const githubPattern =
  /^\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/;

export function parseRepoUrl(rawUrl: string): ParsedRepoUrl {
  const trimmed = rawUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`URL inválida: "${rawUrl}"`);
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error(`URL deve ser http ou https: "${rawUrl}"`);
  }

  if (parsed.hostname.toLowerCase() === "github.com") {
    const match = githubPattern.exec(parsed.pathname);
    if (!match) {
      throw new Error(`URL do GitHub não reconhecida: "${rawUrl}"`);
    }
    const [, owner, repo] = match;
    const name = slugify(`${owner}-${repo}`);
    if (!name) throw new Error(`Não foi possível derivar um nome de "${rawUrl}"`);
    return {
      provider: "github",
      owner,
      repo,
      name,
      normalizedUrl: `https://github.com/${owner}/${repo}`,
    };
  }

  const fallbackName =
    slugify(`${parsed.hostname}-${parsed.pathname}`) || slugify(parsed.hostname);
  if (!fallbackName) {
    throw new Error(`Não foi possível derivar um nome de "${rawUrl}"`);
  }
  return {
    provider: "other",
    owner: null,
    repo: null,
    name: fallbackName,
    normalizedUrl: `${parsed.origin}${parsed.pathname.replace(/\/$/, "")}`,
  };
}
