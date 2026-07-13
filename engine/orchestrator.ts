import { runWorkflow, type WorkflowStep } from "./workflow-runner.js";

export class Orchestrator {
  async execute(steps: WorkflowStep[]): Promise<void> {
    await runWorkflow(steps);
  }
}
