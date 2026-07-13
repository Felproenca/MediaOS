import {
  addAsset,
  addIdea,
  advanceProduction,
  approveArtifact,
  createBackupManifest,
  ensureControlPlane,
  evaluateChannelReadiness,
  getProductionStatus,
  listAssets,
  listIdeas,
  listKnowledge,
  pmStatus,
  recordCosts,
  recordMetrics,
  registerKnowledge,
  snapshotArtifact,
  type AssetType,
  type IdeaScores,
  type KnowledgeKind,
} from "../../../../engine/control-plane.js";

function optionValue(args: string[], name: string): string | undefined {
  const prefix = `--${name}=`;
  return args.find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
}

function positional(args: string[]): string[] {
  return args.filter((arg) => !arg.startsWith("--"));
}

function numberOption(args: string[], name: string): number | undefined {
  const raw = optionValue(args, name);
  if (raw === undefined) return undefined;
  const value = Number(raw);
  if (!Number.isFinite(value)) throw new Error(`Opção numérica inválida --${name}=${raw}`);
  return value;
}

function scoreOptions(args: string[]): Partial<IdeaScores> {
  return {
    audience_relevance: numberOption(args, "audience"),
    differentiation: numberOption(args, "differentiation"),
    evidence: numberOption(args, "evidence"),
    feasibility: numberOption(args, "feasibility"),
    business_value: numberOption(args, "business"),
  };
}

function assertAssetType(value: string): asserts value is AssetType {
  const values: AssetType[] = [
    "brand",
    "image",
    "video",
    "audio",
    "music",
    "sfx",
    "font",
    "document",
    "other",
  ];
  if (!values.includes(value as AssetType)) {
    throw new Error(`Tipo de asset inválido: ${value}. Use: ${values.join(", ")}`);
  }
}

function assertKnowledgeKind(value: string): asserts value is KnowledgeKind {
  const values: KnowledgeKind[] = ["research", "pattern", "study", "transcript", "postmortem"];
  if (!values.includes(value as KnowledgeKind)) {
    throw new Error(`Tipo de conhecimento inválido: ${value}. Use: ${values.join(", ")}`);
  }
}

export async function controlInit(args: string[]): Promise<void> {
  const [channelSlug] = positional(args);
  const result = await ensureControlPlane({ channelSlug });
  console.log(
    `Control Plane inicializado: ${result.channels} canal(is), ${result.videos} vídeo(s), knowledge=${result.knowledgeCatalog ? "criado" : "ok"}.`,
  );
}

export async function channelReadiness(args: string[]): Promise<void> {
  const [channelSlug] = positional(args);
  if (!channelSlug) throw new Error("Uso: channel-readiness <channelSlug> [--approve] [--actor=nome]");
  const result = await evaluateChannelReadiness({
    channelSlug,
    approve: args.includes("--approve"),
    actor: optionValue(args, "actor") ?? "felipe",
  });
  console.log(`${channelSlug}: ${result.control.lifecycle} / mode=${result.control.readiness.mode}`);
  if (result.gaps.length === 0) {
    console.log("Readiness: aprovado para operar quando Felipe liberar.");
  } else {
    console.log("Lacunas:");
    result.gaps.forEach((gap) => console.log(`- ${gap}`));
  }
}

export async function ideaAdd(args: string[]): Promise<void> {
  const [channelSlug, ...titleParts] = positional(args);
  if (!channelSlug || titleParts.length === 0) {
    throw new Error('Uso: idea-add <channelSlug> "título" [--objective=...] [--pillar=...] [--audience=0-10]');
  }
  const idea = await addIdea({
    channelSlug,
    title: titleParts.join(" "),
    objective: optionValue(args, "objective"),
    pillar: optionValue(args, "pillar"),
    scores: scoreOptions(args),
  });
  console.log(`${idea.id} criada com prioridade ${idea.priority_score}: ${idea.title}`);
}

export async function portfolioList(args: string[]): Promise<void> {
  const [channelSlug] = positional(args);
  if (!channelSlug) throw new Error("Uso: portfolio-list <channelSlug>");
  const ideas = await listIdeas(channelSlug);
  if (ideas.length === 0) {
    console.log("Sem ideias registradas.");
    return;
  }
  for (const idea of ideas) {
    console.log(`${idea.id} [${idea.status}] p=${idea.priority_score} | ${idea.title}`);
  }
}

export async function assetAdd(args: string[]): Promise<void> {
  const [channelSlug, file] = positional(args);
  if (!channelSlug || !file) {
    throw new Error("Uso: asset-add <channelSlug> <file> --type=<tipo> --source=... --license=...");
  }
  const type = optionValue(args, "type") ?? "other";
  assertAssetType(type);
  const asset = await addAsset({
    channelSlug,
    file,
    type,
    source: optionValue(args, "source") ?? "manual",
    license: optionValue(args, "license") ?? "unknown",
    consentStatus: (optionValue(args, "consent") as "not_applicable") ?? "not_applicable",
  });
  console.log(`${asset.id} registrado: ${asset.path} (${asset.sha256.slice(0, 12)}...)`);
}

export async function assetList(args: string[]): Promise<void> {
  const [channelSlug] = positional(args);
  if (!channelSlug) throw new Error("Uso: asset-list <channelSlug>");
  const assets = await listAssets(channelSlug);
  if (assets.length === 0) {
    console.log("Sem assets registrados.");
    return;
  }
  for (const asset of assets) {
    console.log(`${asset.id} [${asset.type}/${asset.status}] ${asset.path}`);
  }
}

export async function artifactSnapshot(args: string[]): Promise<void> {
  const [channelSlug, video, file] = positional(args);
  if (!channelSlug || !video || !file) {
    throw new Error("Uso: artifact-snapshot <channelSlug> <video> <file> [--actor=nome] [--note=...]");
  }
  const artifact = await snapshotArtifact({
    channelSlug,
    video,
    file,
    actor: optionValue(args, "actor"),
    note: optionValue(args, "note"),
  });
  console.log(`Snapshot ${artifact.file} rev ${artifact.revision} (${artifact.sha256.slice(0, 12)}...)`);
}

export async function artifactApprove(args: string[]): Promise<void> {
  const [channelSlug, video, file] = positional(args);
  if (!channelSlug || !video || !file) {
    throw new Error("Uso: artifact-approve <channelSlug> <video> <file> [--revision=N] [--actor=felipe]");
  }
  const artifact = await approveArtifact({
    channelSlug,
    video,
    file,
    revision: numberOption(args, "revision"),
    actor: optionValue(args, "actor") ?? "felipe",
  });
  console.log(`Artefato aprovado: ${artifact.file} rev ${artifact.revision} por ${artifact.approved_by}`);
}

export async function productionStatus(args: string[]): Promise<void> {
  const [channelSlug, video] = positional(args);
  if (!channelSlug || !video) throw new Error("Uso: production-status <channelSlug> <video>");
  const operations = await getProductionStatus(channelSlug, video);
  console.log(`${operations.video_id}: ${operations.production.status}`);
  console.log(`Artifacts: ${operations.artifacts.length} | Métricas: ${operations.metrics.length}`);
}

export async function productionAdvance(args: string[]): Promise<void> {
  const [channelSlug, video] = positional(args);
  if (!channelSlug || !video) {
    throw new Error("Uso: production-advance <channelSlug> <video> [--actor=nome] [--note=...]");
  }
  const operations = await advanceProduction({
    channelSlug,
    video,
    actor: optionValue(args, "actor"),
    note: optionValue(args, "note"),
  });
  console.log(`${operations.video_id}: ${operations.production.status}`);
}

export async function metricsRecord(args: string[]): Promise<void> {
  const [channelSlug, video] = positional(args);
  if (!channelSlug || !video) {
    throw new Error("Uso: metrics-record <channelSlug> <video> --window=7d --views=N --ctr=N --avp=N");
  }
  const metric = await recordMetrics({
    channelSlug,
    video,
    window: optionValue(args, "window") ?? "manual",
    views: numberOption(args, "views") ?? 0,
    ctr: numberOption(args, "ctr") ?? 0,
    averagePercentageViewed: numberOption(args, "avp") ?? 0,
    leads: numberOption(args, "leads"),
    revenue: numberOption(args, "revenue"),
  });
  console.log(`Métrica registrada: ${metric.window}, views=${metric.views}, CTR=${metric.ctr}%`);
}

export async function costRecord(args: string[]): Promise<void> {
  const [channelSlug, video] = positional(args);
  if (!channelSlug || !video) {
    throw new Error("Uso: cost-record <channelSlug> <video> [--estimated-cost=N] [--actual-cost=N] [--estimated-hours=N] [--actual-hours=N]");
  }
  const economics = await recordCosts({
    channelSlug,
    video,
    estimatedCost: numberOption(args, "estimated-cost"),
    actualCost: numberOption(args, "actual-cost"),
    estimatedHours: numberOption(args, "estimated-hours"),
    actualHours: numberOption(args, "actual-hours"),
  });
  console.log(
    `Custos: estimado=${economics.estimated_cost} ${economics.currency}, real=${economics.actual_cost} ${economics.currency}; horas ${economics.estimated_hours}/${economics.actual_hours}`,
  );
}

export async function knowledgeRegister(args: string[]): Promise<void> {
  const [file] = positional(args);
  if (!file) {
    throw new Error("Uso: knowledge-register <file> --kind=<research|pattern|study|transcript|postmortem> [--market=BR] [--language=pt]");
  }
  const kind = optionValue(args, "kind") ?? "research";
  assertKnowledgeKind(kind);
  const entry = await registerKnowledge({
    file,
    kind,
    market: optionValue(args, "market"),
    language: optionValue(args, "language"),
    sourceUrl: optionValue(args, "source-url"),
  });
  console.log(`${entry.id} registrado: ${entry.path} (${entry.status})`);
}

export async function knowledgeList(_args: string[]): Promise<void> {
  const entries = await listKnowledge();
  if (entries.length === 0) {
    console.log("Catálogo de conhecimento vazio.");
    return;
  }
  for (const entry of entries) {
    console.log(`${entry.id} [${entry.kind}/${entry.status}/${entry.language}] ${entry.path}`);
  }
}

export async function backupCreate(_args: string[]): Promise<void> {
  const manifest = await createBackupManifest();
  console.log(`Manifest de backup criado: ${manifest.id} (${manifest.files.length} arquivos)`);
}

export async function pmStatusCommand(args: string[]): Promise<void> {
  const [channelSlug] = positional(args);
  const statuses = await pmStatus({ channelSlug });
  for (const status of statuses) {
    console.log(`${status.channel}`);
    console.log(`  vídeos: ${status.videos.length}`);
    for (const alert of status.alerts) console.log(`  alerta: ${alert}`);
    for (const video of status.videos) {
      console.log(`  - ${video.folder}: workflow=${video.workflow_status}, produção=${video.production_status}`);
    }
  }
}

export async function controlDoctor(args: string[]): Promise<void> {
  await controlInit(args);
  await pmStatusCommand(args);
}
