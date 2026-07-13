import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  claimHandoff,
  completeHandoff,
  getHandoff,
  listArtifactLocks,
  listInbox,
  requestHandoff,
  updateHandoff,
} from "../../engine/team-coordination.js";
import type { TeamState } from "../../engine/team-types.js";

async function fixture(): Promise<string> {
  return mkdtemp(path.join(os.tmpdir(), "mediaos-team-"));
}

function request(root: string, output = "core/example.ts") {
  return requestHandoff(
    {
      from: "claude",
      to: "codex",
      type: "technical",
      title: "Implementar contrato local",
      objective: "Implementar a mudança técnica descrita no handoff.",
      inputFiles: ["docs/brief.md"],
      outputFiles: [output],
      decisions: ["Persistir resultado em arquivo."],
      uncertainties: [],
      acceptanceCriteria: ["Build e testes precisam passar."],
      nextResponsible: "claude",
    },
    root,
  );
}

test("cria, assume e conclui handoff com histórico e locks", async () => {
  const root = await fixture();
  try {
    const created = await request(root);
    assert.equal(created.status, "requested");
    assert.equal((await listInbox("codex", root)).length, 1);

    await assert.rejects(
      claimHandoff(created.id, "mimo", root),
      /Somente codex/,
    );

    const claimed = await claimHandoff(created.id, "codex", root);
    assert.equal(claimed.status, "claimed");
    assert.equal((await listArtifactLocks(root)).length, 1);

    const started = await updateHandoff(
      created.id,
      "in_progress",
      "codex",
      "Implementação iniciada.",
      root,
    );
    assert.equal(started.status, "in_progress");

    const completed = await completeHandoff(
      created.id,
      "codex",
      "Implementação validada e documentada.",
      root,
    );
    assert.equal(completed.status, "completed");
    assert.equal((await listInbox("codex", root)).length, 0);
    assert.equal((await listArtifactLocks(root)).length, 0);
    assert.equal((await getHandoff(created.id, root)).result, completed.result);

    const state = JSON.parse(
      await readFile(path.join(root, "team-state.json"), "utf8"),
    ) as TeamState;
    assert.equal(state.event_count, 4);
    assert.equal(state.history.at(-1)?.action, "completed");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("impede duas IAs de assumir o mesmo artefato", async () => {
  const root = await fixture();
  try {
    const first = await request(root, "README.md");
    const second = await requestHandoff(
      {
        from: "mimo",
        to: "codex",
        type: "technical",
        title: "Atualizar o mesmo arquivo",
        objective: "Executar uma segunda alteração no mesmo artefato.",
        outputFiles: ["README.md"],
        acceptanceCriteria: ["Mudança revisada."],
      },
      root,
    );

    await claimHandoff(first.id, "codex", root);
    await assert.rejects(
      claimHandoff(second.id, "codex", root),
      new RegExp(first.id),
    );

    await updateHandoff(
      first.id,
      "cancelled",
      "codex",
      "Demanda substituída.",
      root,
    );
    const claimed = await claimHandoff(second.id, "codex", root);
    assert.equal(claimed.status, "claimed");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("rejeita auto-handoff e caminhos fora da raiz", async () => {
  const root = await fixture();
  try {
    await assert.rejects(
      requestHandoff(
        {
          from: "claude",
          to: "claude",
          type: "editorial",
          title: "Auto handoff",
          objective: "Esta solicitação não deve ser aceita pelo sistema.",
          outputFiles: ["docs/result.md"],
          acceptanceCriteria: ["Resultado salvo."],
        },
        root,
      ),
      /diferentes/,
    );

    await assert.rejects(
      request(root, "../outside.ts"),
      /Caminho de artefato/,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
