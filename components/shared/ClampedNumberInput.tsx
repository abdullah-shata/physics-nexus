"use client";

import React, { useState } from "react";
import { clampToRange, normalizeNumericDraft } from "../../lib/numeric";

type ClampedNumberInputProps = {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  className?: string;
  "aria-label"?: string;
};

export default function ClampedNumberInput({
  value,
  min,
  max,
  step,
  onChange,
  className,
  "aria-label": ariaLabel,
}: ClampedNumberInputProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const commitAndClamp = () => {
    const trimmed = draft.trim();
    const parsed = trimmed === "" || trimmed === "-" || trimmed === "." || trimmed === "-." ? 0 : Number(trimmed);
    const clamped = clampToRange(parsed, min, max);
    setDraft(String(clamped));
    onChange(clamped);
  };

  return (
    <input
      type="number"
      aria-label={ariaLabel}
      min={min}
      max={max}
      step={step}
      value={isEditing ? draft : String(value)}
      onFocus={() => {
        setDraft(String(value));
        setIsEditing(true);
      }}
      onChange={(e) => {
        const raw = e.target.value;
        const cleaned = normalizeNumericDraft(raw);
        if (cleaned !== raw) {
          e.currentTarget.value = cleaned;
        }
        setDraft(cleaned);
        if (cleaned === "" || cleaned === "-" || cleaned === "." || cleaned === "-.") {
          return;
        }
        const parsed = Number(cleaned);
        if (Number.isFinite(parsed)) {
          onChange(parsed);
        }
      }}
      onBlur={() => {
        commitAndClamp();
        setIsEditing(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          commitAndClamp();
        }
      }}
      className={className}
    />
  );
}
