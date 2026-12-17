import { describe, expect, it } from "vitest";

import { FLOW_BANDS, FLOW_LINKS, FLOW_STAGES, FLOW_STEPS } from "./pipeline-data";

describe("architecture map data", () => {
  it("has unique stage ids and every stage belongs to a band", () => {
    const bandIds = new Set(FLOW_BANDS.map((band) => band.id));
    const stageIds = FLOW_STAGES.map((stage) => stage.id);

    expect(new Set(stageIds).size).toBe(stageIds.length);
    expect(new Set(FLOW_BANDS.map((band) => band.id)).size).toBe(FLOW_BANDS.length);
    expect(stageIds).toHaveLength(20);
    expect(FLOW_STEPS).toHaveLength(5);
    for (const stage of FLOW_STAGES) {
      expect(bandIds.has(stage.parent), stage.id).toBe(true);
    }
  });

  it("keeps every stage inside its band", () => {
    for (const stage of FLOW_STAGES) {
      const band = FLOW_BANDS.find((item) => item.id === stage.parent)!;
      expect(stage.x, stage.id).toBeGreaterThanOrEqual(0);
      expect(stage.y, stage.id).toBeGreaterThanOrEqual(0);
      expect(stage.x + stage.w, stage.id).toBeLessThanOrEqual(band.w);
      expect(stage.y, stage.id).toBeLessThan(band.h);
    }
  });

  it("links only real stages and never duplicates an edge", () => {
    const stageIds = new Set(FLOW_STAGES.map((stage) => stage.id));

    expect(new Set(FLOW_LINKS.map((link) => `${link.source}->${link.target}`)).size).toBe(
      FLOW_LINKS.length
    );
    for (const link of FLOW_LINKS) {
      expect(stageIds.has(link.source), link.source).toBe(true);
      expect(stageIds.has(link.target), link.target).toBe(true);
      expect(link.source, `${link.source}->${link.target}`).not.toBe(link.target);
      expect(link.sourceHandle).not.toBe("");
      expect(link.targetHandle).not.toBe("");
    }
  });

  it("marks exactly the built personal Cloud KB stages as built", () => {
    expect(
      FLOW_STAGES.filter((stage) => stage.status === "built")
        .map((stage) => stage.id)
        .sort()
    ).toEqual(
      [
        "answer",
        "control_plane",
        "kb_chunks",
        "kb_chunks_lexical",
        "kb_chunks_vector",
        "kb_documents",
        "rank_fusion",
        "web",
      ].sort()
    );

    for (const stage of FLOW_STAGES) {
      if (stage.parent === "band-phase2" || stage.parent === "band-enterprise") {
        expect(stage.status, stage.id).toBe("target");
      }
    }
  });

  it("names the two search indexes and the cited-or-refused outcome", () => {
    const labels = FLOW_STAGES.map((stage) => stage.label);

    expect(labels).toContain("kb_chunks_vector");
    expect(labels).toContain("kb_chunks_lexical");
    expect(labels).toContain("$rankFusion");
    expect(labels).toContain("Cited spans or refusal");
  });
});
