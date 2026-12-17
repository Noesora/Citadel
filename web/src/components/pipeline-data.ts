/* Architecture map for /architecture.
 *
 * Phase 1 is the personal Cloud KB implemented in noesora-cloud's
 * apps/control-plane/src/cloud-kb.ts and cloud-kb-indexes.ts. Phase 2 paths
 * follow the approved MongoDB Atlas target and are marked as targets: the page
 * must not present them as built or deployed.
 */

export type FlowStatus = "built" | "target";
export type BandStatus = FlowStatus | "mixed";

export type FlowBand = {
  id: string;
  label: string;
  caption: string;
  x: number;
  y: number;
  w: number;
  h: number;
  status: BandStatus;
};

export type FlowStage = {
  id: string;
  parent: string;
  x: number;
  y: number;
  w: number;
  kind: string;
  label: string;
  sub: string;
  detail: string;
  layer: string;
  status: FlowStatus;
};

export type FlowLink = {
  source: string;
  target: string;
  label: string;
  sourceHandle: string;
  targetHandle: string;
};

/* The five-step summary above the fallback list. */
export const FLOW_STEPS: Array<{ title: string; sub: string }> = [
  { title: "Clerk session", sub: "verified user ID" },
  { title: "Personal scope", sub: "owner_id + scope" },
  { title: "Docs and chunks", sub: "Markdown · sha256 · spans" },
  { title: "Hybrid search", sub: "2 indexes · $rankFusion" },
  { title: "Cited or refused", sub: "locator · offsets · sha256" },
];

/* Absolute positions. The left 136px gutter holds the band label. */
export const FLOW_BANDS: FlowBand[] = [
  {
    id: "band-entry",
    label: "Entry surfaces",
    caption: "web built · CLI and MCP target",
    x: 0,
    y: 0,
    w: 1284,
    h: 148,
    status: "mixed",
  },
  {
    id: "band-edge",
    label: "Control plane",
    caption: "Clerk auth built · MCP bridge target",
    x: 0,
    y: 174,
    w: 1284,
    h: 172,
    status: "mixed",
  },
  {
    id: "band-phase1",
    label: "Phase 1 · Cloud KB",
    caption: "Built slice · personal scope · target M0",
    x: 0,
    y: 370,
    w: 1284,
    h: 292,
    status: "built",
  },
  {
    id: "band-phase2",
    label: "Phase 2 · promotion",
    caption: "Target design · multi-context",
    x: 0,
    y: 688,
    w: 1284,
    h: 170,
    status: "target",
  },
  {
    id: "band-enterprise",
    label: "Enterprise isolation",
    caption: "Target design · dedicated tenant",
    x: 0,
    y: 884,
    w: 1284,
    h: 172,
    status: "target",
  },
];

export const FLOW_STAGES: FlowStage[] = [
  /* Entry surfaces */
  {
    id: "cli",
    parent: "band-entry",
    x: 136,
    y: 48,
    w: 224,
    kind: "entry",
    label: "noesora-cli",
    sub: "Local-first · opt-in sync",
    detail:
      "Local-first engine. In the target design, Cloud sync is opt-in and sends only selected objects. The built personal Cloud KB has no CLI sync route.",
    layer: "Entry surfaces",
    status: "target",
  },
  {
    id: "web",
    parent: "band-entry",
    x: 408,
    y: 48,
    w: 224,
    kind: "entry",
    label: "Cloud web UI",
    sub: "Clerk session · Cloud KB",
    detail:
      "The Cloud KB view in apps/web. It sends the Clerk session's bearer token to the control plane. The browser never connects to Atlas directly.",
    layer: "Entry surfaces",
    status: "built",
  },
  {
    id: "agents",
    parent: "band-entry",
    x: 860,
    y: 48,
    w: 250,
    kind: "entry",
    label: "Coding agents",
    sub: "MCP · target",
    detail:
      "Target entry through Streamable HTTP /mcp and apps/mcp-bridge. The bridge forwards the caller's bearer token to the control plane. Cloud KB MCP tools are not built yet.",
    layer: "Entry surfaces",
    status: "target",
  },

  /* Edge and control plane */
  {
    id: "control_plane",
    parent: "band-edge",
    x: 286,
    y: 58,
    w: 308,
    kind: "control",
    label: "apps/control-plane",
    sub: "Clerk JWT → owner_id",
    detail:
      "Verifies the Clerk session, takes owner_id from the verified Clerk user ID, and serves /v1/me/kb/documents and /v1/me/kb/search. Callers cannot set owner, workspace, or scope. The Cloud KB does not read or write organization records.",
    layer: "Control plane",
    status: "built",
  },
  {
    id: "mcp_bridge",
    parent: "band-edge",
    x: 860,
    y: 58,
    w: 250,
    kind: "gate",
    label: "apps/mcp-bridge",
    sub: "Target: /mcp → control plane",
    detail:
      "Target Cloud KB path over Streamable HTTP /mcp. The bridge forwards the caller's token and validates strict schemas; it never reads Atlas, stores tokens, or approves proposals. The existing bridge does not expose Cloud KB tools.",
    layer: "Control plane",
    status: "target",
  },

  /* Phase 1: the built personal Cloud KB */
  {
    id: "kb_documents",
    parent: "band-phase1",
    x: 136,
    y: 62,
    w: 196,
    kind: "store-node",
    label: "kb_documents",
    sub: "Markdown · sha256 · owner scope",
    detail:
      "One document per owner and doc_id: title, Markdown, exact SHA-256, byte length, and revision. Every record also carries owner_id, workspace_id (personal:<user_id>), scope (personal), and trust_tier (personal-unattested). A PUT with the same title and Markdown returns 200; different bytes at an existing doc_id return 409 DOCUMENT_REVISION_MISMATCH.",
    layer: "Phase 1 · Cloud KB",
    status: "built",
  },
  {
    id: "kb_chunks",
    parent: "band-phase1",
    x: 352,
    y: 62,
    w: 196,
    kind: "store-node",
    label: "kb_chunks",
    sub: "UTF-8 byte spans · doc_sha256",
    detail:
      "Deterministic chunks of at most 1024 UTF-8 bytes with chunk_index, doc_id, doc_sha256, locator (kb/<doc_id>.md), span_start, span_end, title, and text. owner_id and scope are copied from the document. The document and its chunks commit in one transaction. The built slice has no update route, so chunks are not rewritten in place.",
    layer: "Phase 1 · Cloud KB",
    status: "built",
  },
  {
    id: "kb_chunks_vector",
    parent: "band-phase1",
    x: 580,
    y: 44,
    w: 224,
    kind: "index",
    label: "kb_chunks_vector",
    sub: "vector · autoEmbed voyage-code-4",
    detail:
      "Vector Search index on kb_chunks.text using autoEmbed with voyage-code-4. The filter fields are owner_id and scope. Its query is $vectorSearch on text with the same owner_id and scope filters. The index definition is in code; no index is claimed to exist in Atlas.",
    layer: "Phase 1 · Cloud KB",
    status: "built",
  },
  {
    id: "kb_chunks_lexical",
    parent: "band-phase1",
    x: 580,
    y: 142,
    w: 224,
    kind: "index",
    label: "kb_chunks_lexical",
    sub: "Atlas Search · BM25",
    detail:
      "Atlas Search BM25 index over text and title, with token filter fields owner_id and scope. Its query is $search with owner_id and scope filters and matches text or title. Each pipeline is capped at 8 hits.",
    layer: "Phase 1 · Cloud KB",
    status: "built",
  },
  {
    id: "rank_fusion",
    parent: "band-phase1",
    x: 840,
    y: 62,
    w: 174,
    kind: "control",
    label: "$rankFusion",
    sub: "$vectorSearch + $search",
    detail:
      "GET /v1/me/kb/search?q=...&mode=hybrid runs $rankFusion over the lexical and semantic pipelines. text and semantic modes use one index. Required indexes must report READY. The result is filtered again by owner_id and scope, limited to 8 hits. Search errors return 503 SEARCH_FAILED.",
    layer: "Phase 1 · Cloud KB",
    status: "built",
  },
  {
    id: "answer",
    parent: "band-phase1",
    x: 1052,
    y: 62,
    w: 208,
    kind: "read",
    label: "Cited spans or refusal",
    sub: "locator · offsets · doc_sha256",
    detail:
      "A hit carries doc_id, title, scope, trust_tier, locator, span_start, span_end, doc_sha256, and text. Spans are zero-based UTF-8 byte offsets into the Markdown. Zero hits return refused: true with reason no_evidence. The route never generates an answer, and a missing index or query error returns SEARCH_FAILED, not an empty success.",
    layer: "Phase 1 · Cloud KB",
    status: "built",
  },

  /* Phase 2: target multi-context promotion */
  {
    id: "promotion_source",
    parent: "band-phase2",
    x: 136,
    y: 62,
    w: 188,
    kind: "store",
    label: "Personal + traces",
    sub: "scopes: personal, traces",
    detail:
      "Target sources: personal notes (scope: personal, trust_tier: personal-unattested) and shared session traces (scope: traces, trust_tier: reference-only). Traces are not organization authority. A user can propose a note or distill a trace into an immutable proposal.",
    layer: "Phase 2 · promotion",
    status: "target",
  },
  {
    id: "proposals",
    parent: "band-phase2",
    x: 344,
    y: 62,
    w: 180,
    kind: "store",
    label: "promotion_proposals",
    sub: "immutable · source_sha256",
    detail:
      "Target collection. promotion_proposals binds candidate bytes to source_sha256; any source edit needs a new proposal. States: pending → conflict_checked → triaged → approved, merged, or rejected. Created from MCP or apps/web.",
    layer: "Phase 2 · promotion",
    status: "target",
  },
  {
    id: "conflict_check",
    parent: "band-phase2",
    x: 544,
    y: 62,
    w: 172,
    kind: "gate",
    label: "Voyage conflict check",
    sub: "Stage A · reads Central",
    detail:
      "Target Stage A. A Voyage conflict check reads scope: central through hybrid search and stores ranked duplicate or conflict spans on the proposal. It uses voyage-code-4 and a Voyage reranker. It is read-only against Central.",
    layer: "Phase 2 · promotion",
    status: "target",
  },
  {
    id: "jev_triage",
    parent: "band-phase2",
    x: 736,
    y: 62,
    w: 156,
    kind: "gate",
    label: "Jev triage",
    sub: "Stage B · advisory",
    detail:
      "Target Stage B. A pluggable Jev advisory model reads the proposal and conflict report. It returns promote, merge, or reject with a confidence and rationale. It never commits Central.",
    layer: "Phase 2 · promotion",
    status: "target",
  },
  {
    id: "steward_approval",
    parent: "band-phase2",
    x: 912,
    y: 62,
    w: 170,
    kind: "gate",
    label: "Steward approval",
    sub: "Stage C · human in apps/web",
    detail:
      "Target Stage C. A human Steward approves in apps/web outside agent chat. The reviewer sees the exact candidate bytes, diff, source_sha256, conflict report, and triage recommendation. A live Clerk membership check and current Steward assignment are required. A stale revision must not overwrite.",
    layer: "Phase 2 · promotion",
    status: "target",
  },
  {
    id: "central_commit",
    parent: "band-phase2",
    x: 1102,
    y: 62,
    w: 160,
    kind: "audit",
    label: "Central + audit",
    sub: "approved bytes · ledger",
    detail:
      "Target commit. Approval writes the exact approved bytes to scope: central and appends audit_ledger in one transaction. The commit must match source_sha256 and keeps a durable receipt and idempotency key. Only this path creates Central content.",
    layer: "Phase 2 · promotion",
    status: "target",
  },

  /* Phase 2: target Enterprise isolation */
  {
    id: "enterprise_tenant",
    parent: "band-enterprise",
    x: 136,
    y: 62,
    w: 256,
    kind: "store",
    label: "Fly Rust tenant-api",
    sub: "one per Enterprise organization",
    detail:
      "Target: one single-tenant Rust tenant-api on Fly.io for each Enterprise organization. The control plane routes Enterprise requests to it. Enterprise reads never go to the shared M0 cluster.",
    layer: "Enterprise isolation",
    status: "target",
  },
  {
    id: "enterprise_atlas",
    parent: "band-enterprise",
    x: 440,
    y: 62,
    w: 260,
    kind: "store",
    label: "Dedicated Atlas M10+",
    sub: "same schema · isolated keys",
    detail:
      "Target: one dedicated Atlas M10+ cluster per Enterprise organization, provisioned through the Atlas Admin API with isolated network and keys. It carries the same collections and search index schema as Phase 1.",
    layer: "Enterprise isolation",
    status: "target",
  },
  {
    id: "enterprise_backup",
    parent: "band-enterprise",
    x: 748,
    y: 62,
    w: 260,
    kind: "audit",
    label: "S3 backups · 30 days",
    sub: "separate bucket · KMS key",
    detail:
      "Target: a separate encrypted S3 backup bucket per Enterprise tenant, with 30-day retention and tenant-scoped KMS keys. The built personal slice does not include this backup path.",
    layer: "Enterprise isolation",
    status: "target",
  },
];

function absPos(id: string): { x: number; y: number } {
  const stage = FLOW_STAGES.find((item) => item.id === id);
  const band = FLOW_BANDS.find((item) => item.id === stage?.parent);
  if (!stage || !band) return { x: 0, y: 0 };
  return { x: band.x + stage.x, y: band.y + stage.y };
}

function handlesFor(source: string, target: string): { sourceHandle: string; targetHandle: string } {
  const from = absPos(source);
  const to = absPos(target);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  /* Neighbours on the same shelf take side handles even when one box sits a
     little lower than the other (the two search indexes, for example). */
  if (Math.abs(dy) < 100) {
    return dx >= 0
      ? { sourceHandle: "rout", targetHandle: "lin" }
      : { sourceHandle: "lout", targetHandle: "rin" };
  }
  if (dy > 0) {
    return { sourceHandle: "bout", targetHandle: "tin" };
  }
  return { sourceHandle: "tout", targetHandle: "bin" };
}

/* Data-flow direction: producer to consumer. Hover walks both ways, so a
   selected node lights the boxes that feed it and the boxes it feeds. */
export const LINKS: Array<[string, string, string]> = [
  ["cli", "control_plane", ""],
  ["web", "control_plane", "Clerk JWT"],
  ["agents", "mcp_bridge", "/mcp"],
  ["mcp_bridge", "control_plane", ""],
  ["control_plane", "kb_documents", "PUT"],
  ["control_plane", "rank_fusion", "search"],
  ["kb_documents", "kb_chunks", ""],
  ["kb_chunks", "kb_chunks_vector", ""],
  ["kb_chunks", "kb_chunks_lexical", ""],
  ["kb_chunks_vector", "rank_fusion", ""],
  ["kb_chunks_lexical", "rank_fusion", ""],
  ["rank_fusion", "answer", ""],
  ["kb_documents", "promotion_source", "promote"],
  ["promotion_source", "proposals", ""],
  ["proposals", "conflict_check", ""],
  ["conflict_check", "jev_triage", ""],
  ["jev_triage", "steward_approval", ""],
  ["steward_approval", "central_commit", ""],
  ["enterprise_tenant", "enterprise_atlas", ""],
  ["enterprise_atlas", "enterprise_backup", ""],
];

export const FLOW_LINKS: FlowLink[] = LINKS.map(([source, target, label]) => ({
  source,
  target,
  label,
  ...handlesFor(source, target),
}));
