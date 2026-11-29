"use client";

import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import type { CircuitPreset } from "../../lib/circuits/presets";

type CircuitGuidePanelProps = {
  preset: CircuitPreset;
  stepIndex: number;
  onPrevious: () => void;
  onNext: () => void;
  onReset: () => void;
};

export default function CircuitGuidePanel({
  preset,
  stepIndex,
  onPrevious,
  onNext,
  onReset,
}: CircuitGuidePanelProps) {
  const step = preset.guideSteps[stepIndex];
  const progress = ((stepIndex + 1) / preset.guideSteps.length) * 100;

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0F1626] p-4" aria-labelledby="guide-heading">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="guide-heading" className="text-sm font-bold text-white">
          Student Guide
        </h2>
        <span className="text-[11px] text-slate-400">
          Step {stepIndex + 1} of {preset.guideSteps.length}
        </span>
      </div>
      <div className="mb-4 h-1 overflow-hidden rounded-full bg-slate-800" aria-hidden="true">
        <div className="h-full bg-emerald-400 transition-all" style={{ width: `${progress}%` }} />
      </div>
      <div aria-live="polite">
        <p className="text-xs font-bold text-emerald-300">{step.title}</p>
        <p className="mt-2 text-xs leading-5 text-slate-300">{step.instruction}</p>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onPrevious}
          disabled={stepIndex === 0}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-2 text-xs text-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Previous
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs text-slate-400 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={stepIndex === preset.guideSteps.length - 1}
          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-2 text-xs font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}
