import {
  workflowStatuses,
  type WorkflowStatus,
} from "./workflow-types.js";

export type WorkflowStageDefinition = {
  status: WorkflowStatus;
  label: string;
  owner: string;
  workflow: string;
  primaryArtifact: string;
  next: WorkflowStatus | null;
};

const definitions: WorkflowStageDefinition[] = [
  {
    status: "research_pending",
    label: "Pesquisa",
    owner: "Global Reference Scout",
    workflow: "research-to-pattern.workflow.md",
    primaryArtifact: "01-research-brief.md",
    next: "pattern_pending",
  },
  {
    status: "pattern_pending",
    label: "Pattern Intelligence",
    owner: "Pattern Intelligence Agent",
    workflow: "research-to-pattern.workflow.md",
    primaryArtifact: "02-pattern-analysis.md",
    next: "concept_pending",
  },
  {
    status: "concept_pending",
    label: "Conceito original",
    owner: "Concept Lab Agent",
    workflow: "pattern-to-concept.workflow.md",
    primaryArtifact: "03-original-concept.md",
    next: "packaging_pending",
  },
  {
    status: "packaging_pending",
    label: "Packaging aguardando aprovação",
    owner: "Packaging Agent",
    workflow: "concept-to-packaging.workflow.md",
    primaryArtifact: "04-packaging.json",
    next: "packaging_approved",
  },
  {
    status: "packaging_approved",
    label: "Packaging aprovado; roteiro desbloqueado",
    owner: "Script Strategist",
    workflow: "packaging-to-script.workflow.md",
    primaryArtifact: "04-packaging.json",
    next: "script_pending",
  },
  {
    status: "script_pending",
    label: "Roteiro",
    owner: "Script Strategist",
    workflow: "packaging-to-script.workflow.md",
    primaryArtifact: "05-script.md",
    next: "audit_pending",
  },
  {
    status: "audit_pending",
    label: "Auditoria e pacote de produção",
    owner: "Fact Auditor + Creative Director",
    workflow: "script-to-production.workflow.md",
    primaryArtifact: "06-fact-audit.md",
    next: "production_ready",
  },
  {
    status: "production_ready",
    label: "Produção manual; preparar distribuição",
    owner: "Creative Director + Distribution Agent",
    workflow: "distribution.workflow.md",
    primaryArtifact: "09-distribution-pack.md",
    next: "distribution_ready",
  },
  {
    status: "distribution_ready",
    label: "Distribuição pronta; aguardar publicação humana",
    owner: "Distribution Agent + Felipe",
    workflow: "distribution.workflow.md",
    primaryArtifact: "09-distribution-pack.md",
    next: "published",
  },
  {
    status: "published",
    label: "Publicado; aguardar performance e postmortem",
    owner: "Performance Auditor + Growth Manager",
    workflow: "performance-review.workflow.md",
    primaryArtifact: "10-postmortem-template.md",
    next: "postmortem_done",
  },
  {
    status: "postmortem_done",
    label: "Ciclo encerrado",
    owner: "Growth Manager",
    workflow: "postmortem.workflow.md",
    primaryArtifact: "10-postmortem-template.md",
    next: null,
  },
];

export const workflowDefinitions = new Map(
  definitions.map((definition) => [definition.status, definition]),
);

export function getWorkflowDefinition(
  status: WorkflowStatus,
): WorkflowStageDefinition {
  const definition = workflowDefinitions.get(status);
  if (!definition) {
    throw new Error(`Estado de workflow desconhecido: ${status}`);
  }
  return definition;
}

export function workflowStatusIndex(status: WorkflowStatus): number {
  return workflowStatuses.indexOf(status);
}

export function isWorkflowStatus(value: string): value is WorkflowStatus {
  return (workflowStatuses as readonly string[]).includes(value);
}
