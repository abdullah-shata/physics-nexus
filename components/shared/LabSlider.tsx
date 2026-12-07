"use client";

import React from "react";

export type SliderAccent = "cyan" | "emerald" | "amber" | "purple";

type LabSliderProps = {
  label: React.ReactNode;
  valueDisplay: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  accent?: SliderAccent;
  validationMessage?: string;
};

const SLIDER_ACCENTS: Record<
  SliderAccent,
  { badge: string; inputClass: string }
> = {
  cyan: {
    badge: "text-cyan-300 border-cyan-500/25",
    inputClass: "focus:border-cyan-500",
  },
  emerald: {
    badge: "text-emerald-300 border-emerald-500/25",
    inputClass: "focus:border-emerald-500",
  },
  amber: {
    badge: "text-amber-300 border-amber-500/25",
    inputClass: "focus:border-amber-500",
  },
  purple: {
    badge: "text-purple-300 border-purple-500/25",
    inputClass: "focus:border-purple-500",
  },
};

export default function LabSlider({
  label,
  valueDisplay,
  min,
  max,
  step,
  value,
  onChange,
  accent = "cyan",
  validationMessage,
}: LabSliderProps) {
  const styles = SLIDER_ACCENTS[accent];

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-300 font-medium flex items-center gap-1.5">
          {label}
        </span>
        <span
          className={`rounded-md border bg-[#0B0F19] px-2 py-0.5 font-mono text-[11px] font-bold ${styles.badge}`}
        >
          {valueDisplay}
        </span>
      </div>
      {validationMessage && value <= 0 && <p className="text-[10px] text-rose-400">{validationMessage}</p>}
      <div className="flex items-center gap-2">
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => {
          const normalized = e.target.value.replace(/^(-?)0+(?=\d)/, "$1");
          onChange(normalized === "" || normalized === "-" ? 0 : Number(normalized));
        }}
        className={`w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-sm font-mono text-white outline-none ${styles.inputClass}`}
      />
      <span className="min-w-fit text-xs text-slate-400">{valueDisplay.replace(/^.*?\s(?=[^\s]+$)/, "")}</span>
      </div>
    </div>
  );
}
