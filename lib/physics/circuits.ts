export type ParallelCircuitSolution = { branchCurrentsA: number[]; totalCurrentA: number; totalResistanceOhm: number; powerW: number };

export function ohmsLawCurrent(voltageV: number, resistanceOhm: number): number {
  if (!Number.isFinite(voltageV) || !Number.isFinite(resistanceOhm) || resistanceOhm <= 0) throw new Error("Voltage must be finite and resistance must be greater than 0");
  return voltageV / resistanceOhm;
}

export function solveParallelCircuit(voltageV: number, resistancesOhm: number[]): ParallelCircuitSolution {
  if (!Number.isFinite(voltageV) || voltageV < 0 || resistancesOhm.length === 0 || resistancesOhm.some(value => !Number.isFinite(value) || value <= 0)) throw new Error("Voltage must be non-negative and all resistances must be greater than 0");
  const branchCurrentsA = resistancesOhm.map(resistance => ohmsLawCurrent(voltageV, resistance));
  const totalCurrentA = branchCurrentsA.reduce((sum, current) => sum + current, 0);
  return { branchCurrentsA, totalCurrentA, totalResistanceOhm: totalCurrentA ? voltageV / totalCurrentA : Infinity, powerW: voltageV * totalCurrentA };
}

export function formatSI(value: number, unit: "Ω" | "A" | "V" | "W"): string {
  const magnitude = Math.abs(value);
  if (unit === "Ω" && magnitude >= 1e3) return `${Number((value / 1e3).toPrecision(4))} kΩ`;
  if (unit === "Ω" && magnitude > 0 && magnitude < 1) return `${Number((value * 1e3).toPrecision(4))} mΩ`;
  if ((unit === "A" || unit === "V") && magnitude > 0 && magnitude < 1) return `${Number((value * 1e3).toPrecision(4))} m${unit}`;
  return `${Number(value.toPrecision(4))} ${unit}`;
}
