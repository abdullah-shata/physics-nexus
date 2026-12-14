"use client";

import { ArrowLeft, ArrowRight, BookOpen, RotateCcw } from "lucide-react";
import type { CircuitAnalysis } from "../../lib/circuits/theory";

type CircuitGuidePanelProps = {
  analysis: CircuitAnalysis;
  stepIndex: number;
  onPrevious: () => void;
  onNext: () => void;
  onReset: () => void;
};

export default function CircuitGuidePanel({
  analysis,
  stepIndex,
  onPrevious,
  onNext,
  onReset,
}: CircuitGuidePanelProps) {
  const safeIndex = Math.min(Math.max(0, stepIndex), Math.max(0, analysis.guideSteps.length - 1));
  const step = analysis.guideSteps[safeIndex];
  const progress =
    analysis.guideSteps.length > 0
      ? ((safeIndex + 1) / analysis.guideSteps.length) * 100
      : 100;

  return (
    <aside
      className="flex min-h-0 flex-col gap-3 overflow-y-auto rounded-xl border border-slate-800 bg-[#0F1626] p-4"
      aria-labelledby="guide-heading"
    >
      <section className="border-b border-slate-800 pb-3">
        <div className="mb-2 flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <h2 id="guide-heading" className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            Derivation &amp; Proof
          </h2>
        </div>
        <p className="text-xs font-semibold text-white">{analysis.governingLaw}</p>
        <ol className="mt-2 space-y-1.5 text-[11px] leading-4 text-slate-300">
          {analysis.derivationSteps.map((line, index) => (
            <li key={index} className="flex gap-1.5">
              <span className="font-mono text-[10px] font-bold text-emerald-400">
                {index + 1}.
              </span>
              <span>{line}</span>
            </li>
          ))}
        </ol>
      </section>

      {step && (
        <section>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-white">Lab Guide</h3>
            <span className="text-[11px] text-slate-400">
              Step {safeIndex + 1} of {analysis.guideSteps.length}
            </span>
          </div>
          <div className="mb-3 h-1 overflow-hidden rounded-full bg-slate-800" aria-hidden="true">
            <div className="h-full bg-emerald-400 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <div aria-live="polite">
            <p className="text-xs font-bold text-emerald-300">{step.title}</p>
            <p className="mt-1.5 text-[11px] leading-5 text-slate-300">{step.instruction}</p>
          </div>
          <div className="mt-3 flex items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={onPrevious}
              disabled={safeIndex === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2 py-1.5 text-[11px] text-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-3 w-3" />
              Prev
            </button>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] text-slate-400 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={safeIndex === analysis.guideSteps.length - 1}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2 py-1.5 text-[11px] font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </section>
      )}
    </aside>
  );
}
