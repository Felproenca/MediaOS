import { readFile } from "node:fs/promises";
import path from "node:path";
import { exists, readJson } from "../apps/cli/src/utils/fs.js";
import type { GateResult, WorkflowStatus } from "./workflow-types.js";

type Packaging = {
  approval_status?: string;
};

type VideoDirection = {
  approval_status?: string;
};

async function readRequiredText(
  videoDir: string,
  file: string,
  reasons: string[],
): Promise<string | null> {
  const target = path.join(videoDir, file);
  if (!(await exists(target))) {
    reasons.push(`${file} não existe.`);
    return null;
  }
  const content = await readFile(target, "utf8");
  if (content.trim().length < 100) {
    reasons.push(`${file} não contém conteúdo operacional suficiente.`);
    return null;
  }
  return content;
}

function requireFragment(
  content: string | null,
  fragment: string,
  reason: string,
  reasons: string[],
): void {
  if (content !== null && !content.includes(fragment)) {
    reasons.push(reason);
  }
}

async function checkMarkdownApproval(
  videoDir: string,
  file: string,
  fragment: string,
  expected: string,
): Promise<GateResult> {
  const reasons: string[] = [];
  const content = await readRequiredText(videoDir, file, reasons);
  requireFragment(
    content,
    fragment,
    `${file} precisa registrar ${expected}.`,
    reasons,
  );
  return { passed: reasons.length === 0, reasons };
}

async function checkPackaging(videoDir: string): Promise<GateResult> {
  const reasons: string[] = [];
  const file = "04-packaging.json";
  const target = path.join(videoDir, file);
  if (!(await exists(target))) {
    reasons.push(`${file} não existe.`);
  } else {
    const packaging = await readJson<Packaging>(target);
    if (packaging.approval_status !== "approved") {
      reasons.push(
        `${file} precisa ter approval_status igual a "approved".`,
      );
    }
  }
  return { passed: reasons.length === 0, reasons };
}

async function checkAuditPackage(videoDir: string): Promise<GateResult> {
  const reasons: string[] = [];
  const audit = await readRequiredText(videoDir, "06-fact-audit.md", reasons);
  requireFragment(
    audit,
    "- **Decision:** `approved`",
    "06-fact-audit.md precisa registrar Decision: approved.",
    reasons,
  );
  requireFragment(
    audit,
    "- **Production gate:** `open`",
    "06-fact-audit.md precisa registrar Production gate: open.",
    reasons,
  );

  const directionPath = path.join(videoDir, "07-video-direction.json");
  if (!(await exists(directionPath))) {
    reasons.push("07-video-direction.json não existe.");
  } else {
    const direction = await readJson<VideoDirection>(directionPath);
    if (direction.approval_status !== "approved") {
      reasons.push(
        '07-video-direction.json precisa ter approval_status igual a "approved".',
      );
    }
  }

  const plan = await readRequiredText(
    videoDir,
    "08-production-plan.md",
    reasons,
  );
  requireFragment(
    plan,
    "- **Status:** `approved`",
    "08-production-plan.md precisa registrar Status: approved.",
    reasons,
  );
  return { passed: reasons.length === 0, reasons };
}

async function checkPostmortem(videoDir: string): Promise<GateResult> {
  const reasons: string[] = [];
  const content = await readRequiredText(
    videoDir,
    "10-postmortem-template.md",
    reasons,
  );
  requireFragment(
    content,
    "- **Performance review:** `approved`",
    "10-postmortem-template.md precisa aprovar Performance review.",
    reasons,
  );
  requireFragment(
    content,
    "- **Growth review:** `approved`",
    "10-postmortem-template.md precisa aprovar Growth review.",
    reasons,
  );
  requireFragment(
    content,
    "- **Memory updated:** `yes`",
    "10-postmortem-template.md precisa registrar Memory updated: yes.",
    reasons,
  );
  return { passed: reasons.length === 0, reasons };
}

export async function evaluateWorkflowGate(
  videoDir: string,
  status: WorkflowStatus,
): Promise<GateResult> {
  switch (status) {
    case "research_pending":
      return checkMarkdownApproval(
        videoDir,
        "01-research-brief.md",
        "- **Status:** `approved`",
        "Status: approved",
      );
    case "pattern_pending":
      return checkMarkdownApproval(
        videoDir,
        "02-pattern-analysis.md",
        "- **Status:** `approved`",
        "Status: approved",
      );
    case "concept_pending":
      return checkMarkdownApproval(
        videoDir,
        "03-original-concept.md",
        "- **Status:** `approved`",
        "Status: approved",
      );
    case "packaging_pending":
    case "packaging_approved":
      return checkPackaging(videoDir);
    case "script_pending":
      return checkMarkdownApproval(
        videoDir,
        "05-script.md",
        "- **Status:** `ready_for_audit`",
        "Status: ready_for_audit",
      );
    case "audit_pending":
      return checkAuditPackage(videoDir);
    case "production_ready":
      return checkMarkdownApproval(
        videoDir,
        "09-distribution-pack.md",
        "- **Status:** `approved`",
        "Status: approved",
      );
    case "distribution_ready":
      return { passed: true, reasons: [] };
    case "published":
      return checkPostmortem(videoDir);
    case "postmortem_done":
      return { passed: true, reasons: [] };
  }
}
