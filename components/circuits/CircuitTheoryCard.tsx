"use client";

import { Calculator } from "lucide-react";
import type { CircuitAnalysis } from "../../lib/circuits/theory";
import FormulaCard from "../shared/FormulaCard";

export default function CircuitTheoryCard({ analysis }: { analysis: CircuitAnalysis }) {
  return (
    <div className="min-h-0 overflow-y-auto">
      <FormulaCard
        title="Theory & Law"
        headingId="theory-heading"
        accent="emerald"
        headerIcon={<Calculator className="h-4 w-4 shrink-0 text-emerald-400" />}
        primaryFormula={analysis.formula}
        secondaryFormula={analysis.secondaryFormula}
        symbols={analysis.symbols}
        description={analysis.description}
        extraDeepDive={
          <div className="space-y-2.5 border-t border-slate-800/80 pt-2.5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                {analysis.category}
              </p>
              <p className="mt-0.5 text-xs font-bold text-white">{analysis.title}</p>
              <p className="mt-1 text-[11px] font-medium text-emerald-300">
                {analysis.governingLaw}
              </p>
            </div>
            <dl className="space-y-2 text-[11px]">
              <div>
                <dt className="font-bold text-slate-300">Reference conditions</dt>
                <dd className="mt-0.5 leading-4 text-slate-400">
                  {analysis.referenceConditions}
                </dd>
              </div>
              <div>
                <dt className="font-bold text-slate-300">Expected result</dt>
                <dd className="mt-0.5 leading-4 text-slate-400">
                  {analysis.expectation}
                </dd>
              </div>
            </dl>
          </div>
        }
      />
    </div>
  );
}
