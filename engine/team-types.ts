export const teamAgents = ["claude", "codex", "mimo", "felipe"] as const;
export type TeamAgent = (typeof teamAgents)[number];

export const handoffTypes = [
  "editorial",
  "technical",
  "triage",
  "decision",
  "review",
] as const;
export type HandoffType = (typeof handoffTypes)[number];

export const handoffStatuses = [
  "requested",
  "claimed",
  "in_progress",
  "review",
  "completed",
  "blocked",
  "cancelled",
] as const;
export type HandoffStatus = (typeof handoffStatuses)[number];

export const handoffActions = [
  "requested",
  "claimed",
  "started",
  "submitted_for_review",
  "completed",
  "blocked",
  "cancelled",
] as const;
export type HandoffAction = (typeof handoffActions)[number];

export type HandoffHistoryEntry = {
  action: HandoffAction;
  from_status: HandoffStatus | null;
  to_status: HandoffStatus;
  at: string;
  actor: TeamAgent;
  note: string;
};

export type TeamHandoff = {
  schema_version: 1;
  id: string;
  type: HandoffType;
  title: string;
  objective: string;
  from: TeamAgent;
  to: TeamAgent;
  status: HandoffStatus;
  created_at: string;
  updated_at: string;
  claimed_at: string | null;
  completed_at: string | null;
  claimed_by: TeamAgent | null;
  input_files: string[];
  output_files: string[];
  decisions: string[];
  uncertainties: string[];
  acceptance_criteria: string[];
  next_responsible: TeamAgent | null;
  result: string;
  history: HandoffHistoryEntry[];
};

export type TeamState = {
  schema_version: 1;
  agents: TeamAgent[];
  updated_at: string;
  event_count: number;
  history: Array<
    HandoffHistoryEntry & {
      handoff_id: string;
    }
  >;
};

export type ArtifactLock = {
  schema_version: 1;
  artifact: string;
  handoff_id: string;
  owner: TeamAgent;
  created_at: string;
};
