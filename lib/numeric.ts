export function normalizeNumericDraft(raw: string): string {
  return raw.replace(/^(-?)0+(?=\d)/, "$1");
}

export function clampToRange(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}
