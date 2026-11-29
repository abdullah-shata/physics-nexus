"use client";

import type { CircuitPreset } from "../../lib/circuits/presets";

type CircuitPresetSelectorProps = {
  presets: CircuitPreset[];
  selectedId: string;
  onSelect: (presetId: string) => void;
};

export default function CircuitPresetSelector({
  presets,
  selectedId,
  onSelect,
}: CircuitPresetSelectorProps) {
  return (
    <section
      className="rounded-xl border border-slate-800 bg-[#0F1626] px-3 py-2.5"
      aria-label="Circuit preset selector"
    >
      <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
        Curriculum circuit presets
      </p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Select a circuit preset">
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
      </div>
    </section>
  );
}
