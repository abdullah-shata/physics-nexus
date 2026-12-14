export type WaveMode = "superposition" | "standing" | "packet";

export type WaveChartPoint = {
  x: number;
  primary: number;
  secondary: number;
  resultant: number;
};

export type WaveDerivedValues = {
  f1Hz: number;
  f2Hz: number;
  wavelength1: number;
  waveNumberK: number;
  angularFreqW: number;
  phaseVelocity: number;
  groupVelocity: number;
  phaseRad: number;
};

export function quantumEnergyEv(harmonic: number, wellWidthMeters = 1e-9, particleMassKg = 9.1093837e-31): number {
  if (!Number.isFinite(harmonic) || harmonic < 1 || !Number.isFinite(wellWidthMeters) || wellWidthMeters <= 0 || !Number.isFinite(particleMassKg) || particleMassKg <= 0) return 0;
  const h = 6.62607015e-34;
  const joules = (harmonic * harmonic * h * h) / (8 * particleMassKg * wellWidthMeters * wellWidthMeters);
  return joules / 1.602176634e-19;
}

export function deriveWaveValues(
  mediumSpeed: number,
  freq1: number,
  freq2: number,
  phaseDeg: number,
  dispersionFactor: number,
): WaveDerivedValues {
  if (![mediumSpeed, freq1, freq2, phaseDeg, dispersionFactor].every(Number.isFinite) || mediumSpeed <= 0 || freq1 <= 0 || freq2 <= 0) return { f1Hz: 0, f2Hz: 0, wavelength1: 0, waveNumberK: 0, angularFreqW: 0, phaseVelocity: 0, groupVelocity: 0, phaseRad: Number.isFinite(phaseDeg) ? (phaseDeg * Math.PI) / 180 : 0 };
  const f1Hz = freq1 * 100;
  const f2Hz = freq2 * 100;
  const wavelength1 = mediumSpeed / f1Hz;
  const waveNumberK = (2 * Math.PI) / wavelength1;
  const angularFreqW = 2 * Math.PI * f1Hz;
  const phaseVelocity = angularFreqW / waveNumberK;
  const groupVelocity = phaseVelocity * dispersionFactor;
  const phaseRad = (phaseDeg * Math.PI) / 180;
  return { f1Hz, f2Hz, wavelength1, waveNumberK, angularFreqW, phaseVelocity, groupVelocity, phaseRad };
}

export function generateWaveChartData(
  mode: WaveMode,
  mediumSpeed: number,
  freq1: number,
  amp1: number,
  freq2: number,
  amp2: number,
  phaseDeg: number,
  harmonic: number,
  quantumView: boolean,
  elapsedSeconds = 0,
): WaveChartPoint[] {
  const points: WaveChartPoint[] = [];
  const pointCount = mode === "packet" ? 121 : 101;
  if (![mediumSpeed, freq1, amp1, freq2, amp2, phaseDeg, harmonic, elapsedSeconds].every(Number.isFinite)
    || (mode !== "standing" && (mediumSpeed <= 0 || freq1 <= 0))
    || (mode === "standing" && harmonic < 1)) {
    return Array.from({ length: pointCount }, (_, x) => ({ x, primary: 0, secondary: 0, resultant: 0 }));
  }
  const phaseRad = (phaseDeg * Math.PI) / 180;
  const visualTime = elapsedSeconds * 0.01;
  const f2Hz = freq2 * 100;
  const wavelength1 = mediumSpeed / (freq1 * 100);
  const waveNumberK = (2 * Math.PI) / wavelength1;
  if (mode === "superposition") {
    for (let x = 0; x <= 100; x += 1) {
      const spatialX = x * 0.04;
      const y1 = amp1 * Math.sin(waveNumberK * spatialX - 2 * Math.PI * freq1 * 100 * visualTime);
      const y2 = amp2 * Math.sin(((2 * Math.PI * f2Hz) / mediumSpeed) * spatialX - 2 * Math.PI * f2Hz * visualTime + phaseRad);
      points.push({
        x,
        primary: Number(y1.toFixed(2)),
        secondary: Number(y2.toFixed(2)),
        resultant: Number((y1 + y2).toFixed(2)),
      });
    }
  } else if (mode === "standing") {
    for (let x = 0; x <= 100; x += 1) {
      const normX = x / 100;
      const psi = Math.sin(harmonic * Math.PI * normX);
      if (quantumView) {
        const probDensity = 2 * Math.pow(psi, 2);
        points.push({
          x,
          primary: Number(probDensity.toFixed(2)),
          secondary: 0,
          resultant: Number(psi.toFixed(2)),
        });
      } else {
        const env = amp1 * 1.6 * psi * Math.cos(2 * Math.PI * Math.max(1, mediumSpeed) * visualTime);
        points.push({
          x,
          primary: Number(env.toFixed(2)),
          secondary: Number((-env).toFixed(2)),
          resultant: 0,
        });
      }
    }
  } else {
    for (let x = 0; x <= 120; x += 1) {
      const pos = (x - 60) * 0.12;
      const envelope = amp1 * 1.8 * Math.exp(-0.18 * pos * pos);
      const carrier = envelope * Math.cos(freq1 * 1.8 * pos - 2 * Math.PI * freq1 * 100 * visualTime);
      points.push({
        x,
        primary: Number(carrier.toFixed(2)),
        secondary: Number(envelope.toFixed(2)),
        resultant: Number((-envelope).toFixed(2)),
      });
    }
  }
  return points;
}
