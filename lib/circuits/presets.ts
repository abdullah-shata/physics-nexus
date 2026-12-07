export type CircuitGuideStep = {
  title: string;
  instruction: string;
};

export type CircuitTheory = {
  formula: string;
  secondaryFormula?: string;
  symbols: { symbol: string; meaning: string }[];
  referenceConditions: string;
  expectation: string;
};

export type CircuitPreset = {
  id: string;
  title: string;
  url: string;
  description: string;
  theory: CircuitTheory;
  guideSteps: CircuitGuideStep[];
};

export const circuitPresets: CircuitPreset[] = [
  {
    id: "ohms-law",
    title: "Ohm's Law",
    url: "https://www.falstad.com/circuit/circuitjs.html?startCircuit=ohms.txt",
    description: "Explore the relationship between voltage, current, and resistance.",
    theory: {
      formula: "I = V / R",
      symbols: [
        { symbol: "I", meaning: "Current (A)" },
        { symbol: "V", meaning: "Voltage (V)" },
        { symbol: "R", meaning: "Resistance (Ω)" },
      ],
      referenceConditions:
        "Reference example: a 5 V DC source with 100 Ω and 1 kΩ resistor branches.",
      expectation:
        "I = V/R predicts 50 mA through 100 Ω and 5 mA through 1 kΩ. At fixed voltage, increasing resistance decreases current.",
    },
    guideSteps: [
      {
        title: "Observe the source",
        instruction:
          "In the circuit canvas, identify the voltage-source symbol and note that the circuit uses a DC source.",
      },
      {
        title: "Probe voltage",
        instruction:
          "Select Probe in the circuit canvas and click a node or component to inspect its voltage.",
      },
      {
        title: "Probe current",
        instruction:
          "Inspect the solved branch-current readout in the workspace while the simulation is running.",
      },
      {
        title: "Change resistance",
        instruction:
          "Change a resistor value in Properties while keeping the source setting fixed, then compare the current trend.",
      },
    ],
  },
  {
    id: "voltage-divider",
    title: "Voltage Divider",
    url: "https://www.falstad.com/circuit/circuitjs.html?startCircuit=voltdivide.txt",
    description: "Use two series resistors to distribute a source voltage.",
    theory: {
      formula: "Vout = Vin × R2 / (R1 + R2)",
      symbols: [
        { symbol: "Vout", meaning: "Output voltage (V)" },
        { symbol: "Vin", meaning: "Source voltage (V)" },
        { symbol: "R1, R2", meaning: "Series resistors (Ω)" },
      ],
      referenceConditions:
        "Reference example: a 10 V source and equal 10 kΩ divider resistors.",
      expectation:
        "Equal 10 kΩ resistors predict a 5 V midpoint. The four-resistor ladder also shows 7.5 V, 5 V, and 2.5 V taps.",
    },
    guideSteps: [
      {
        title: "Identify the divider",
        instruction:
          "In the circuit canvas, identify Vin, R1, R2, the series path, and the node used for Vout.",
      },
      {
        title: "Probe both voltages",
        instruction:
          "Choose Outputs and Labels → Add Voltmeter/Scope Probe, then read Vin and the output node relative to ground.",
      },
      {
        title: "Probe divider current",
        instruction:
          "Choose Outputs and Labels → Add Ammeter and place it in series with a divider branch to read branch current.",
      },
      {
        title: "Compare the node",
        instruction:
          "Keep the resistor values fixed while observing the relationship between the input and output voltages.",
      },
      {
        title: "Change R1 or R2",
        instruction:
          "Change a resistor value in Properties, then observe how Vout changes relative to Vin while the source setting remains fixed.",
      },
    ],
  },
  {
    id: "capacitor",
    title: "Capacitor",
    url: "https://www.falstad.com/circuit/circuitjs.html?startCircuit=cap.txt",
    description: "Observe capacitor charging and the RC time response.",
    theory: {
      formula: "τ = R · C",
      secondaryFormula: "V_C(t) = Vs × (1 - e^(-t/τ))",
      symbols: [
        { symbol: "τ", meaning: "Time constant (s)" },
        { symbol: "R", meaning: "Resistance (Ω)" },
        { symbol: "C", meaning: "Capacitance (F)" },
        { symbol: "Vs", meaning: "Source voltage (V)" },
      ],
      referenceConditions:
        "Reference example: R = 100 Ω and C = 200 µF, giving τ = RC = 20 ms.",
      expectation:
        "After one time constant (20 ms), ideal charging reaches about 63.2% of the source voltage; increasing R or C makes the response slower.",
    },
    guideSteps: [
      {
        title: "Find the switch",
        instruction:
          "In the circuit canvas, locate the capacitor and identify the path used for its charging response.",
      },
      {
        title: "Activate the circuit",
        instruction:
          "Enter valid component values and press Play to allow simulation time to progress.",
      },
      {
        title: "Probe capacitor voltage",
        instruction:
          "Use the Probe tool to inspect capacitor voltage, or read the solved current in the workspace.",
      },
      {
        title: "Change R or C",
        instruction:
          "Change the resistor or capacitor value in Properties and repeat the step to compare how quickly voltage approaches the source voltage.",
      },
    ],
  },
  {
    id: "wheatstone",
    title: "Wheatstone Bridge",
    url: "https://www.falstad.com/circuit/circuitjs.html?startCircuit=wheatstone.txt",
    description: "Compare two voltage-divider branches and find bridge balance.",
    theory: {
      formula: "R1 / R2 = R3 / R4",
      symbols: [
        { symbol: "R1, R2", meaning: "Left arm ratio (Ω)" },
        { symbol: "R3, R4", meaning: "Right arm ratio (Ω)" },
      ],
      referenceConditions:
        "Reference example: 200 Ω / 100 Ω = 400 Ω / 200 Ω = 2.",
      expectation:
        "The default bridge is balanced; its detector current is 0 A. Changing an arm produces a nonzero detector reading.",
    },
    guideSteps: [
      {
        title: "Identify the branches",
        instruction:
          "In the circuit canvas, identify the two resistor divider branches and the two detector nodes.",
      },
      {
        title: "Probe branch voltages",
        instruction:
          "Use the Probe tool to compare the two detector-side node voltages.",
      },
      {
        title: "Probe bridge current",
        instruction:
          "Read the detector branch current in the workspace; a balanced bridge reads 0 A.",
      },
      {
        title: "Observe imbalance",
        instruction:
          "Compare the difference between the two node voltages; it indicates bridge imbalance.",
      },
      {
        title: "Adjust a resistor",
        instruction:
          "Change a bridge resistor in Properties and approach balance by making the detector-node voltages equal.",
      },
    ],
  },
  {
    id: "lrc",
    title: "LRC Circuit",
    url: "https://www.falstad.com/circuit/circuitjs.html?startCircuit=lrc.txt",
    description: "Investigate AC response and resonance in a series RLC circuit.",
    theory: {
      formula: "f₀ = 1 / (2π√(LC))",
      symbols: [
        { symbol: "f₀", meaning: "Resonance freq (Hz)" },
        { symbol: "L", meaning: "Inductance (H)" },
        { symbol: "C", meaning: "Capacitance (F)" },
      ],
      referenceConditions:
        "Reference example: L = 1 H and C = 15 µF, predicting f₀ ≈ 41.1 Hz.",
      expectation:
        "The response peaks near the displayed 41.094 Hz resonance. Moving away from f₀ lowers the response; resistance affects peak sharpness.",
    },
    guideSteps: [
      {
        title: "Identify R, L, and C",
        instruction:
          "In the circuit canvas, locate the resistor, inductor, capacitor, and source in the series circuit.",
      },
      {
        title: "Measure voltage",
        instruction:
          "Use the Probe tool to compare the source and selected component voltages.",
      },
      {
        title: "Trace current",
        instruction:
          "Observe the solved current in the workspace as source frequency changes.",
      },
      {
        title: "Vary frequency",
        instruction:
          "Change the source frequency in Properties and compare the current response near the predicted resonance.",
      },
    ],
  },
];

export function getPresetById(id: string): CircuitPreset {
  const preset = circuitPresets.find((candidate) => candidate.id === id);
  if (!preset) {
    throw new Error(`Unknown circuit preset id: ${id}`);
  }
  return preset;
}

export type CircuitLabSelection = {
  selectedPresetId: string;
  guideStepIndex: number;
};

export function selectCircuitPreset(
  current: CircuitLabSelection,
  nextPresetId: string,
): CircuitLabSelection {
  const preset = getPresetById(nextPresetId);
  return {
    ...current,
    selectedPresetId: preset.id,
    guideStepIndex: resetGuideStep(),
  };
}

export function moveGuideStep(currentStep: number, direction: -1 | 1, stepCount: number): number {
  if (stepCount <= 0) return 0;
  const clampedStep = Math.min(stepCount - 1, Math.max(0, currentStep));
  return Math.min(stepCount - 1, Math.max(0, clampedStep + direction));
}

export function resetGuideStep(): number {
  return 0;
}

export type SimulatorFrameStatus = "loading" | "ready" | "slow";
export type SimulatorFrameEvent = "load" | "timeout" | "retry";

export function getSimulatorFrameStatus(
  currentStatus: SimulatorFrameStatus,
  event: SimulatorFrameEvent,
): SimulatorFrameStatus {
  switch (event) {
    case "load":
      return "ready";
    case "timeout":
      return currentStatus === "loading" ? "slow" : currentStatus;
    case "retry":
      return "loading";
    default:
      throw new Error(`Unsupported simulator frame event: ${event}`);
  }
}
