export const workflowStatuses = [
  "research_pending",
  "pattern_pending",
  "concept_pending",
  "packaging_pending",
  "packaging_approved",
  "script_pending",
  "audit_pending",
  "production_ready",
  "distribution_ready",
  "published",
  "postmortem_done",
] as const;

export type WorkflowStatus = (typeof workflowStatuses)[number];
export type WorkflowAction =
  | "initialized"
  | "advanced"
  | "reopened"
  | "task_generated";

export type WorkflowHistoryEntry = {
  from: WorkflowStatus | null;
  to: WorkflowStatus;
  action: WorkflowAction;
  at: string;
  actor: string;
  note: string;
  event?: "task_generated";
  stage?: string;
  task_file?: string;
  created_at?: string;
};

export type WorkflowState = {
  schema_version: 1;
  video_id: string;
  channel_slug: string;
  video_slug: string;
  status: WorkflowStatus;
  created_at: string;
  updated_at: string;
  blocked_reasons: string[];
  history: WorkflowHistoryEntry[];
};

export type GateResult = {
  passed: boolean;
  reasons: string[];
};
