import {
  claimHandoff,
  completeHandoff,
  getHandoff,
  listArtifactLocks,
  listHandoffs,
  listInbox,
  parseHandoffStatus,
  parseHandoffType,
  parseTeamAgent,
  requestHandoff,
  updateHandoff,
} from "../../../../engine/team-coordination.js";
import type { TeamHandoff } from "../../../../engine/team-types.js";

function optionValue(args: string[], name: string): string | undefined {
  const prefix = `--${name}=`;
  return args.find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
}

function optionValues(args: string[], name: string): string[] {
  const prefix = `--${name}=`;
  return args
    .filter((arg) => arg.startsWith(prefix))
    .map((arg) => arg.slice(prefix.length))
    .filter(Boolean);
}

function requireOption(args: string[], name: string): string {
  const value = optionValue(args, name)?.trim();
  if (!value) throw new Error(`OpÃ§Ã£o obrigatÃ³ria ausente: --${name}=...`);
  return value;
}

function printSummary(handoff: TeamHandoff): void {
  console.log(
    `${handoff.id} [${handoff.status}] ${handoff.from} â†’ ${handoff.to} | ${handoff.title}`,
  );
}

function printList(label: string, values: string[]): void {
  console.log(`${label}:`);
  if (values.length === 0) {
    console.log("  - nenhum");
    return;
  }
  values.forEach((value) => console.log(`  - ${value}`));
}

function printDetails(handoff: TeamHandoff): void {
  printSummary(handoff);
  console.log(`Tipo: ${handoff.type}`);
  console.log(`Objetivo: ${handoff.objective}`);
  console.log(`ResponsÃ¡vel atual: ${handoff.claimed_by ?? "nÃ£o assumido"}`);
  console.log(`PrÃ³ximo responsÃ¡vel: ${handoff.next_responsible ?? "nÃ£o definido"}`);
  console.log(`Criado: ${handoff.created_at}`);
  console.log(`Atualizado: ${handoff.updated_at}`);
  printList("Entradas", handoff.input_files);
  printList("SaÃ­das", handoff.output_files);
  printList("DecisÃµes", handoff.decisions);
  printList("Incertezas", handoff.uncertainties);
  printList("CritÃ©rios de aceite", handoff.acceptance_criteria);
  if (handoff.result) console.log(`Resultado: ${handoff.result}`);
  console.log("HistÃ³rico:");
  handoff.history.forEach((entry) => {
    console.log(
      `  - ${entry.at} ${entry.action}: ${entry.from_status ?? "inÃ­cio"} â†’ ${entry.to_status} (${entry.actor})${entry.note ? ` â€” ${entry.note}` : ""}`,
    );
  });
}

export async function teamRequest(args: string[]): Promise<void> {
  const from = parseTeamAgent(requireOption(args, "from"), "Remetente");
  const to = parseTeamAgent(requireOption(args, "to"), "DestinatÃ¡rio");
  const type = parseHandoffType(optionValue(args, "type") ?? "technical");
  const nextValue = optionValue(args, "next");
  const handoff = await requestHandoff({
    from,
    to,
    type,
    title: requireOption(args, "title"),
    objective: requireOption(args, "objective"),
    inputFiles: optionValues(args, "input"),
    outputFiles: optionValues(args, "output"),
    decisions: optionValues(args, "decision"),
    uncertainties: optionValues(args, "uncertainty"),
    acceptanceCriteria: optionValues(args, "acceptance"),
    nextResponsible: nextValue
      ? parseTeamAgent(nextValue, "PrÃ³ximo responsÃ¡vel")
      : null,
  });
  console.log(`Handoff criado para ${handoff.to}: ${handoff.id}`);
  console.log(
    `PrÃ³xima aÃ§Ã£o: npm run team-claim -- ${handoff.id} --actor=${handoff.to}`,
  );
}

export async function teamInbox(args: string[]): Promise<void> {
  if (args.length !== 1) throw new Error("Uso: team-inbox <agente>");
  const agent = parseTeamAgent(args[0]);
  const handoffs = await listInbox(agent);
  console.log(`Inbox ${agent}: ${handoffs.length} handoff(s) aberto(s)`);
  handoffs.forEach(printSummary);
}

export async function teamClaim(args: string[]): Promise<void> {
  const positional = args.filter((arg) => !arg.startsWith("--"));
  if (positional.length !== 1) {
    throw new Error("Uso: team-claim <handoffId> --actor=<agente>");
  }
  const actor = parseTeamAgent(requireOption(args, "actor"));
  const handoff = await claimHandoff(positional[0], actor);
  console.log(`Handoff assumido por ${actor}: ${handoff.id}`);
  printList("Artefatos bloqueados", handoff.output_files);
}

export async function teamUpdate(args: string[]): Promise<void> {
  const positional = args.filter((arg) => !arg.startsWith("--"));
  if (positional.length !== 2) {
    throw new Error(
      "Uso: team-update <handoffId> <in_progress|review|blocked|cancelled> --actor=<agente> --note=<texto>",
    );
  }
  const actor = parseTeamAgent(requireOption(args, "actor"));
  const status = parseHandoffStatus(positional[1]);
  if (!["in_progress", "review", "blocked", "cancelled"].includes(status)) {
    throw new Error(
      "team-update aceita somente: in_progress, review, blocked ou cancelled.",
    );
  }
  const handoff = await updateHandoff(
    positional[0],
    status,
    actor,
    requireOption(args, "note"),
  );
  console.log(`Handoff atualizado: ${handoff.id} [${handoff.status}]`);
}

export async function teamComplete(args: string[]): Promise<void> {
  const positional = args.filter((arg) => !arg.startsWith("--"));
  if (positional.length !== 1) {
    throw new Error(
      "Uso: team-complete <handoffId> --actor=<agente> --result=<texto>",
    );
  }
  const actor = parseTeamAgent(requireOption(args, "actor"));
  const handoff = await completeHandoff(
    positional[0],
    actor,
    requireOption(args, "result"),
  );
  console.log(`Handoff concluÃ­do: ${handoff.id}`);
  if (handoff.next_responsible) {
    console.log(
      `Retorno recomendado: consulte ou crie handoff para ${handoff.next_responsible}.`,
    );
  }
}

export async function teamStatus(args: string[]): Promise<void> {
  if (args.length > 1) throw new Error("Uso: team-status [handoffId]");
  if (args[0]) {
    printDetails(await getHandoff(args[0]));
    return;
  }
  const handoffs = await listHandoffs();
  const locks = await listArtifactLocks();
  const open = handoffs.filter(
    (handoff) =>
      !["completed", "blocked", "cancelled"].includes(handoff.status),
  );
  const closed = handoffs.filter((handoff) =>
    ["completed", "blocked", "cancelled"].includes(handoff.status),
  );
  console.log(`Team Coordination: ${open.length} aberto(s), ${locks.length} lock(s)`);
  open.forEach(printSummary);
  if (closed.length > 0) {
    console.log("\nEncerrados recentes:");
    closed.slice(0, 10).forEach(printSummary);
  }
}
