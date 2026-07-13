import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  advanceWorkflow,
  readWorkflowState,
  recordTaskGenerated,
  reopenWorkflow,
} from "../../engine/workflow-runner.js";
import type {
  WorkflowState,
  WorkflowStatus,
} from "../../engine/workflow-types.js";

async function fixture(status: WorkflowStatus): Promise<string> {
  const directory = await mkdtemp(path.join(os.tmpdir(), "mediaos-workflow-"));
  const now = new Date().toISOString();
  const state: WorkflowState = {
    schema_version: 1,
    video_id: "test-001",
    channel_slug: "test",
    video_slug: "workflow",
    status,
    created_at: now,
    updated_at: now,
    blocked_reasons: [],
    history: [
      {
        from: null,
        to: status,
        action: "initialized",
        at: now,
        actor: "test",
        note: "",
      },
    ],
  };
  await writeFile(
    path.join(directory, "workflow-state.json"),
    `${JSON.stringify(state, null, 2)}\n`,
    "utf8",
  );
  return directory;
}

test("bloqueia avanço sem aprovação do artefato", async () => {
  const directory = await fixture("research_pending");
  try {
    await writeFile(
      path.join(directory, "01-research-brief.md"),
      `${"# conteúdo\n".repeat(20)}- **Status:** \`pending\`\n`,
      "utf8",
    );
    await assert.rejects(
      advanceWorkflow(directory, { actor: "test" }),
      /Status: approved/,
    );
    const state = await readWorkflowState(directory);
    assert.equal(state.status, "research_pending");
    assert.equal(state.history.length, 1);
    assert.equal(state.blocked_reasons.length, 1);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("avança exatamente um estado quando o gate passa", async () => {
  const directory = await fixture("research_pending");
  try {
    await writeFile(
      path.join(directory, "01-research-brief.md"),
      `${"# conteúdo aprovado\n".repeat(20)}- **Status:** \`approved\`\n`,
      "utf8",
    );
    const state = await advanceWorkflow(directory, {
      actor: "test",
      note: "research aprovado",
    });
    assert.equal(state.status, "pattern_pending");
    assert.equal(state.history.at(-1)?.action, "advanced");
    assert.equal(state.history.at(-1)?.from, "research_pending");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("publicação exige confirmação humana explícita", async () => {
  const directory = await fixture("distribution_ready");
  try {
    await assert.rejects(
      advanceWorkflow(directory, { actor: "test" }),
      /confirmação humana/,
    );
    const state = await advanceWorkflow(directory, {
      actor: "felipe",
      confirmPublished: true,
    });
    assert.equal(state.status, "published");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("reabertura só retorna e exige motivo registrado", async () => {
  const directory = await fixture("audit_pending");
  try {
    const state = await reopenWorkflow(directory, "script_pending", {
      actor: "test",
      reason: "corrigir claim",
    });
    assert.equal(state.status, "script_pending");
    assert.equal(state.history.at(-1)?.action, "reopened");
    assert.equal(state.history.at(-1)?.note, "corrigir claim");
    await assert.rejects(
      reopenWorkflow(directory, "production_ready", {
        actor: "test",
        reason: "salto inválido",
      }),
      /estado anterior/,
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("registra task gerada sem avançar o workflow", async () => {
  const directory = await fixture("research_pending");
  try {
    const state = await recordTaskGenerated(directory, {
      stage: "research",
      taskFile: "data/channels/test/videos/001-workflow/_tasks/research.task.md",
      actor: "mediaos-project-manager",
    });
    assert.equal(state.status, "research_pending");
    assert.equal(state.history.at(-1)?.action, "task_generated");
    assert.equal(state.history.at(-1)?.event, "task_generated");
    assert.equal(state.history.at(-1)?.stage, "research");
    assert.equal(state.history.at(-1)?.to, "research_pending");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
