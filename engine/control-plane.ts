import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import {
  ensureDir,
  exists,
  projectRoot,
  readJson,
  writeJson,
} from "../apps/cli/src/utils/fs.js";
import { readWorkflowState } from "./workflow-runner.js";

export const productionStatuses = [
  "not_started",
  "assets_pending",
  "capture_pending",
  "editing_pending",
  "review_pending",
  "final_qc",
  "master_approved",
] as const;

export type ProductionStatus = (typeof productionStatuses)[number];
export type AssetType =
  | "brand"
  | "image"
  | "video"
  | "audio"
  | "music"
  | "sfx"
  | "font"
  | "document"
  | "other";
export type KnowledgeKind =
  | "research"
  | "pattern"
  | "study"
  | "transcript"
  | "postmortem";

export type ControlPlane = {
  schema_version: 1;
  channel_slug: string;
  lifecycle: "draft" | "ready" | "active" | "paused" | "archived";
  readiness: {
    mode: "undecided" | "creator" | "dark";
    documents: {
      channel_dna: boolean;
      audience: boolean;
      content_pillars: boolean;
      voice: boolean;
      visual_style: boolean;
    };
    approved_by: string;
    approved_at: string;
  };
  portfolio: {
    ideas: Array<{
      id: string;
      title: string;
      objective: string;
      pillar: string;
      status:
        | "inbox"
        | "research_candidate"
        | "approved"
        | "scheduled"
        | "in_production"
        | "published"
        | "rejected";
      scores: IdeaScores;
      priority_score: number;
      created_at: string;
      updated_at: string;
    }>;
  };
  calendar: Array<{
    idea_id: string;
    target_date: string;
    owner: string;
    status: "planned" | "committed" | "done" | "cancelled";
  }>;
  capacity: {
    weekly_hours: number;
    max_work_in_progress: number;
  };
  budget: {
    currency: string;
    monthly_limit: number;
    committed: number;
  };
  project_management: {
    manager: string;
    last_review_at: string;
    alerts: Array<{
      code: string;
      severity: "info" | "warning" | "critical";
      message: string;
      created_at: string;
    }>;
  };
  created_at: string;
  updated_at: string;
};

export type IdeaScores = {
  audience_relevance: number;
  differentiation: number;
  evidence: number;
  feasibility: number;
  business_value: number;
};

export type AssetRegistry = {
  schema_version: 1;
  channel_slug: string;
  assets: Array<{
    id: string;
    path: string;
    type: AssetType;
    sha256: string;
    source: string;
    license: string;
    consent_status: "not_applicable" | "pending" | "granted" | "rejected";
    status: "available" | "restricted" | "expired" | "revoked";
    expires_at: string;
    created_at: string;
  }>;
  updated_at: string;
};

export type VideoOperations = {
  schema_version: 1;
  video_id: string;
  channel_slug: string;
  production: {
    status: ProductionStatus;
    master_file: string;
    history: Array<{
      from: ProductionStatus | null | string;
      to: ProductionStatus;
      actor: string;
      note: string;
      at: string;
    }>;
  };
  artifacts: Array<{
    file: string;
    revision: number;
    sha256: string;
    status: "snapshot" | "approved" | "superseded";
    actor: string;
    note: string;
    created_at: string;
    approved_by: string;
    approved_at: string;
  }>;
  economics: {
    currency: string;
    estimated_cost: number;
    actual_cost: number;
    estimated_hours: number;
    actual_hours: number;
  };
  metrics: Array<{
    window: string;
    recorded_at: string;
    views: number;
    ctr: number;
    average_percentage_viewed: number;
    leads: number;
    revenue: number;
  }>;
  pattern_links: Array<{
    pattern_id: string;
    hypothesis: string;
    result: string;
    confidence: "unknown" | "low" | "medium" | "high";
  }>;
  created_at: string;
  updated_at: string;
};

export type KnowledgeCatalog = {
  schema_version: 1;
  entries: Array<{
    id: string;
    path: string;
    sha256: string;
    kind: KnowledgeKind;
    market: string;
    language: string;
    source_url: string;
    status: "raw" | "reviewed" | "approved" | "rejected" | "stale";
    fresh_until: string;
    derived_from: string[];
    created_at: string;
  }>;
  updated_at: string;
};

export type PmStatus = {
  channel: string;
  videos: Array<{ folder: string; workflow_status: string; production_status: string }>;
  readiness_gaps: string[];
  alerts: string[];
};

function nowIso(): string {
  return new Date().toISOString();
}

function relative(root: string, target: string): string {
  return path.relative(root, target).replaceAll("\\", "/");
}

function workspacePath(root: string, input: string): string {
  const resolved = path.resolve(root, input);
  const normalizedRoot = path.resolve(root);
  if (resolved !== normalizedRoot && !resolved.startsWith(`${normalizedRoot}${path.sep}`)) {
    throw new Error(`Caminho fora do workspace: ${input}`);
  }
  return resolved;
}

async function hashFile(filePath: string): Promise<string> {
  return createHash("sha256").update(await readFile(filePath)).digest("hex");
}

async function listChannelSlugs(root = projectRoot): Promise<string[]> {
  const channelsDir = path.join(root, "data", "channels");
  if (!(await exists(channelsDir))) return [];
  return (await readdir(channelsDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export async function resolveVideoDir(
  channelSlug: string,
  video: string,
  root = projectRoot,
): Promise<string> {
  const videosDir = path.join(root, "data", "channels", channelSlug, "videos");
  if (!(await exists(videosDir))) {
    throw new Error(`Canal sem diretório de vídeos: ${channelSlug}`);
  }
  const candidates = (await readdir(videosDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  const match =
    candidates.find((candidate) => candidate === video) ??
    candidates.find((candidate) => candidate.startsWith(`${video}-`)) ??
    candidates.find((candidate) => candidate.replace(/^\d{3}-/, "") === video);
  if (!match) {
    throw new Error(`Vídeo não encontrado em ${channelSlug}: ${video}`);
  }
  return path.join(videosDir, match);
}

function defaultControlPlane(channelSlug: string, createdAt = nowIso()): ControlPlane {
  return {
    schema_version: 1,
    channel_slug: channelSlug,
    lifecycle: "draft",
    readiness: {
      mode: "undecided",
      documents: {
        channel_dna: false,
        audience: false,
        content_pillars: false,
        voice: false,
        visual_style: false,
      },
      approved_by: "",
      approved_at: "",
    },
    portfolio: { ideas: [] },
    calendar: [],
    capacity: { weekly_hours: 0, max_work_in_progress: 2 },
    budget: { currency: "BRL", monthly_limit: 0, committed: 0 },
    project_management: {
      manager: "mediaos-project-manager",
      last_review_at: "",
      alerts: [],
    },
    created_at: createdAt,
    updated_at: createdAt,
  };
}

function defaultAssetRegistry(channelSlug: string, updatedAt = nowIso()): AssetRegistry {
  return {
    schema_version: 1,
    channel_slug: channelSlug,
    assets: [],
    updated_at: updatedAt,
  };
}

function defaultVideoOperations(
  channelSlug: string,
  videoId: string,
  createdAt = nowIso(),
): VideoOperations {
  return {
    schema_version: 1,
    video_id: videoId,
    channel_slug: channelSlug,
    production: {
      status: "not_started",
      master_file: "",
      history: [
        {
          from: null,
          to: "not_started",
          actor: "mediaos-project-manager",
          note: "Operação de produção inicializada. Produção só avança após gate editorial.",
          at: createdAt,
        },
      ],
    },
    artifacts: [],
    economics: {
      currency: "BRL",
      estimated_cost: 0,
      actual_cost: 0,
      estimated_hours: 0,
      actual_hours: 0,
    },
    metrics: [],
    pattern_links: [],
    created_at: createdAt,
    updated_at: createdAt,
  };
}

function defaultKnowledgeCatalog(updatedAt = nowIso()): KnowledgeCatalog {
  return {
    schema_version: 1,
    entries: [],
    updated_at: updatedAt,
  };
}

export async function readControlPlane(
  channelSlug: string,
  root = projectRoot,
): Promise<ControlPlane> {
  const file = path.join(root, "data", "channels", channelSlug, "control-plane.json");
  if (!(await exists(file))) return defaultControlPlane(channelSlug);
  return readJson<ControlPlane>(file);
}

async function writeControlPlane(
  channelSlug: string,
  data: ControlPlane,
  root = projectRoot,
): Promise<void> {
  await writeJson(path.join(root, "data", "channels", channelSlug, "control-plane.json"), data);
}

export async function readVideoOperations(
  videoDir: string,
): Promise<VideoOperations> {
  const file = path.join(videoDir, "video-operations.json");
  if (!(await exists(file))) {
    const workflow = await readWorkflowState(videoDir);
    return defaultVideoOperations(workflow.channel_slug, workflow.video_id);
  }
  return readJson<VideoOperations>(file);
}

async function writeVideoOperations(videoDir: string, data: VideoOperations): Promise<void> {
  await writeJson(path.join(videoDir, "video-operations.json"), data);
}

export async function ensureControlPlane(options: {
  channelSlug?: string;
  root?: string;
} = {}): Promise<{ channels: number; videos: number; knowledgeCatalog: boolean }> {
  const root = options.root ?? projectRoot;
  const slugs = options.channelSlug ? [options.channelSlug] : await listChannelSlugs(root);
  let channels = 0;
  let videos = 0;

  for (const channelSlug of slugs) {
    const channelDir = path.join(root, "data", "channels", channelSlug);
    if (!(await exists(channelDir))) {
      throw new Error(`Canal não encontrado: ${channelSlug}`);
    }
    const controlFile = path.join(channelDir, "control-plane.json");
    if (!(await exists(controlFile))) {
      await writeJson(controlFile, defaultControlPlane(channelSlug));
      channels += 1;
    }
    const assetsDir = path.join(channelDir, "assets");
    await ensureDir(assetsDir);
    const registryFile = path.join(assetsDir, "registry.json");
    if (!(await exists(registryFile))) {
      await writeJson(registryFile, defaultAssetRegistry(channelSlug));
    }

    const videosDir = path.join(channelDir, "videos");
    if (await exists(videosDir)) {
      for (const video of await readdir(videosDir, { withFileTypes: true })) {
        if (!video.isDirectory()) continue;
        const videoDir = path.join(videosDir, video.name);
        const operationsFile = path.join(videoDir, "video-operations.json");
        if (await exists(path.join(videoDir, "workflow-state.json")) && !(await exists(operationsFile))) {
          const workflow = await readWorkflowState(videoDir);
          await writeJson(
            operationsFile,
            defaultVideoOperations(workflow.channel_slug, workflow.video_id, workflow.created_at),
          );
          videos += 1;
        }
      }
    }
  }

  const knowledgeDir = path.join(root, "knowledge");
  const knowledgeFile = path.join(knowledgeDir, "catalog.json");
  let knowledgeCatalog = false;
  await ensureDir(knowledgeDir);
  if (!(await exists(knowledgeFile))) {
    await writeJson(knowledgeFile, defaultKnowledgeCatalog());
    knowledgeCatalog = true;
  }

  return { channels, videos, knowledgeCatalog };
}

function hasRealContent(content: string): boolean {
  const cleaned = content
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`]*`/g, "")
    .replace(/\[[^\]]*(PREENCHER|preencher|Qual |tema permitido|conceito|nome|ISO 8601)[^\]]*\]/g, "")
    .replace(/> Instrução:[\s\S]*?(?=\n## |\n# |$)/g, "")
    .replace(/[#>*_\-:`|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.length >= 240 && !/\[PREENCHER|pending|Qual transforma|tema permitido|conceito\]/i.test(content);
}

export async function evaluateChannelReadiness(options: {
  channelSlug: string;
  approve?: boolean;
  actor?: string;
  root?: string;
}): Promise<{ control: ControlPlane; gaps: string[] }> {
  const root = options.root ?? projectRoot;
  await ensureControlPlane({ channelSlug: options.channelSlug, root });
  const channelDir = path.join(root, "data", "channels", options.channelSlug);
  const control = await readControlPlane(options.channelSlug, root);
  const memory = await readJson<{ mode?: string }>(path.join(channelDir, "memory.json"));
  control.readiness.mode =
    memory.mode === "creator" || memory.mode === "dark" ? memory.mode : "undecided";

  const files = {
    channel_dna: "channel-dna.md",
    audience: "audience.md",
    content_pillars: "content-pillars.md",
    voice: "voice.md",
    visual_style: "visual-style.md",
  } as const;

  const gaps: string[] = [];
  for (const [key, file] of Object.entries(files) as Array<[keyof ControlPlane["readiness"]["documents"], string]>) {
    const target = path.join(channelDir, file);
    const ok = (await exists(target)) && hasRealContent(await readFile(target, "utf8"));
    control.readiness.documents[key] = ok;
    if (!ok) gaps.push(`${file} ainda parece template ou insuficiente`);
  }
  if (control.readiness.mode === "undecided") {
    gaps.push("memory.json não define mode creator/dark");
  }

  const ready = gaps.length === 0;
  if (options.approve) {
    if (!ready) {
      throw new Error(`Canal não pode ser aprovado:\n- ${gaps.join("\n- ")}`);
    }
    control.lifecycle = "ready";
    control.readiness.approved_by = options.actor ?? "felipe";
    control.readiness.approved_at = nowIso();
  } else if (!ready && control.lifecycle === "ready") {
    control.lifecycle = "draft";
    control.readiness.approved_by = "";
    control.readiness.approved_at = "";
  }
  control.updated_at = nowIso();
  await writeControlPlane(options.channelSlug, control, root);
  return { control, gaps };
}

function priorityScore(scores: IdeaScores): number {
  return Number(
    (
      scores.audience_relevance * 0.25 +
      scores.differentiation * 0.2 +
      scores.evidence * 0.2 +
      scores.feasibility * 0.15 +
      scores.business_value * 0.2
    ).toFixed(2),
  );
}

function nextId(prefix: string, used: string[]): string {
  const max = used.reduce((highest, id) => {
    const value = Number(id.match(/(\d+)$/)?.[1] ?? 0);
    return Math.max(highest, value);
  }, 0);
  return `${prefix}-${String(max + 1).padStart(3, "0")}`;
}

export async function addIdea(options: {
  channelSlug: string;
  title: string;
  objective?: string;
  pillar?: string;
  scores?: Partial<IdeaScores>;
  root?: string;
}): Promise<ControlPlane["portfolio"]["ideas"][number]> {
  const root = options.root ?? projectRoot;
  await ensureControlPlane({ channelSlug: options.channelSlug, root });
  const control = await readControlPlane(options.channelSlug, root);
  const scores: IdeaScores = {
    audience_relevance: options.scores?.audience_relevance ?? 5,
    differentiation: options.scores?.differentiation ?? 5,
    evidence: options.scores?.evidence ?? 5,
    feasibility: options.scores?.feasibility ?? 5,
    business_value: options.scores?.business_value ?? 5,
  };
  const now = nowIso();
  const idea = {
    id: nextId("IDEA", control.portfolio.ideas.map((entry) => entry.id)),
    title: options.title,
    objective: options.objective ?? "",
    pillar: options.pillar ?? "",
    status: "inbox" as const,
    scores,
    priority_score: priorityScore(scores),
    created_at: now,
    updated_at: now,
  };
  control.portfolio.ideas.push(idea);
  control.portfolio.ideas.sort((a, b) => b.priority_score - a.priority_score);
  control.updated_at = now;
  await writeControlPlane(options.channelSlug, control, root);
  return idea;
}

export async function listIdeas(channelSlug: string, root = projectRoot) {
  await ensureControlPlane({ channelSlug, root });
  return (await readControlPlane(channelSlug, root)).portfolio.ideas;
}

export async function addAsset(options: {
  channelSlug: string;
  file: string;
  type: AssetType;
  source: string;
  license: string;
  consentStatus?: AssetRegistry["assets"][number]["consent_status"];
  root?: string;
}): Promise<AssetRegistry["assets"][number]> {
  const root = options.root ?? projectRoot;
  await ensureControlPlane({ channelSlug: options.channelSlug, root });
  const absolute = workspacePath(root, options.file);
  if (!(await exists(absolute)) || !(await stat(absolute)).isFile()) {
    throw new Error(`Asset não encontrado: ${options.file}`);
  }
  const registryFile = path.join(root, "data", "channels", options.channelSlug, "assets", "registry.json");
  const registry = await readJson<AssetRegistry>(registryFile);
  const now = nowIso();
  const asset = {
    id: nextId("ASSET", registry.assets.map((entry) => entry.id)),
    path: relative(root, absolute),
    type: options.type,
    sha256: await hashFile(absolute),
    source: options.source,
    license: options.license,
    consent_status: options.consentStatus ?? "not_applicable",
    status: "available" as const,
    expires_at: "",
    created_at: now,
  };
  registry.assets.push(asset);
  registry.updated_at = now;
  await writeJson(registryFile, registry);
  return asset;
}

export async function listAssets(channelSlug: string, root = projectRoot): Promise<AssetRegistry["assets"]> {
  await ensureControlPlane({ channelSlug, root });
  return readJson<AssetRegistry>(
    path.join(root, "data", "channels", channelSlug, "assets", "registry.json"),
  ).then((registry) => registry.assets);
}

export async function snapshotArtifact(options: {
  channelSlug: string;
  video: string;
  file: string;
  actor?: string;
  note?: string;
  root?: string;
}): Promise<VideoOperations["artifacts"][number]> {
  const root = options.root ?? projectRoot;
  await ensureControlPlane({ channelSlug: options.channelSlug, root });
  const absolute = workspacePath(root, options.file);
  if (!(await exists(absolute)) || !(await stat(absolute)).isFile()) {
    throw new Error(`Artefato não encontrado: ${options.file}`);
  }
  const videoDir = await resolveVideoDir(options.channelSlug, options.video, root);
  const operations = await readVideoOperations(videoDir);
  const file = relative(root, absolute);
  const revision =
    Math.max(0, ...operations.artifacts.filter((entry) => entry.file === file).map((entry) => entry.revision)) + 1;
  for (const artifact of operations.artifacts) {
    if (artifact.file === file && artifact.status === "snapshot") {
      artifact.status = "superseded";
    }
  }
  const now = nowIso();
  const artifact = {
    file,
    revision,
    sha256: await hashFile(absolute),
    status: "snapshot" as const,
    actor: options.actor ?? "operator",
    note: options.note ?? "",
    created_at: now,
    approved_by: "",
    approved_at: "",
  };
  operations.artifacts.push(artifact);
  operations.updated_at = now;
  await writeVideoOperations(videoDir, operations);
  return artifact;
}

export async function approveArtifact(options: {
  channelSlug: string;
  video: string;
  file: string;
  revision?: number;
  actor?: string;
  root?: string;
}): Promise<VideoOperations["artifacts"][number]> {
  const root = options.root ?? projectRoot;
  const videoDir = await resolveVideoDir(options.channelSlug, options.video, root);
  const operations = await readVideoOperations(videoDir);
  const wanted = workspacePath(root, options.file);
  const file = relative(root, wanted);
  const artifact = [...operations.artifacts]
    .reverse()
    .find((entry) => entry.file === file && (options.revision ? entry.revision === options.revision : entry.status === "snapshot"));
  if (!artifact) {
    throw new Error(`Snapshot não encontrado para aprovação: ${file}`);
  }
  const now = nowIso();
  artifact.status = "approved";
  artifact.approved_by = options.actor ?? "felipe";
  artifact.approved_at = now;
  operations.updated_at = now;
  await writeVideoOperations(videoDir, operations);
  return artifact;
}

export async function advanceProduction(options: {
  channelSlug: string;
  video: string;
  actor?: string;
  note?: string;
  root?: string;
}): Promise<VideoOperations> {
  const root = options.root ?? projectRoot;
  const videoDir = await resolveVideoDir(options.channelSlug, options.video, root);
  const workflow = await readWorkflowState(videoDir);
  if (!["production_ready", "distribution_ready", "published", "postmortem_done"].includes(workflow.status)) {
    throw new Error(
      `Produção operacional bloqueada: workflow editorial está em ${workflow.status}; precisa chegar a production_ready.`,
    );
  }
  const operations = await readVideoOperations(videoDir);
  const currentIndex = productionStatuses.indexOf(operations.production.status);
  if (currentIndex === productionStatuses.length - 1) {
    throw new Error("Produção operacional já está em master_approved.");
  }
  const previous = operations.production.status;
  const next = productionStatuses[currentIndex + 1];
  const now = nowIso();
  operations.production.status = next;
  operations.production.history.push({
    from: previous,
    to: next,
    actor: options.actor ?? "operator",
    note: options.note ?? "",
    at: now,
  });
  operations.updated_at = now;
  await writeVideoOperations(videoDir, operations);
  return operations;
}

export async function getProductionStatus(
  channelSlug: string,
  video: string,
  root = projectRoot,
): Promise<VideoOperations> {
  const videoDir = await resolveVideoDir(channelSlug, video, root);
  return readVideoOperations(videoDir);
}

export async function recordMetrics(options: {
  channelSlug: string;
  video: string;
  window: string;
  views: number;
  ctr: number;
  averagePercentageViewed: number;
  leads?: number;
  revenue?: number;
  root?: string;
}): Promise<VideoOperations["metrics"][number]> {
  const root = options.root ?? projectRoot;
  const videoDir = await resolveVideoDir(options.channelSlug, options.video, root);
  const operations = await readVideoOperations(videoDir);
  const metric = {
    window: options.window,
    recorded_at: nowIso(),
    views: options.views,
    ctr: options.ctr,
    average_percentage_viewed: options.averagePercentageViewed,
    leads: options.leads ?? 0,
    revenue: options.revenue ?? 0,
  };
  operations.metrics.push(metric);
  operations.updated_at = metric.recorded_at;
  await writeVideoOperations(videoDir, operations);
  return metric;
}

export async function recordCosts(options: {
  channelSlug: string;
  video: string;
  estimatedCost?: number;
  actualCost?: number;
  estimatedHours?: number;
  actualHours?: number;
  root?: string;
}): Promise<VideoOperations["economics"]> {
  const root = options.root ?? projectRoot;
  const videoDir = await resolveVideoDir(options.channelSlug, options.video, root);
  const operations = await readVideoOperations(videoDir);
  if (options.estimatedCost !== undefined) operations.economics.estimated_cost = options.estimatedCost;
  if (options.actualCost !== undefined) operations.economics.actual_cost = options.actualCost;
  if (options.estimatedHours !== undefined) operations.economics.estimated_hours = options.estimatedHours;
  if (options.actualHours !== undefined) operations.economics.actual_hours = options.actualHours;
  operations.updated_at = nowIso();
  await writeVideoOperations(videoDir, operations);
  return operations.economics;
}

export async function registerKnowledge(options: {
  file: string;
  kind: KnowledgeKind;
  market?: string;
  language?: string;
  sourceUrl?: string;
  status?: KnowledgeCatalog["entries"][number]["status"];
  derivedFrom?: string[];
  root?: string;
}): Promise<KnowledgeCatalog["entries"][number]> {
  const root = options.root ?? projectRoot;
  await ensureControlPlane({ root });
  const absolute = workspacePath(root, options.file);
  if (!(await exists(absolute)) || !(await stat(absolute)).isFile()) {
    throw new Error(`Arquivo de conhecimento não encontrado: ${options.file}`);
  }
  const catalogFile = path.join(root, "knowledge", "catalog.json");
  const catalog = await readJson<KnowledgeCatalog>(catalogFile);
  const file = relative(root, absolute);
  const existing = catalog.entries.find((entry) => entry.path === file);
  const now = nowIso();
  const entry = existing ?? {
    id: nextId("KNOW", catalog.entries.map((item) => item.id)),
    path: file,
    sha256: "",
    kind: options.kind,
    market: options.market ?? "global",
    language: options.language ?? "pt",
    source_url: options.sourceUrl ?? "",
    status: options.status ?? "raw",
    fresh_until: "",
    derived_from: options.derivedFrom ?? [],
    created_at: now,
  };
  entry.sha256 = await hashFile(absolute);
  entry.kind = options.kind;
  entry.market = options.market ?? entry.market;
  entry.language = options.language ?? entry.language;
  entry.source_url = options.sourceUrl ?? entry.source_url;
  entry.status = options.status ?? entry.status;
  entry.derived_from = options.derivedFrom ?? entry.derived_from;
  if (!existing) catalog.entries.push(entry);
  catalog.updated_at = now;
  await writeJson(catalogFile, catalog);
  return entry;
}

export async function listKnowledge(root = projectRoot): Promise<KnowledgeCatalog["entries"]> {
  await ensureControlPlane({ root });
  return readJson<KnowledgeCatalog>(path.join(root, "knowledge", "catalog.json")).then(
    (catalog) => catalog.entries,
  );
}

export async function createBackupManifest(root = projectRoot): Promise<{
  id: string;
  files: Array<{ path: string; sha256: string }>;
}> {
  const manifestDir = path.join(root, ".mediaos", "backups");
  await ensureDir(manifestDir);
  const id = nowIso().replace(/[:.]/g, "-");
  const files: Array<{ path: string; sha256: string }> = [];
  for (const rel of [
    "coordination/team-state.json",
    "knowledge/catalog.json",
    "tools/registry/tool-health.json",
  ]) {
    const absolute = path.join(root, rel);
    if (await exists(absolute)) files.push({ path: rel, sha256: await hashFile(absolute) });
  }
  for (const channel of await listChannelSlugs(root)) {
    for (const rel of [
      `data/channels/${channel}/memory.json`,
      `data/channels/${channel}/control-plane.json`,
      `data/channels/${channel}/assets/registry.json`,
    ]) {
      const absolute = path.join(root, rel);
      if (await exists(absolute)) files.push({ path: rel, sha256: await hashFile(absolute) });
    }
  }
  const manifest = { id, files };
  await writeJson(path.join(manifestDir, `${id}.manifest.json`), manifest);
  return manifest;
}

export async function pmStatus(options: {
  channelSlug?: string;
  root?: string;
} = {}): Promise<PmStatus[]> {
  const root = options.root ?? projectRoot;
  await ensureControlPlane({ channelSlug: options.channelSlug, root });
  const slugs = options.channelSlug ? [options.channelSlug] : await listChannelSlugs(root);
  const statuses: PmStatus[] = [];
  for (const channel of slugs) {
    const readiness = await evaluateChannelReadiness({ channelSlug: channel, root });
    const channelDir = path.join(root, "data", "channels", channel);
    const videosDir = path.join(channelDir, "videos");
    const videos: PmStatus["videos"] = [];
    if (await exists(videosDir)) {
      for (const video of await readdir(videosDir, { withFileTypes: true })) {
        if (!video.isDirectory()) continue;
        const videoDir = path.join(videosDir, video.name);
        if (!(await exists(path.join(videoDir, "workflow-state.json")))) continue;
        const workflow = await readWorkflowState(videoDir);
        const operations = await readVideoOperations(videoDir);
        videos.push({
          folder: video.name,
          workflow_status: workflow.status,
          production_status: operations.production.status,
        });
      }
    }
    const wip = videos.filter((video) => video.workflow_status !== "postmortem_done").length;
    const control = await readControlPlane(channel, root);
    const alerts = [
      ...(readiness.gaps.length > 0 ? [`Canal ainda não está pronto: ${readiness.gaps.length} lacuna(s).`] : []),
      ...(wip > control.capacity.max_work_in_progress
        ? [`WIP acima do limite: ${wip}/${control.capacity.max_work_in_progress}.`]
        : []),
    ];
    statuses.push({
      channel,
      videos,
      readiness_gaps: readiness.gaps,
      alerts,
    });
  }
  return statuses;
}
