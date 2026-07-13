#!/usr/bin/env node
import { initChannel } from "./commands/init-channel.js";
import { newVideo } from "./commands/new-video.js";
import { showStatus } from "./commands/status.js";
import { validateProject } from "./commands/validate.js";
import { showWorkflowStatus } from "./commands/workflow-status.js";
import { workflowAdvance } from "./commands/workflow-advance.js";
import { workflowReopen } from "./commands/workflow-reopen.js";
import {
  teamClaim,
  teamComplete,
  teamInbox,
  teamRequest,
  teamStatus,
  teamUpdate,
} from "./commands/team.js";
import {
  mediaProbe,
  mediaStatus,
  mediaTranscribe,
} from "./commands/media.js";
import { toolCheck, toolsCheck, toolsList } from "./commands/tools.js";
import {
  repoAdd,
  repoEvaluate,
  repoIntake,
  repoIntakeFile,
  repoList,
  repoPrioritize,
  repoStatus,
  repoTag,
} from "./commands/external-repos.js";
import {
  approvePackaging,
  completeStage,
  nextTask,
  taskList,
  taskOpen,
} from "./commands/execution-tasks.js";
import {
  artifactApprove,
  artifactSnapshot,
  assetAdd,
  assetList,
  backupCreate,
  channelReadiness,
  controlDoctor,
  controlInit,
  costRecord,
  ideaAdd,
  knowledgeList,
  knowledgeRegister,
  metricsRecord,
  pmStatusCommand,
  portfolioList,
  productionAdvance,
  productionStatus,
} from "./commands/control-plane.js";
import {
  taskStages,
  type TaskStage,
} from "../../../engine/execution-tasks.js";

function optionValue(args: string[], name: string): string | undefined {
  const prefix = `--${name}=`;
  return args.find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
}

function help(): void {
  console.log(`MediaOS CLI

Uso:
  npm run init-channel -- <slug>
  npm run new-video -- <channelSlug> "<título>"
  npm run status
  npm run validate
  npm run workflow-status -- [channelSlug] [video]
  npm run workflow-advance -- <channelSlug> <video> [--actor=nome] [--note=texto]
  npm run workflow-advance -- <channelSlug> <video> --confirm-published
  npm run workflow-reopen -- <channelSlug> <video> <estado> --reason=motivo
  npm run next-task -- <channelSlug> <video> [--actor=nome]
  npm run task-list -- <channelSlug> <video>
  npm run task-open -- <channelSlug> <video> <stage>
  npm run complete-stage -- <channelSlug> <video> <stage> [--actor=nome]
  npm run approve-packaging -- <channelSlug> <video> [--actor=felipe]
  npm run team-request -- --from=claude --to=codex --title=... --objective=... --output=... --acceptance=...
  npm run team-inbox -- <agente>
  npm run team-claim -- <handoffId> --actor=<agente>
  npm run team-update -- <handoffId> <status> --actor=<agente> --note=...
  npm run team-complete -- <handoffId> --actor=<agente> --result=...
  npm run team-status -- [handoffId]
  npm run media-status
  npm run media-probe -- <arquivo>
  npm run transcribe -- <channelSlug> <arquivo> [--model=base] [--language=pt]
  npm run tools-list
  npm run tools-check
  npm run tool-check -- <playwright|ffmpeg|whisper>
  npm run repo-add -- <name> <url> [--local-path=caminho]
  npm run repo-intake -- <url>
  npm run repo-intake-file -- <arquivo>
  npm run repo-list -- [--status=x] [--classification=x] [--priority=x]
  npm run repo-evaluate -- <name>
  npm run repo-status -- <name>
  npm run repo-prioritize -- <name> <low|normal|high|critical>
  npm run repo-tag -- <name> <tag>
  npm run control-init -- [channelSlug]
  npm run channel-readiness -- <channelSlug> [--approve] [--actor=felipe]
  npm run idea-add -- <channelSlug> "título" [--objective=...] [--pillar=...]
  npm run portfolio-list -- <channelSlug>
  npm run pm-status -- [channelSlug]
  npm run asset-add -- <channelSlug> <file> --type=<tipo> --source=... --license=...
  npm run asset-list -- <channelSlug>
  npm run artifact-snapshot -- <channelSlug> <video> <file>
  npm run artifact-approve -- <channelSlug> <video> <file>
  npm run production-status -- <channelSlug> <video>
  npm run production-advance -- <channelSlug> <video>
  npm run metrics-record -- <channelSlug> <video> --window=7d --views=N --ctr=N --avp=N
  npm run cost-record -- <channelSlug> <video>
  npm run knowledge-register -- <file> --kind=research
  npm run knowledge-list
  npm run backup-create
  npm run control-doctor -- [channelSlug]`);
}

async function main(): Promise<void> {
  const [command, ...args] = process.argv.slice(2);

  switch (command) {
    case "init-channel":
      if (args.length !== 1) throw new Error("Uso: init-channel <slug>");
      await initChannel(args[0]);
      break;
    case "new-video":
      if (args.length < 2) throw new Error('Uso: new-video <channelSlug> "<título>"');
      await newVideo(args[0], args.slice(1).join(" "));
      break;
    case "status":
      await showStatus();
      break;
    case "validate":
      await validateProject();
      break;
    case "workflow-status":
      if (args.length > 2) {
        throw new Error("Uso: workflow-status [channelSlug] [video]");
      }
      await showWorkflowStatus(args[0], args[1]);
      break;
    case "workflow-advance": {
      const positional = args.filter((arg) => !arg.startsWith("--"));
      if (positional.length !== 2) {
        throw new Error(
          "Uso: workflow-advance <channelSlug> <video> [--actor=nome] [--note=texto] [--confirm-published]",
        );
      }
      await workflowAdvance(positional[0], positional[1], {
        actor: optionValue(args, "actor") ?? "operator",
        note: optionValue(args, "note"),
        confirmPublished: args.includes("--confirm-published"),
      });
      break;
    }
    case "workflow-reopen": {
      const positional = args.filter((arg) => !arg.startsWith("--"));
      if (positional.length !== 3) {
        throw new Error(
          "Uso: workflow-reopen <channelSlug> <video> <estado> --reason=motivo [--actor=nome]",
        );
      }
      await workflowReopen(positional[0], positional[1], positional[2], {
        actor: optionValue(args, "actor") ?? "operator",
        reason: optionValue(args, "reason") ?? "",
      });
      break;
    }
    case "next-task": {
      const positional = args.filter((arg) => !arg.startsWith("--"));
      if (positional.length !== 2) {
        throw new Error(
          "Uso: next-task <channelSlug> <video> [--actor=nome]",
        );
      }
      await nextTask(
        positional[0],
        positional[1],
        optionValue(args, "actor") ?? "mediaos-project-manager",
      );
      break;
    }
    case "task-list":
      if (args.length !== 2) {
        throw new Error("Uso: task-list <channelSlug> <video>");
      }
      await taskList(args[0], args[1]);
      break;
    case "task-open":
      if (args.length !== 3) {
        throw new Error("Uso: task-open <channelSlug> <video> <stage>");
      }
      await taskOpen(args[0], args[1], args[2]);
      break;
    case "complete-stage": {
      const positional = args.filter((arg) => !arg.startsWith("--"));
      if (
        positional.length !== 3 ||
        !taskStages.includes(positional[2] as TaskStage)
      ) {
        throw new Error(
          `Uso: complete-stage <channelSlug> <video> <stage>. Stages: ${taskStages.join(", ")}`,
        );
      }
      await completeStage(
        positional[0],
        positional[1],
        positional[2] as TaskStage,
        optionValue(args, "actor") ?? "operator",
      );
      break;
    }
    case "approve-packaging": {
      const positional = args.filter((arg) => !arg.startsWith("--"));
      if (positional.length !== 2) {
        throw new Error(
          "Uso: approve-packaging <channelSlug> <video> [--actor=felipe]",
        );
      }
      await approvePackaging(
        positional[0],
        positional[1],
        optionValue(args, "actor") ?? "felipe",
      );
      break;
    }
    case "team-request":
      await teamRequest(args);
      break;
    case "team-inbox":
      await teamInbox(args);
      break;
    case "team-claim":
      await teamClaim(args);
      break;
    case "team-update":
      await teamUpdate(args);
      break;
    case "team-complete":
      await teamComplete(args);
      break;
    case "team-status":
      await teamStatus(args);
      break;
    case "media-status":
      await mediaStatus(args);
      break;
    case "media-probe":
      await mediaProbe(args);
      break;
    case "transcribe":
      await mediaTranscribe(args);
      break;
    case "tools-list":
      await toolsList(args);
      break;
    case "tools-check":
      await toolsCheck(args);
      break;
    case "tool-check":
      await toolCheck(args);
      break;
    case "repo-add":
      await repoAdd(args);
      break;
    case "repo-intake":
      await repoIntake(args);
      break;
    case "repo-intake-file":
      await repoIntakeFile(args);
      break;
    case "repo-list":
      await repoList(args);
      break;
    case "repo-evaluate":
      await repoEvaluate(args);
      break;
    case "repo-status":
      await repoStatus(args);
      break;
    case "repo-prioritize":
      await repoPrioritize(args);
      break;
    case "repo-tag":
      await repoTag(args);
      break;
    case "control-init":
      await controlInit(args);
      break;
    case "channel-readiness":
      await channelReadiness(args);
      break;
    case "idea-add":
      await ideaAdd(args);
      break;
    case "portfolio-list":
      await portfolioList(args);
      break;
    case "pm-status":
      await pmStatusCommand(args);
      break;
    case "asset-add":
      await assetAdd(args);
      break;
    case "asset-list":
      await assetList(args);
      break;
    case "artifact-snapshot":
      await artifactSnapshot(args);
      break;
    case "artifact-approve":
      await artifactApprove(args);
      break;
    case "production-status":
      await productionStatus(args);
      break;
    case "production-advance":
      await productionAdvance(args);
      break;
    case "metrics-record":
      await metricsRecord(args);
      break;
    case "cost-record":
      await costRecord(args);
      break;
    case "knowledge-register":
      await knowledgeRegister(args);
      break;
    case "knowledge-list":
      await knowledgeList(args);
      break;
    case "backup-create":
      await backupCreate(args);
      break;
    case "control-doctor":
      await controlDoctor(args);
      break;
    case "help":
    case "--help":
    case "-h":
    case undefined:
      help();
      break;
    default:
      throw new Error(`Comando desconhecido: ${command}`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
