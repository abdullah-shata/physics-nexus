"use client";

import { Calculator } from "lucide-react";
import type { CircuitPreset } from "../../lib/circuits/presets";

export default function CircuitTheoryCard({ preset }: { preset: CircuitPreset }) {
  return (
    <section className="rounded-xl border border-slate-800 bg-[#0F1626] p-4" aria-labelledby="theory-heading">
      <div className="mb-3 flex items-center gap-2">
        <Calculator className="h-4 w-4 text-emerald-400" />
        <h2 id="theory-heading" className="text-sm font-bold text-white">
          Theory Reference
        </h2>
      </div>
      <p className="mb-3 text-xs leading-5 text-slate-400">{preset.description}</p>
      <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
          Formula
        </p>
        <p className="mt-1 font-mono text-sm font-bold text-white">{preset.theory.formula}</p>
      </div>
      <dl className="mt-3 space-y-3 text-xs">
        <div>
          <dt className="font-bold text-slate-300">Reference conditions</dt>
          <dd className="mt-1 leading-5 text-slate-400">{preset.theory.referenceConditions}</dd>
        </div>
        <div>
          <dt className="font-bold text-slate-300">Expected result</dt>
          <dd className="mt-1 leading-5 text-slate-400">{preset.theory.expectation}</dd>
        </div>
      </dl>
      <p className="mt-3 border-t border-slate-800 pt-3 text-[11px] leading-4 text-amber-300/90">
        This is a formula-based reference, not a live meter reading from the external simulator.
      </p>
    </section>
  );
}
