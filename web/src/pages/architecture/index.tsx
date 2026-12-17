import { PipelineDiagram } from "@/components/pipeline-diagram";
import { ArchitectureLayout, ArchitectureSection } from "@/components/architecture-layout";
import { BTN, CARD_P, CTA, Card, CODE, LEDE, SecHead } from "@/components/ui";

export default function ArchitectureIndex() {
  return (
    <ArchitectureLayout
      current="/architecture"
      title="Noesora Cloud on MongoDB Atlas"
      eyebrow="Architecture · MongoDB Atlas Cloud"
      description="Phase 1 is a personal Cloud KB on MongoDB Atlas. Phase 2 is the target: governed promotion into shared context and Enterprise isolation."
    >
      <ArchitectureSection tone="grey">
        <SecHead kicker="01 · System map" title="One Cloud KB, two phases" />
        <p className={LEDE}>
          Phase 1 is the built slice. A Clerk session identifies one owner. Documents and byte-span
          chunks live in that owner&apos;s personal scope. Two Atlas search indexes feed{" "}
          <code className={CODE}>$rankFusion</code>, which returns cited spans or a refusal. Phase 2
          adds multi-context promotion and Enterprise isolation as target designs.
        </p>
        <PipelineDiagram />
      </ArchitectureSection>

      <ArchitectureSection tone="white">
        <SecHead kicker="02 · Built slice" title="One personal scope, verified by Clerk" />
        <p className={LEDE}>
          The personal Cloud KB is a separate boundary. It starts from the Clerk user ID, stores
          Markdown and byte-span chunks in two collections, and searches with two Atlas indexes. No
          team or Enterprise data enters this slice.
        </p>
        <div className="grid grid-cols-2 gap-3.5 max-[760px]:grid-cols-1">
          <Card title="Clerk identity">
            <p className={CARD_P}>
              Every <code className={CODE}>/v1/me/kb</code> route starts with a Clerk session. The
              control plane takes <code className={CODE}>owner_id</code> from the verified user ID.
              Callers cannot set owner, workspace, or scope. The record uses{" "}
              <code className={CODE}>workspace_id: personal:&lt;user_id&gt;</code>,{" "}
              <code className={CODE}>scope: personal</code>, and{" "}
              <code className={CODE}>trust_tier: personal-unattested</code>.
            </p>
          </Card>
          <Card title="Documents and chunks">
            <p className={CARD_P}>
              <code className={CODE}>PUT /v1/me/kb/documents/:doc_id</code> writes{" "}
              <code className={CODE}>kb_documents</code> and <code className={CODE}>kb_chunks</code> in
              one transaction. A document holds Markdown and its SHA-256. Its chunks hold UTF-8 byte
              spans, a <code className={CODE}>kb/&lt;doc_id&gt;.md</code> locator, and{" "}
              <code className={CODE}>doc_sha256</code>. Same bytes return 200; changed bytes return
              409 <code className={CODE}>DOCUMENT_REVISION_MISMATCH</code>. There is no update or
              delete route.
            </p>
          </Card>
          <Card title="Two Atlas search indexes">
            <p className={CARD_P}>
              <code className={CODE}>kb_chunks_vector</code> is a Vector Search index with{" "}
              <code className={CODE}>autoEmbed</code> and{" "}
              <code className={CODE}>voyage-code-4</code>.{" "}
              <code className={CODE}>kb_chunks_lexical</code> is Atlas Search BM25 over text and
              title. Both filter on <code className={CODE}>owner_id</code> and{" "}
              <code className={CODE}>scope</code>. <code className={CODE}>GET /v1/me/kb/search</code>{" "}
              takes <code className={CODE}>q</code> and <code className={CODE}>mode</code>:{" "}
              <code className={CODE}>hybrid</code>, <code className={CODE}>text</code>, or{" "}
              <code className={CODE}>semantic</code>.
            </p>
          </Card>
          <Card title="Cited spans or refusal">
            <p className={CARD_P}>
              <code className={CODE}>hybrid</code> runs <code className={CODE}>$rankFusion</code>{" "}
              over the vector and lexical pipelines. Each hit carries{" "}
              <code className={CODE}>doc_id</code>, <code className={CODE}>title</code>,{" "}
              <code className={CODE}>locator</code>, <code className={CODE}>span_start</code>,{" "}
              <code className={CODE}>span_end</code>, <code className={CODE}>doc_sha256</code>, and{" "}
              <code className={CODE}>text</code>. Spans are zero-based UTF-8 byte offsets; the limit
              is 8 hits. Zero hits return <code className={CODE}>refused: true</code> with{" "}
              <code className={CODE}>reason: no_evidence</code>. A failed search returns 503{" "}
              <code className={CODE}>SEARCH_FAILED</code>.
            </p>
          </Card>
        </div>
        <p className="mt-5 text-[13.5px] leading-[1.6] text-ink-3">
          No answer generation. No team scope. No CLI sync or MCP tools for this slice.
        </p>
      </ArchitectureSection>

      <ArchitectureSection tone="grey">
        <SecHead kicker="03 · Target design" title="Phase 2 adds context and isolation" />
        <p className={LEDE}>
          These paths are target designs. They are not implemented in the Cloud worktree and not
          claimed as deployed.
        </p>
        <div className="grid grid-cols-2 gap-3.5 max-[760px]:grid-cols-1">
          <Card title="Multi-context promotion">
            <p className={CARD_P}>
              Personal notes and shared traces become immutable{" "}
              <code className={CODE}>promotion_proposals</code> bound to{" "}
              <code className={CODE}>source_sha256</code>. Stage A runs a Voyage conflict check
              against Central. Stage B is a pluggable Jev advisory model. Stage C requires human
              Steward approval in <code className={CODE}>apps/web</code>, then commits the exact
              bytes to Central and appends <code className={CODE}>audit_ledger</code>. Scopes:{" "}
              <code className={CODE}>personal</code> (personal-unattested),{" "}
              <code className={CODE}>central</code> (central-approved), and{" "}
              <code className={CODE}>traces</code> (reference-only, never organization authority).
            </p>
          </Card>
          <Card title="Enterprise isolation">
            <p className={CARD_P}>
              Each Enterprise organization gets a dedicated Fly Rust{" "}
              <code className={CODE}>tenant-api</code>, a dedicated Atlas M10+ cluster, and a separate
              encrypted S3 backup bucket with 30-day retention and KMS keys. The control plane
              routes Enterprise requests to that tenant. They never read the shared M0 cluster.
            </p>
          </Card>
        </div>
        <div className={`${CTA} mt-6`}>
          <a className={BTN} href="/">
            Citadel home
          </a>
        </div>
      </ArchitectureSection>
    </ArchitectureLayout>
  );
}
