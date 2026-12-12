"use client";

import { Library } from "lucide-react";
import type { CircuitPreset } from "../../lib/circuits/presets";

type CircuitPresetSelectorProps = {
  presets: CircuitPreset[];
  selectedId: string | null;
  activeCustomTitle?: string;
  catalogCount?: number;
  onSelect: (presetId: string) => void;
  onOpenCatalog: () => void;
};

export default function CircuitPresetSelector({
  presets,
  selectedId,
  activeCustomTitle,
  catalogCount,
  onSelect,
  onOpenCatalog,
}: CircuitPresetSelectorProps) {
  return (
    <section
      className="rounded-xl border border-slate-800 bg-[#0F1626] px-3 py-2.5"
      aria-label="Circuit preset selector"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
          Curriculum circuit presets
        </p>
        {activeCustomTitle && (
          <span className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
            Library: {activeCustomTitle}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Select a circuit preset">
        {presets.map((preset) => {
          const selected = preset.id === selectedId;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(preset.id)}
              className={`rounded-lg border px-3 py-2 text-xs transition ${
                selected
                  ? "border-emerald-400 bg-emerald-500 text-slate-950 font-bold"
                  : "border-slate-700 bg-slate-800 text-slate-300 hover:border-emerald-500/60 hover:text-emerald-300"
              }`}
            >
              {preset.title}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenCatalog}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 hover:text-emerald-200"
        >
          <Library className="h-3.5 w-3.5" />
          Browse All Circuits ({catalogCount && catalogCount > 0 ? catalogCount : "199+"})
        </button>
      </div>
    </section>
  );
}
