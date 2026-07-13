import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  addAsset,
  addIdea,
  advanceProduction,
  approveArtifact,
  createBackupManifest,
  ensureControlPlane,
  evaluateChannelReadiness,
  listKnowledge,
  pmStatus,
  recordCosts,
  recordMetrics,
  registerKnowledge,
  snapshotArtifact,
} from "../../engine/control-plane.js";
import type { WorkflowState } from "../../engine/workflow-types.js";

async function fixture(mode: "creator" | "dark" = "creator"): Promise<{
  root: string;
  videoDir: string;
}> {
  const root = await mkdtemp(path.join(os.tmpdir(), "mediaos-control-"));
  const channelDir = path.join(root, "data", "channels", mode);
  const videoDir = path.join(channelDir, "videos", "001-operational-test");
  await mkdir(videoDir, { recursive: true });
  await mkdir(path.join(channelDir, "assets"), { recursive: true });
  const now = new Date().toISOString();
  await writeFile(
    path.join(channelDir, "memory.json"),
    `${JSON.stringify(
      {
        channel_slug: mode,
        mode,
        created_at: now,
        updated_at: now,
        winning_patterns: [],
        losing_patterns: [],
        title_patterns: [],
        thumbnail_patterns: [],
        hook_patterns: [],
        retention_notes: [],
        audience_comments: [],
        experiments: [],
        strategic_decisions: [],
        production_notes: [],
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
  const realContent =
    "Este canal tem uma tese editorial clara, público definido, limites explícitos, voz própria, exemplos de conteúdo aceitos e recusados, critérios de qualidade, diferenciação, modelo de monetização e perguntas abertas resolvidas para operação real. ".repeat(3);
  for (const file of [
    "channel-dna.md",
    "audience.md",
    "content-pillars.md",
    "voice.md",
    "visual-style.md",
  ]) {
    await writeFile(path.join(channelDir, file), `# ${file}\n\n${realContent}`, "utf8");
  }
  const state: WorkflowState = {
    schema_version: 1,
    video_id: `${mode}-001`,
    channel_slug: mode,
    video_slug: "operational-test",
    status: "research_pending",
    created_at: now,
    updated_at: now,
    blocked_reasons: [],
    history: [
      {
        from: null,
        to: "research_pending",
        action: "initialized",
        at: now,
        actor: "test",
        note: "",
      },
    ],
  };
  await writeFile(
    path.join(videoDir, "workflow-state.json"),
    `${JSON.stringify(state, null, 2)}\n`,
    "utf8",
  );
  return { root, videoDir };
}

test("inicializa Control Plane e aprova readiness de canal preenchido", async () => {
  const { root } = await fixture("creator");
  try {
    const created = await ensureControlPlane({ root });
    assert.equal(created.channels, 1);
    assert.equal(created.videos, 1);

    const readiness = await evaluateChannelReadiness({
      channelSlug: "creator",
      approve: true,
      actor: "felipe",
      root,
    });
    assert.equal(readiness.gaps.length, 0);
    assert.equal(readiness.control.lifecycle, "ready");
    assert.equal(readiness.control.readiness.mode, "creator");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("bloqueia produção operacional antes de production_ready", async () => {
  const { root } = await fixture("dark");
  try {
    await ensureControlPlane({ root });
    await assert.rejects(
      advanceProduction({ channelSlug: "dark", video: "001", root }),
      /production_ready/,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("registra ideia, asset, snapshot, custos, métricas, conhecimento e backup", async () => {
  const { root, videoDir } = await fixture("creator");
  try {
    await ensureControlPlane({ root });
    const idea = await addIdea({
      channelSlug: "creator",
      title: "Como operar marketing com IA sem virar conteúdo genérico",
      objective: "Criar tese original",
      pillar: "operações",
      scores: {
        audience_relevance: 9,
        differentiation: 8,
        evidence: 7,
        feasibility: 8,
        business_value: 9,
      },
      root,
    });
    assert.equal(idea.id, "IDEA-001");
    assert.ok(idea.priority_score > 8);

    const assetFile = path.join(root, "data", "channels", "creator", "assets", "brand.txt");
    await writeFile(assetFile, "brand asset", "utf8");
    const asset = await addAsset({
      channelSlug: "creator",
      file: path.relative(root, assetFile),
      type: "document",
      source: "manual",
      license: "owned",
      root,
    });
    assert.equal(asset.id, "ASSET-001");
    assert.equal(asset.sha256.length, 64);

    const masterFile = path.join(root, "data", "channels", "creator", "assets", "master.txt");
    await writeFile(masterFile, "master v1", "utf8");
    const snapshot = await snapshotArtifact({
      channelSlug: "creator",
      video: "001",
      file: path.relative(root, masterFile),
      actor: "felipe",
      root,
    });
    assert.equal(snapshot.revision, 1);
    const approved = await approveArtifact({
      channelSlug: "creator",
      video: "001",
      file: path.relative(root, masterFile),
      actor: "felipe",
      root,
    });
    assert.equal(approved.status, "approved");

    const economics = await recordCosts({
      channelSlug: "creator",
      video: "001",
      estimatedCost: 100,
      actualCost: 80,
      estimatedHours: 4,
      actualHours: 3,
      root,
    });
    assert.equal(economics.actual_cost, 80);

    const metric = await recordMetrics({
      channelSlug: "creator",
      video: "001",
      window: "7d",
      views: 1000,
      ctr: 5.5,
      averagePercentageViewed: 42,
      root,
    });
    assert.equal(metric.views, 1000);

    const knowledgeFile = path.join(root, "research.md");
    await writeFile(knowledgeFile, "pesquisa rastreável", "utf8");
    const knowledge = await registerKnowledge({
      file: "research.md",
      kind: "research",
      market: "global",
      language: "multi",
      root,
    });
    assert.equal(knowledge.id, "KNOW-001");
    assert.equal((await listKnowledge(root)).length, 1);

    const manifest = await createBackupManifest(root);
    assert.ok(manifest.files.some((entry) => entry.path.endsWith("control-plane.json")));
    assert.ok((await readFile(path.join(videoDir, "video-operations.json"), "utf8")).includes("approved"));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("PM status reporta lacunas e WIP sem editar workflow", async () => {
  const { root } = await fixture("dark");
  try {
    await writeFile(
      path.join(root, "data", "channels", "dark", "voice.md"),
      "# Voice\n\n[PREENCHER: voz do canal]",
      "utf8",
    );
    const status = await pmStatus({ channelSlug: "dark", root });
    assert.equal(status.length, 1);
    assert.equal(status[0].videos.length, 1);
    assert.ok(status[0].readiness_gaps.some((gap) => gap.includes("voice.md")));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
