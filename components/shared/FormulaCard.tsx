"use client";

import React, { useState } from "react";
import { BookOpen, ChevronDown } from "lucide-react";

export type FormulaSymbol = {
  symbol: string;
  meaning: string;
};

export type FormulaAccent = "cyan" | "emerald" | "amber" | "purple";

type FormulaCardProps = {
  title: string;
  primaryFormula: string;
  secondaryFormula?: string;
  symbols: FormulaSymbol[];
  description: string;
  accent?: FormulaAccent;
  extraDeepDive?: React.ReactNode;
  headingId?: string;
  headerIcon?: React.ReactNode;
};

const ACCENT_MAP: Record<
  FormulaAccent,
  {
    headerText: string;
    badgeBorder: string;
    badgeBg: string;
    formulaText: string;
    symbolText: string;
    toggleHover: string;
  }
> = {
  cyan: {
    headerText: "text-cyan-400",
    badgeBorder: "border-cyan-500/25",
    badgeBg: "bg-cyan-500/5",
    formulaText: "text-cyan-300",
    symbolText: "text-cyan-300",
    toggleHover: "hover:border-cyan-500/40 hover:text-cyan-300",
  },
  emerald: {
    headerText: "text-emerald-400",
    badgeBorder: "border-emerald-500/25",
    badgeBg: "bg-emerald-500/5",
    formulaText: "text-emerald-300",
    symbolText: "text-emerald-300",
    toggleHover: "hover:border-emerald-500/40 hover:text-emerald-300",
  },
  amber: {
    headerText: "text-amber-400",
    badgeBorder: "border-amber-500/25",
    badgeBg: "bg-amber-500/5",
    formulaText: "text-amber-300",
    symbolText: "text-amber-300",
    toggleHover: "hover:border-amber-500/40 hover:text-amber-300",
  },
  purple: {
    headerText: "text-purple-400",
    badgeBorder: "border-purple-500/25",
    badgeBg: "bg-purple-500/5",
    formulaText: "text-amber-300",
    symbolText: "text-cyan-300",
    toggleHover: "hover:border-purple-500/40 hover:text-purple-300",
  },
};

export default function FormulaCard({
  title,
  primaryFormula,
  secondaryFormula,
  symbols,
  description,
  accent = "cyan",
  extraDeepDive,
  headingId,
  headerIcon,
}: FormulaCardProps) {
  const [expanded, setExpanded] = useState(false);
  const styles = ACCENT_MAP[accent];

  return (
    <section
      className="rounded-2xl border border-slate-800 bg-[#0F1626] p-4 flex flex-col gap-3"
      aria-labelledby={headingId}
    >
      <div className={`flex items-center gap-2 text-xs font-bold ${styles.headerText}`}>
        {headerIcon ?? <BookOpen className="w-4 h-4 shrink-0" />}
        <h2 id={headingId} className="truncate text-white">
          {title}
        </h2>
      </div>

      {/* Primary Formula Badge */}
      <div
        className={`rounded-xl border ${styles.badgeBorder} ${styles.badgeBg} px-3 py-2.5`}
      >
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
          Key Formula
        </p>
        <p className={`font-mono text-xs sm:text-sm font-bold break-words ${styles.formulaText}`}>
          {primaryFormula}
        </p>
      </div>

      {/* Compact Symbol Legend */}
      {symbols.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {symbols.map((item) => (
            <div
              key={`${item.symbol}-${item.meaning}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800/90 bg-[#0B0F19] px-2 py-1 text-[11px]"
            >
              <span className={`font-mono font-bold ${styles.symbolText}`}>
                {item.symbol}
              </span>
              <span className="text-slate-500">=</span>
              <span className="text-slate-300">{item.meaning}</span>
            </div>
          ))}
        </div>
      )}

      {/* Collapsible Deep Dive */}
      <div className="mt-auto pt-1">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className={`w-full flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B0F19]/80 px-3 py-1.5 text-[11px] font-semibold text-slate-300 transition cursor-pointer ${styles.toggleHover}`}
        >
          <span>{expanded ? "Hide Deep Dive" : "Deep Dive"}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </button>

        {expanded && (
          <div className="mt-2.5 space-y-2.5 rounded-xl border border-slate-800/80 bg-[#0B0F19]/90 p-3 text-xs">
            {secondaryFormula && (
              <div className="rounded-lg border border-slate-800 bg-[#0F1626] px-2.5 py-1.5 font-mono text-[11px] text-amber-300">
                {secondaryFormula}
              </div>
            )}
            <p className="text-[11px] leading-relaxed text-slate-300">
              {description}
            </p>
            {extraDeepDive}
          </div>
        )}
      </div>
    </section>
  );
}
