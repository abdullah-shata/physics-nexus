"use client";

import { Calculator } from "lucide-react";
import type { CircuitPreset } from "../../lib/circuits/presets";
import FormulaCard from "../shared/FormulaCard";

export default function CircuitTheoryCard({ preset }: { preset: CircuitPreset }) {
  return (
    <FormulaCard
      title="Theory Reference"
      headingId="theory-heading"
      accent="emerald"
      headerIcon={<Calculator className="h-4 w-4 text-emerald-400 shrink-0" />}
      primaryFormula={preset.theory.formula}
      secondaryFormula={preset.theory.secondaryFormula}
      symbols={preset.theory.symbols}
      description={preset.description}
      extraDeepDive={
        <div className="space-y-2.5 border-t border-slate-800/80 pt-2.5">
          <dl className="space-y-2 text-[11px]">
            <div>
              <dt className="font-bold text-slate-300">Reference conditions</dt>
              <dd className="mt-0.5 leading-4 text-slate-400">
                {preset.theory.referenceConditions}
              </dd>
            </div>
            <div>
              <dt className="font-bold text-slate-300">Expected result</dt>
              <dd className="mt-0.5 leading-4 text-slate-400">
                {preset.theory.expectation}
              </dd>
            </div>
          </dl>
          <p className="border-t border-slate-800 pt-2 text-[10px] leading-4 text-amber-300/90">
            This is a formula-based reference, not a live meter reading from the external simulator.
          </p>
        </div>
      }
    />
  );
}
