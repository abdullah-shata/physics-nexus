import type { CircuitCatalogItem } from "./catalog";
import type { CircuitGuideStep, CircuitPreset } from "./presets";

export type CircuitAnalysis = {
  title: string;
  category: string;
  governingLaw: string;
  formula: string;
  secondaryFormula?: string;
  symbols: { symbol: string; meaning: string }[];
  description: string;
  derivationSteps: string[];
  referenceConditions: string;
  expectation: string;
  guideSteps: CircuitGuideStep[];
};

const PRESET_DERIVATIONS: Record<string, { governingLaw: string; derivationSteps: string[] }> = {
  "ohms-law": {
    governingLaw: "Ohm's Law & Kirchhoff's Current Law (KCL)",
    derivationSteps: [
      "From microscopic charge transport, current density J = σE is proportional to the electric field E = V / L across a uniform conductor of length L.",
      "Integrating across cross-sectional area A yields I = (σA / L) · V = V / R, where R = L / (σA) is the electrical resistance.",
      "For parallel branches connected across the same voltage source V, KCL gives total current I_total = V/R₁ + V/R₂.",
    ],
  },
  "voltage-divider": {
    governingLaw: "Kirchhoff's Voltage Law (KVL) & Series Voltage Division",
    derivationSteps: [
      "Because R₁ and R₂ are in series, the same current I flows through both resistors: R_eq = R₁ + R₂.",
      "By Ohm's Law, the loop current is I = V_in / (R₁ + R₂).",
      "Applying Ohm's Law across R₂ gives V_out = I · R₂ = V_in · R₂ / (R₁ + R₂).",
    ],
  },
  capacitor: {
    governingLaw: "First-Order RC Transient Differential Equation",
    derivationSteps: [
      "Applying KVL around the charging loop gives V_s = I(t)·R + V_C(t), where I(t) = C · dV_C/dt.",
      "Rearranging yields the first-order ODE: RC · (dV_C/dt) + V_C = V_s, with time constant τ = RC.",
      "Solving with initial condition V_C(0) = 0 gives V_C(t) = V_s · (1 - e^(-t/τ)); at t = τ, V_C = 0.632 V_s.",
    ],
  },
  wheatstone: {
    governingLaw: "Bridge Equilibrium & Differential Voltage Division",
    derivationSteps: [
      "The left divider sets node A potential V_A = V_in · R₂ / (R₁ + R₂); the right divider sets V_B = V_in · R₄ / (R₃ + R₄).",
      "The detector current is zero when V_A = V_B, which requires R₂ / (R₁ + R₂) = R₄ / (R₃ + R₄).",
      "Cross-multiplying and canceling R₂R₄ yields the balance condition R₁ / R₂ = R₃ / R₄.",
    ],
  },
  lrc: {
    governingLaw: "AC Phasor Impedance & Series RLC Resonance",
    derivationSteps: [
      "In sinusoidal steady state at angular frequency ω = 2πf, inductive reactance is X_L = ωL and capacitive reactance is X_C = 1 / (ωC).",
      "Total series impedance magnitude is Z = √(R² + (X_L - X_C)²), giving current amplitude I = V / Z.",
      "Resonance occurs when reactive impedances cancel (X_L = X_C): ω₀L = 1/(ω₀C) ⇒ f₀ = 1 / (2π√(LC)).",
    ],
  },
};

type TheoryTemplate = Omit<CircuitAnalysis, "title" | "category">;

function makeGuideSteps(focus: string, action: string): CircuitGuideStep[] {
  return [
    {
      title: "Inspect topology",
      instruction: `Identify the power source, ground reference, and primary ${focus} elements on the canvas.`,
    },
    {
      title: "Measure response",
      instruction: `Use the Draw Component menu to add a Scope / Probe on key nodes and observe waveforms while running.`,
    },
    {
      title: "Test parameter sensitivity",
      instruction: action,
    },
  ];
}

const SPECIFIC_RULES: Array<{ test: RegExp; build: (item: CircuitCatalogItem) => TheoryTemplate }> = [
  {
    test: /555monostable|monostable/i,
    build: () => ({
      governingLaw: "555 Timer Monostable RC Timing",
      formula: "T = 1.1 · R · C",
      secondaryFormula: "V_C(t) = V_CC · (1 - e^(-t/RC))",
      symbols: [
        { symbol: "T", meaning: "Output pulse width (s)" },
        { symbol: "R", meaning: "Timing resistor (Ω)" },
        { symbol: "C", meaning: "Timing capacitor (F)" },
      ],
      description: "One-shot pulse generator triggered when the input falls below V_CC / 3.",
      derivationSteps: [
        "Triggering sets the internal SR flip-flop HIGH and releases the discharge transistor, letting C charge through R toward V_CC.",
        "The threshold comparator trips when V_C(t) = (2/3)V_CC: (2/3) = 1 - e^(-T/RC) ⇒ e^(-T/RC) = 1/3.",
        "Taking the natural logarithm gives T = RC · ln(3) ≈ 1.0986 RC ≈ 1.1 RC.",
      ],
      referenceConditions: "Internal comparator thresholds are fixed at (1/3)V_CC and (2/3)V_CC.",
      expectation: "Each trigger pulse produces a single output pulse of duration T = 1.1 RC independent of V_CC.",
      guideSteps: makeGuideSteps("555 timing RC", "Adjust R or C or toggle the trigger switch to verify the pulse width scales linearly with RC."),
    }),
  },
  {
    test: /555square|555lowduty|555saw|555/i,
    build: () => ({
      governingLaw: "555 Timer Astable Oscillation & RC Charge/Discharge",
      formula: "f = 1.44 / ((R₁ + 2R₂) · C)",
      secondaryFormula: "T = 0.693 · (R₁ + 2R₂) · C",
      symbols: [
        { symbol: "f", meaning: "Oscillation frequency (Hz)" },
        { symbol: "R₁, R₂", meaning: "Charge & discharge resistors (Ω)" },
        { symbol: "C", meaning: "Timing capacitor (F)" },
      ],
      description: "Free-running relaxation oscillator cycling between (1/3)V_CC and (2/3)V_CC.",
      derivationSteps: [
        "Charging from (1/3)V_CC to (2/3)V_CC through (R₁ + R₂) satisfies (1/3)V_CC = (2/3)V_CC · e^(-t_H / ((R₁+R₂)C)) ⇒ t_H = ln(2)(R₁ + R₂)C.",
        "Discharging from (2/3)V_CC to (1/3)V_CC through R₂ alone gives t_L = ln(2) R₂ C ≈ 0.693 R₂ C.",
        "Summing t_H + t_L gives total period T = 0.693(R₁ + 2R₂)C and f = 1/T ≈ 1.44 / ((R₁ + 2R₂)C).",
      ],
      referenceConditions: "Capacitor oscillates continuously between 1/3 and 2/3 of supply voltage.",
      expectation: "Output duty cycle is (R₁ + R₂) / (R₁ + 2R₂) > 50%, and frequency scales inversely with C.",
      guideSteps: makeGuideSteps("555 astable RC", "Use Sim Speed or edit R₂/C to observe the capacitor sawtooth wave between V_CC/3 and 2V_CC/3."),
    }),
  },
  {
    test: /amp-invert/i,
    build: () => ({
      governingLaw: "Op-Amp Golden Rules (Virtual Ground & KCL)",
      formula: "A_v = V_out / V_in = -R_f / R_in",
      symbols: [
        { symbol: "A_v", meaning: "Closed-loop voltage gain" },
        { symbol: "R_f", meaning: "Feedback resistor (Ω)" },
        { symbol: "R_in", meaning: "Input resistor (Ω)" },
      ],
      description: "Negative-feedback inverting amplifier with virtual ground at the inverting node.",
      derivationSteps: [
        "With the non-inverting input grounded (V₊ = 0) and negative feedback active, the virtual short enforces V₋ ≈ V₊ = 0 V.",
        "Because ideal op-amp input current is zero, KCL at the inverting node gives (V_in - 0)/R_in + (V_out - 0)/R_f = 0.",
        "Solving for V_out yields V_out = -(R_f / R_in) · V_in.",
      ],
      referenceConditions: "Ideal op-amp in linear region (|V_out| < V_sat).",
      expectation: "Output is 180° out of phase with input and scaled by R_f / R_in.",
      guideSteps: makeGuideSteps("inverting op-amp", "Double-click R_f or R_in to change the gain ratio and verify V_out = -(R_f/R_in)V_in."),
    }),
  },
  {
    test: /amp-noninvert|amp-follower/i,
    build: () => ({
      governingLaw: "Op-Amp Golden Rules (Negative Feedback Voltage Follower)",
      formula: "A_v = V_out / V_in = 1 + R_f / R_g",
      symbols: [
        { symbol: "A_v", meaning: "Non-inverting gain (≥ 1)" },
        { symbol: "R_f", meaning: "Feedback resistor (Ω)" },
        { symbol: "R_g", meaning: "Ground-leg resistor (Ω)" },
      ],
      description: "High-input-impedance amplifier preserving input phase.",
      derivationSteps: [
        "Negative feedback forces V₋ = V₊ = V_in.",
        "The feedback network R_f, R_g forms an unloaded voltage divider: V₋ = V_out · R_g / (R_f + R_g).",
        "Setting V₋ = V_in gives V_out / V_in = (R_f + R_g) / R_g = 1 + R_f / R_g (or 1 for a unity follower).",
      ],
      referenceConditions: "Linear operation within supply rails.",
      expectation: "Output remains in phase with input with gain ≥ 1.",
      guideSteps: makeGuideSteps("non-inverting op-amp", "Compare V_in and V_out with a Scope Probe to verify in-phase amplification."),
    }),
  },
  {
    test: /amp-integ/i,
    build: () => ({
      governingLaw: "Op-Amp Virtual Ground & Capacitor Current-Voltage Law",
      formula: "V_out(t) = -(1 / RC) ∫ V_in(t) dt",
      symbols: [
        { symbol: "R", meaning: "Input resistor (Ω)" },
        { symbol: "C", meaning: "Feedback capacitor (F)" },
      ],
      description: "Active integrator converting input voltage into output ramp/integral.",
      derivationSteps: [
        "Virtual ground holds V₋ = 0, so input current is I_in = V_in / R.",
        "By KCL, all input current charges feedback capacitor C: I_in = -C · (dV_out / dt).",
        "Integrating both sides gives V_out(t) = -(1 / RC) ∫ V_in(t) dt.",
      ],
      referenceConditions: "Constant or periodic V_in below saturation.",
      expectation: "A square-wave input integrates into a triangle-wave output.",
      guideSteps: makeGuideSteps("integrator RC", "Observe how the output slope dV_out/dt equals -V_in/(RC)."),
    }),
  },
  {
    test: /amp-dfdx/i,
    build: () => ({
      governingLaw: "Op-Amp Virtual Ground & Capacitive Differentiation",
      formula: "V_out(t) = -R · C · (dV_in / dt)",
      symbols: [
        { symbol: "R", meaning: "Feedback resistor (Ω)" },
        { symbol: "C", meaning: "Input capacitor (F)" },
      ],
      description: "Produces an output voltage proportional to the time derivative of the input.",
      derivationSteps: [
        "Virtual ground at V₋ = 0 places V_in directly across input capacitor C, giving I_in = C · dV_in/dt.",
        "This current flows through feedback resistor R, creating V_out = -I_in · R.",
        "Substituting I_in yields V_out(t) = -RC · dV_in/dt.",
      ],
      referenceConditions: "Time-varying input within op-amp bandwidth.",
      expectation: "A triangle-wave input differentiates into a square-wave output.",
      guideSteps: makeGuideSteps("differentiator", "Compare the input slope against the output amplitude."),
    }),
  },
  {
    test: /filt-hipass|filt-lopass|bandpass|notch|butter|twint|crossover|comb|ringing/i,
    build: (item) => ({
      governingLaw: "AC Transfer Function & Cutoff Frequency Analysis",
      formula: "f_c = 1 / (2π · R · C)",
      secondaryFormula: "|H(jω)| = |V_out / V_in|",
      symbols: [
        { symbol: "f_c", meaning: "−3 dB cutoff frequency (Hz)" },
        { symbol: "R", meaning: "Filter resistance (Ω)" },
        { symbol: "C", meaning: "Filter capacitance (F)" },
      ],
      description: `Frequency-selective network (${item.title}) shaping signal amplitude and phase across frequency.`,
      derivationSteps: [
        "Treating reactive components as complex impedances (Z_C = 1/(jωC), Z_L = jωL), voltage division gives H(jω) = Z_out / (Z_in + Z_out).",
        "At the −3 dB corner frequency ω_c = 2πf_c, resistive and reactive magnitudes are equal: R = 1/(ω_c C) ⇒ f_c = 1/(2πRC).",
        "Beyond f_c, a first-order filter rolls off at ±20 dB/decade (or 20n dB/decade for an n-pole filter).",
      ],
      referenceConditions: "Sinusoidal AC excitation in linear steady state.",
      expectation: "Passband signals transmit near unity while stopband frequencies are attenuated.",
      guideSteps: makeGuideSteps("filter R, L, C", "Vary the AC source frequency to observe passband vs. stopband attenuation."),
    }),
  },
  {
    test: /rectify|fullrect|voltdouble|volttriple|voltquad|dcrestoration|diodeclip|diodelimit/i,
    build: () => ({
      governingLaw: "Shockley Diode Conduction & Unidirectional Rectification",
      formula: "V_DC ≈ V_peak - V_f",
      secondaryFormula: "I_D = I_S (e^(V_D / (n V_T)) - 1)",
      symbols: [
        { symbol: "V_peak", meaning: "Peak AC input voltage (V)" },
        { symbol: "V_f", meaning: "Diode forward drop (≈ 0.7 V)" },
        { symbol: "V_T", meaning: "Thermal voltage (≈ 25.8 mV)" },
      ],
      description: "Converts bidirectional AC waveforms into unipolar DC or clamped voltage levels.",
      derivationSteps: [
        "When forward biased (V_D > V_f), exponential diode current rises sharply, clamping the drop near V_f ≈ 0.7 V.",
        "When reverse biased (V_D < 0), current drops to negligible reverse saturation current I_S, blocking conduction.",
        "With a smoothing capacitor C, discharge ripple ΔV ≈ I_load / (f · C) maintains nearly steady DC output.",
      ],
      referenceConditions: "AC source amplitude exceeding diode threshold V_f.",
      expectation: "Only the conducting half-cycles pass through, producing rectified or multiplied DC.",
      guideSteps: makeGuideSteps("diode & capacitor", "Probe input AC and output DC nodes to see the forward drop and ripple."),
    }),
  },
  {
    test: /zener/i,
    build: () => ({
      governingLaw: "Zener Reverse Breakdown Voltage Regulation",
      formula: "V_out = V_Z  (for I_Z ≥ I_Z,min)",
      symbols: [
        { symbol: "V_Z", meaning: "Zener breakdown voltage (V)" },
        { symbol: "I_Z", meaning: "Zener reverse current (A)" },
      ],
      description: "Clamps output voltage at V_Z in reverse breakdown despite supply or load variations.",
      derivationSteps: [
        "In reverse bias below V_Z, the diode blocks current and V_out follows the resistor divider.",
        "Once V_out reaches V_Z, avalanche/Zener breakdown holds V_out nearly constant at V_Z.",
        "Series resistor R_s absorbs excess voltage: I_s = (V_in - V_Z)/R_s = I_Z + I_load.",
      ],
      referenceConditions: "Input voltage V_in > V_Z with series current-limiting resistor.",
      expectation: "Output voltage remains clamped near V_Z across input fluctuations.",
      guideSteps: makeGuideSteps("Zener diode", "Adjust V_in or load resistance and verify V_out stays clamped at V_Z."),
    }),
  },
  {
    test: /thevenin|norton/i,
    build: () => ({
      governingLaw: "Thévenin & Norton Linear Network Equivalence",
      formula: "V_th = V_oc,   R_th = V_oc / I_sc",
      secondaryFormula: "I_N = V_th / R_th",
      symbols: [
        { symbol: "V_th", meaning: "Open-circuit Thévenin voltage (V)" },
        { symbol: "R_th", meaning: "Equivalent resistance (Ω)" },
        { symbol: "I_N", meaning: "Short-circuit Norton current (A)" },
      ],
      description: "Reduces any linear two-terminal network to a single source and series/parallel resistor.",
      derivationSteps: [
        "By linearity and superposition, terminal voltage is an affine function of load current: V = V_oc - R_th · I.",
        "Measuring open-circuit voltage (I = 0) yields V_th = V_oc.",
        "Shorting the terminals (V = 0) yields I_sc = V_th / R_th = I_N.",
      ],
      referenceConditions: "Linear resistors and independent/dependent sources.",
      expectation: "Load voltage and current match identically between the full network and its equivalent.",
      guideSteps: makeGuideSteps("equivalent network", "Compare load voltage across both the original network and its reduced equivalent."),
    }),
  },
  {
    test: /transformer|longdist/i,
    build: () => ({
      governingLaw: "Faraday's Law of Electromagnetic Induction",
      formula: "V₂ / V₁ = N₂ / N₁ = I₁ / I₂",
      symbols: [
        { symbol: "V₁, V₂", meaning: "Primary & secondary voltages (V)" },
        { symbol: "N₁, N₂", meaning: "Primary & secondary turns" },
      ],
      description: "Transfers AC power via shared magnetic flux Φ while scaling voltage and current.",
      derivationSteps: [
        "By Faraday's Law, the changing core flux Φ(t) induces v₁ = N₁ dΦ/dt and v₂ = N₂ dΦ/dt.",
        "Dividing the two expressions eliminates dΦ/dt, giving V₂ / V₁ = N₂ / N₁.",
        "By energy conservation (V₁I₁ ≈ V₂I₂), current scales inversely: I₂ / I₁ = N₁ / N₂.",
      ],
      referenceConditions: "Time-varying AC excitation on primary winding.",
      expectation: "Step-up or step-down voltage ratio matches the winding turns ratio.",
      guideSteps: makeGuideSteps("transformer windings", "Probe primary and secondary voltages to verify V₂/V₁ = N₂/N₁."),
    }),
  },
];

const CATEGORY_TEMPLATES: Record<string, (item: CircuitCatalogItem) => TheoryTemplate> = {
  Basics: (item) => ({
    governingLaw: "Ohm's Law & Kirchhoff's Circuit Laws (KVL / KCL)",
    formula: "V = I · R,   P = V · I",
    symbols: [
      { symbol: "V", meaning: "Potential difference (V)" },
      { symbol: "I", meaning: "Branch current (A)" },
      { symbol: "R", meaning: "Resistance / Impedance (Ω)" },
    ],
    description: `Fundamental DC/reactive behavior demonstrated by ${item.title}.`,
    derivationSteps: [
      "KCL requires the algebraic sum of currents entering any node to equal zero (∑ I_in = ∑ I_out).",
      "KVL requires the sum of potential rises and drops around any closed loop to equal zero (∑ V = 0).",
      "Combining KVL/KCL with component laws (V = IR, I = C dV/dt, V = L dI/dt) uniquely determines all node voltages.",
    ],
    referenceConditions: "Standard CircuitJS1 component defaults.",
    expectation: "Currents and node voltages satisfy KVL, KCL, and power balance.",
    guideSteps: makeGuideSteps("basic circuit", "Edit component values and observe how branch currents and node voltages respond."),
  }),
  "A/C Circuits": (item) => ({
    governingLaw: "Sinusoidal Phasor Analysis & Complex Impedance",
    formula: "Z = R + j(X_L - X_C)",
    secondaryFormula: "X_L = ωL,   X_C = 1 / (ωC)",
    symbols: [
      { symbol: "Z", meaning: "Complex impedance (Ω)" },
      { symbol: "ω", meaning: "Angular frequency 2πf (rad/s)" },
      { symbol: "X_L, X_C", meaning: "Inductive & capacitive reactances (Ω)" },
    ],
    description: `AC steady-state phase and amplitude response in ${item.title}.`,
    derivationSteps: [
      "Representing sinusoidal signals as phasors V(t) = Re{V₀ e^(jωt)} turns derivatives d/dt into multiplication by jω.",
      "Capacitor impedance becomes Z_C = 1/(jωC) (−90° phase shift) and inductor impedance becomes Z_L = jωL (+90° phase shift).",
      "Current phasor I = V / Z gives both amplitude |V|/|Z| and phase angle θ = -arctan((X_L - X_C)/R).",
    ],
    referenceConditions: "Sinusoidal AC source in steady state.",
    expectation: "Current leads voltage in capacitive circuits and lags voltage in inductive circuits.",
    guideSteps: makeGuideSteps("AC reactive", "Change source frequency and observe the phase shift and amplitude change."),
  }),
  "Passive Filters": (item) => SPECIFIC_RULES[6].build(item),
  "Active Filters": (item) => SPECIFIC_RULES[6].build(item),
  "Other Passive Circuits": (item) => ({
    governingLaw: "Kirchhoff's Laws & Energy Storage / Coupling",
    formula: "E_C = ½CV²,   E_L = ½LI²",
    symbols: [
      { symbol: "E_C", meaning: "Capacitor stored energy (J)" },
      { symbol: "E_L", meaning: "Inductor stored energy (J)" },
    ],
    description: `Passive network dynamics in ${item.title}.`,
    derivationSteps: [
      "Passive networks contain no external power gain; total dissipated plus stored energy equals source input energy.",
      "Integrating power P(t) = V(t)I(t) over time gives E_C = ½CV² for electric-field storage and E_L = ½LI² for magnetic-field storage.",
      "Switches, relays, and coupled LC branches redistribute energy according to KVL and KCL.",
    ],
    referenceConditions: "Passive R, L, C, transformer, or relay elements.",
    expectation: "Circuit behavior reflects conservation of energy and passive impedance coupling.",
    guideSteps: makeGuideSteps("passive network", "Toggle switches or adjust R/L/C values to inspect transient energy transfer."),
  }),
  Diodes: (item) => ({
    governingLaw: "Shockley Diode Equation & Piecewise-Linear Conduction",
    formula: "I_D = I_S (e^(V_D / (n V_T)) - 1)",
    symbols: [
      { symbol: "I_D", meaning: "Diode current (A)" },
      { symbol: "V_D", meaning: "Diode voltage (V)" },
      { symbol: "V_T", meaning: "Thermal voltage ≈ 25.8 mV" },
    ],
    description: `Nonlinear semiconductor conduction in ${item.title}.`,
    derivationSteps: [
      "Across a p-n junction, diffusion and drift currents balance at V_D = 0; forward bias lowers the potential barrier exponentially.",
      "For V_D > 0.6–0.7 V, current increases rapidly with minimal further rise in V_D (constant-voltage drop model).",
      "Under reverse bias (V_D < 0), the exponential term vanishes, leaving I_D ≈ -I_S ≈ 0.",
    ],
    referenceConditions: "Room temperature (T ≈ 300 K, V_T ≈ 25.8 mV).",
    expectation: "Diode conducts strongly in forward bias and blocks current in reverse bias.",
    guideSteps: makeGuideSteps("diode junction", "Observe forward voltage drop and clipped or rectified output waveforms."),
  }),
  "Op-Amps": (item) => ({
    governingLaw: "Operational Amplifier Golden Rules (High Open-Loop Gain)",
    formula: "V_out = A_OL · (V₊ - V₋)",
    secondaryFormula: "V₊ ≈ V₋  (with negative feedback)",
    symbols: [
      { symbol: "A_OL", meaning: "Open-loop gain (≫ 10⁴)" },
      { symbol: "V₊, V₋", meaning: "Non-inverting & inverting inputs (V)" },
    ],
    description: `Analog signal processing and feedback in ${item.title}.`,
    derivationSteps: [
      "With huge open-loop gain A_OL → ∞ and finite V_out, the differential input V₊ - V₋ = V_out / A_OL → 0 (virtual short).",
      "Ideal input impedance is infinite, so zero current enters either the V₊ or V₋ terminal.",
      "Applying KCL at the feedback node expresses V_out purely in terms of passive component ratios.",
    ],
    referenceConditions: "Op-amp powered within ± supply rails.",
    expectation: "Closed-loop behavior is governed by external feedback components rather than A_OL.",
    guideSteps: makeGuideSteps("op-amp feedback", "Probe V₊, V₋, and V_out to verify virtual-short tracking."),
  }),
  Transistors: (item) => ({
    governingLaw: "BJT / MOSFET Transconductance & Active Amplification",
    formula: "I_C = β · I_B   (BJT),   I_D = ½ k_n (V_GS - V_th)²   (MOSFET)",
    symbols: [
      { symbol: "β", meaning: "Current gain (I_C / I_B)" },
      { symbol: "V_GS", meaning: "Gate-to-source voltage (V)" },
      { symbol: "V_th", meaning: "MOSFET threshold voltage (V)" },
    ],
    description: `Current/voltage-controlled amplification and switching in ${item.title}.`,
    derivationSteps: [
      "Small input variations (ΔV_BE or ΔV_GS) modulate a larger collector/drain current via transconductance g_m = ∂I_out / ∂V_in.",
      "In the active/saturation region, output current flows through load resistor R_C (or R_D), yielding voltage gain A_v ≈ -g_m R_C.",
      "In cutoff or saturation/triode, the transistor acts as an open or closed electronic switch.",
    ],
    referenceConditions: "Proper DC biasing into active, saturation, or switching region.",
    expectation: "Small base/gate control signals produce amplified or switched output currents.",
    guideSteps: makeGuideSteps("transistor stage", "Inspect base/gate bias and observe collector/drain swing."),
  }),
  "555 Timer Chip": (item) => SPECIFIC_RULES[1].build(item),
  "Logic Families": (item) => ({
    governingLaw: "Boolean Switching Algebra & Transistor Logic Thresholds",
    formula: "V_OH > V_IH,   V_OL < V_IL",
    symbols: [
      { symbol: "V_OH, V_OL", meaning: "Output HIGH / LOW voltages (V)" },
      { symbol: "V_IH, V_IL", meaning: "Input HIGH / LOW thresholds (V)" },
    ],
    description: `Transistor-level digital gate implementation in ${item.title}.`,
    derivationSteps: [
      "Digital logic families map voltage bands (0–0.8 V = LOW, 2–5 V = HIGH) to binary states {0, 1}.",
      "Pull-up and pull-down transistor networks route the output to V_CC or GND based on input combinations.",
      "Noise margin NM_H = V_OH - V_IH and NM_L = V_IL - V_OL quantify immunity to signal noise.",
    ],
    referenceConditions: "Standard logic supply voltage (5 V TTL / CMOS).",
    expectation: "Output transitions cleanly between logic LOW and HIGH according to the gate truth table.",
    guideSteps: makeGuideSteps("logic gate", "Toggle the logic input switches and verify every row of the truth table."),
  }),
  "Combinational Logic": (item) => ({
    governingLaw: "Boolean Algebra & Combinational Truth Tables",
    formula: "Y = f(A, B, ...)",
    symbols: [
      { symbol: "A, B", meaning: "Binary logic inputs (0 or 1)" },
      { symbol: "Y", meaning: "Combinational output state" },
    ],
    description: `Memoryless Boolean logic function realized in ${item.title}.`,
    derivationSteps: [
      "Combinational outputs depend solely on the present combination of binary inputs.",
      "De Morgan's Laws (¬(A·B) = ¬A + ¬B) and sum-of-products expansion allow any truth table to be built from NAND/NOR/XOR gates.",
      "Propagation delay is the sum of gate delays along the critical input-to-output path.",
    ],
    referenceConditions: "Digital logic levels (HIGH / LOW).",
    expectation: "Output updates immediately to match the Boolean truth table for the current inputs.",
    guideSteps: makeGuideSteps("logic inputs", "Click the input logic switches to test all input combinations."),
  }),
  "Sequential Logic": (item) => ({
    governingLaw: "Clocked State Transitions & Bistable Feedback",
    formula: "Q(t + 1) = f(Q(t), Inputs, CLK)",
    symbols: [
      { symbol: "Q(t)", meaning: "Current stored bit state" },
      { symbol: "CLK", meaning: "Clock trigger edge" },
    ],
    description: `State-retaining digital logic (latches, flip-flops, counters) in ${item.title}.`,
    derivationSteps: [
      "Cross-coupled feedback loops create two stable states (Q = 0 and Q = 1) that store 1 bit of memory.",
      "Edge-triggered flip-flops sample inputs only on a rising or falling clock transition.",
      "Chaining n flip-flops forms binary counters or shift registers with 2^n distinct states.",
    ],
    referenceConditions: "Clocked digital operation.",
    expectation: "State updates synchronously on clock edges and holds its value between transitions.",
    guideSteps: makeGuideSteps("clock & state", "Observe Q outputs advancing on each clock pulse."),
  }),
  "Analog/Digital": (item) => ({
    governingLaw: "Quantization & Mixed-Signal Conversion",
    formula: "V_out = V_ref · (D / 2ⁿ)",
    symbols: [
      { symbol: "D", meaning: "n-bit digital code (0 to 2ⁿ - 1)" },
      { symbol: "V_ref", meaning: "Full-scale reference voltage (V)" },
    ],
    description: `Bridging continuous analog voltages and discrete binary codes in ${item.title}.`,
    derivationSteps: [
      "An n-bit converter partitions the analog range [0, V_ref] into 2ⁿ discrete steps of size LSB = V_ref / 2ⁿ.",
      "Weighted resistor ladders or R-2R networks sum binary-scaled currents into an op-amp output.",
      "Quantization error is bounded within ±½ LSB.",
    ],
    referenceConditions: "Fixed reference voltage V_ref and n-bit digital bus.",
    expectation: "Analog output steps linearly with binary input code D (or vice versa for ADC).",
    guideSteps: makeGuideSteps("converter bits", "Toggle digital inputs or sweep analog voltage to observe step transitions."),
  }),
  "Power Converters": (item) => ({
    governingLaw: "Volt-Second Balance & Duty-Cycle Energy Conversion",
    formula: "V_out / V_in = D   (Buck),   1 / (1 - D)   (Boost)",
    symbols: [
      { symbol: "D", meaning: "PWM switching duty cycle (0 < D < 1)" },
      { symbol: "L, C", meaning: "Energy-transfer inductor & filter capacitor" },
    ],
    description: `High-efficiency switched-mode power conversion in ${item.title}.`,
    derivationSteps: [
      "In steady state, the average voltage across an inductor over one switching period T_s must be zero (volt-second balance).",
      "For a buck converter, D·(V_in - V_out) + (1 - D)·(-V_out) = 0 ⇒ V_out = D · V_in.",
      "For a boost converter, D·V_in + (1 - D)·(V_in - V_out) = 0 ⇒ V_out = V_in / (1 - D).",
    ],
    referenceConditions: "Continuous conduction mode (CCM) at switching frequency f_s.",
    expectation: "Output DC voltage scales smoothly with PWM duty cycle D.",
    guideSteps: makeGuideSteps("switching converter", "Observe inductor current ramping and output voltage regulation."),
  }),
  "Phase-Locked Loops": (item) => ({
    governingLaw: "Phase-Frequency Feedback & Closed-Loop Lock",
    formula: "f_out = N · f_ref",
    symbols: [
      { symbol: "f_ref", meaning: "Reference input frequency (Hz)" },
      { symbol: "f_out", meaning: "VCO output frequency (Hz)" },
    ],
    description: `Feedback control system synchronizing oscillator phase and frequency in ${item.title}.`,
    derivationSteps: [
      "A phase detector compares reference phase θ_ref with VCO phase θ_out and outputs an error voltage proportional to Δθ.",
      "A low-pass loop filter smooths the error voltage into a DC control signal for the VCO.",
      "The loop settles when Δθ is constant, locking f_out to f_ref (or N·f_ref with a divider).",
    ],
    referenceConditions: "Reference frequency within the PLL capture/lock range.",
    expectation: "VCO frequency tracks changes in the reference frequency after a brief transient.",
    guideSteps: makeGuideSteps("PLL loop", "Observe the phase detector error and VCO lock transient."),
  }),
  "Transmission Lines": (item) => ({
    governingLaw: "Telegrapher's Equations & Characteristic Impedance",
    formula: "Z₀ = √(L' / C'),   Γ = (Z_L - Z₀) / (Z_L + Z₀)",
    symbols: [
      { symbol: "Z₀", meaning: "Characteristic impedance (Ω)" },
      { symbol: "Γ", meaning: "Load reflection coefficient" },
    ],
    description: `Distributed wave propagation and impedance matching in ${item.title}.`,
    derivationSteps: [
      "Distributed inductance L' and capacitance C' per unit length yield the wave equation ∂²V/∂x² = L'C' ∂²V/∂t².",
      "Traveling waves propagate at velocity v = 1/√(L'C') with voltage-to-current ratio Z₀ = √(L'/C').",
      "When load Z_L = Z₀, reflection Γ = 0 and all incident wave energy is absorbed without standing waves.",
    ],
    referenceConditions: "Pulse or high-frequency AC excitation.",
    expectation: "Mismatched loads reflect waves (Γ ≠ 0); matched loads (Z_L = Z₀) eliminate reflections.",
    guideSteps: makeGuideSteps("transmission line", "Compare matched vs. open/short terminations to observe wave reflections."),
  }),
  "Misc Devices": (item) => ({
    governingLaw: "Nonlinear Device Physics & Characteristic I–V Curves",
    formula: "I = f(V, state)",
    symbols: [
      { symbol: "V", meaning: "Terminal voltage (V)" },
      { symbol: "I", meaning: "Device current (A)" },
    ],
    description: `Specialized semiconductor or physical device behavior in ${item.title}.`,
    derivationSteps: [
      "Unlike ideal linear resistors, specialized devices (JFETs, triodes, SCRs, memristors, varactors) exhibit nonlinear or state-dependent I–V relations.",
      "Operating points are found graphically where the device I–V curve intersects the external circuit load line.",
      "Dynamic small-signal behavior is governed by the local slope ∂I / ∂V around the bias point.",
    ],
    referenceConditions: "Device-specific bias conditions.",
    expectation: "Circuit exhibits characteristic nonlinear switching, hysteresis, or tuning behavior.",
    guideSteps: makeGuideSteps("device terminals", "Vary the bias voltage or control input and watch the I–V response."),
  }),
};

export function resolveCircuitAnalysis(
  preset: CircuitPreset,
  catalogItem: CircuitCatalogItem | null,
): CircuitAnalysis {
  if (!catalogItem) {
    const extra = PRESET_DERIVATIONS[preset.id];
    return {
      title: preset.title,
      category: "Curriculum Preset",
      governingLaw: extra?.governingLaw ?? "Circuit Laws & Analysis",
      formula: preset.theory.formula,
      secondaryFormula: preset.theory.secondaryFormula,
      symbols: preset.theory.symbols,
      description: preset.description,
      derivationSteps: extra?.derivationSteps ?? [preset.theory.expectation],
      referenceConditions: preset.theory.referenceConditions,
      expectation: preset.theory.expectation,
      guideSteps: preset.guideSteps,
    };
  }

  for (const rule of SPECIFIC_RULES) {
    if (rule.test.test(catalogItem.filename) || rule.test.test(catalogItem.title)) {
      return {
        title: catalogItem.title,
        category: catalogItem.subcategory
          ? `${catalogItem.category} · ${catalogItem.subcategory}`
          : catalogItem.category,
        ...rule.build(catalogItem),
      };
    }
  }

  const categoryBuilder =
    CATEGORY_TEMPLATES[catalogItem.category] ?? CATEGORY_TEMPLATES.Basics;
  return {
    title: catalogItem.title,
    category: catalogItem.subcategory
      ? `${catalogItem.category} · ${catalogItem.subcategory}`
      : catalogItem.category,
    ...categoryBuilder(catalogItem),
  };
}
