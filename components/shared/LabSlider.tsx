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
};

const SLIDER_ACCENTS: Record<
  SliderAccent,
  { badge: string; inputClass: string }
> = {
  cyan: {
    badge: "text-cyan-300 border-cyan-500/25",
    inputClass: "accent-cyan-400",
  },
  emerald: {
    badge: "text-emerald-300 border-emerald-500/25",
    inputClass: "accent-emerald-400",
  },
  amber: {
    badge: "text-amber-300 border-amber-500/25",
    inputClass: "accent-amber-400",
  },
  purple: {
    badge: "text-purple-300 border-purple-500/25",
    inputClass: "accent-purple-400",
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
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={`nexus-slider w-full cursor-pointer ${styles.inputClass}`}
      />
    </div>
  );
}
