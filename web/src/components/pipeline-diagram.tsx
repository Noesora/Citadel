import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ReactNode, Component } from "react";

import { FLOW_BANDS, FLOW_STAGES, FLOW_STEPS } from "@/components/pipeline-data";

/* React Flow has to be client-only: it measures the DOM, and a static export
 * cannot carry a `style=""` from a Node render. See web/README.md and
 * https://reactflow.dev/learn */
const PipelineFlow = dynamic(() => import("@/components/pipeline-flow"), { ssr: false });

class FlowBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const FALLBACK_BANDS = FLOW_BANDS.map((band) => ({
  band,
  stages: FLOW_STAGES.filter((stage) => stage.parent === band.id),
}));

export function PipelineDiagram() {
  const fallback = useRef<HTMLDivElement>(null);
  const [wanted, setWanted] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setWanted(true);
      return;
    }
    const target = fallback.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        setWanted(true);
      },
      { rootMargin: "300px 0px" }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const onReady = useCallback(() => setReady(true), []);

  return (
    <div className="mb-8">
      {ready ? null : (
        <div ref={fallback}>
          <ol
            aria-label="How the personal Cloud KB answers a search"
            className="mb-4 grid list-none grid-cols-5 gap-2 p-0 max-[620px]:grid-cols-1"
          >
            {FLOW_STEPS.map((step, i) => (
              <li key={step.title} className="flex items-center gap-3 border border-border bg-surface px-3 py-3">
                <span className="font-mono text-[11px] text-ink-3">{i + 1}</span>
                <span>
                  <span className="block text-[15px] font-semibold tracking-[-.01em]">
                    {step.title}
                  </span>
                  <span className="mt-0.5 block font-mono text-xs text-ink-3">{step.sub}</span>
                </span>
              </li>
            ))}
          </ol>
          <div aria-label="MongoDB Atlas Cloud architecture, stage by stage" className="border border-border">
            {FALLBACK_BANDS.map(({ band, stages }) => (
              <div
                key={band.id}
                className="grid grid-cols-[9rem_minmax(0,1fr)] border-t border-border first:border-t-0 max-[620px]:grid-cols-1"
              >
                <div className="bg-surface px-3 py-3">
                  <p className="m-0 font-mono text-[10.5px] font-semibold uppercase tracking-[.14em] text-ink-3">
                    {band.label}
                  </p>
                  <p className="mb-0 mt-1.5 font-mono text-[9.5px] leading-[1.4] text-ink-3">
                    {band.caption}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 bg-surface p-2 max-[620px]:grid-cols-1">
                  {stages.map((stage) => (
                    <details
                      key={stage.id}
                      className={`border border-border bg-surface ${
                        stage.status === "target" ? "border-dashed" : ""
                      }`}
                    >
                      <summary className="cursor-pointer px-3 py-2.5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
                        <span className="text-[13.5px] font-semibold tracking-[-.01em]">
                          {stage.label}
                        </span>{" "}
                        <span className="font-mono text-[9.5px] tracking-[.02em] text-ink-3">
                          {stage.sub}
                        </span>
                      </summary>
                      <p className="border-t border-border px-3 py-2 text-[12.5px] leading-[1.55] text-ink-2">
                        {stage.detail}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {wanted ? (
        <FlowBoundary>
          <div className="mb-3.5 h-[820px] border border-border bg-surface max-[620px]:h-[460px]">
            <PipelineFlow onReady={onReady} />
          </div>
        </FlowBoundary>
      ) : null}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11.5px] leading-[1.5] text-ink-3">
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-3.5 border border-ink-3 bg-surface"
          />
          <span>Built slice: code in the Cloud worktree</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-3.5 border border-dashed border-border-2 bg-surface"
          />
          <span>Target design</span>
        </span>
      </div>
      <p className="mb-0 mt-3 border-t border-border pt-3.5 text-[13px] leading-[1.6] text-ink-3">
        Built marks code in the noesora-cloud worktree. It does not mean a hosted deployment or an
        Atlas index exists. Phase 2 paths are target designs. The organization registry still uses
        PostgreSQL.
      </p>
    </div>
  );
}
