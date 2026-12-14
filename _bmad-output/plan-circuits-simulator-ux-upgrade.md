---
title: "Declarative Circuits Simulator UX Upgrade"
type: feature
ticket: ""
created: "2026-11-29"
status: built
baseline_revision: "1945b4558d2ed7dafd5f08dae90bf328fa24b5d7"
route: full
route_source: auto
risk: medium
review: "quick"
review_source: "pinned"
lenses_ran: ["quick"]
review_loop_iteration: 0
context:
  - "{project-root}/AGENTS.md"
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Circuit presets are embedded in `app/page.tsx`, selected through imperative iframe DOM mutation, and offer no learning context or useful recovery when the external simulator is slow.

**Approach:** Verify the five existing Falstad preset destinations, move their declarative metadata to `lib/circuits/presets.ts`, and build a focused Circuits experience from reusable components under `components/circuits/`. Add formula-based reference expectations, a preset-aware student guide, and controlled iframe loading/retry/fallback states.

## Boundaries & Constraints

**Always:** Keep preset navigation declarative in React; guide students through voltage/current probing and relevant switch, resistance, or frequency interactions; distinguish theory/reference expectations from simulator readings; surface retry and external-open options for a slow iframe; retain existing lab navigation and visual language.

**Never:** Build the landing/hero screen in this change; modify Mechanics or Waves behavior; mutate iframe `src` through direct DOM access; claim live readings from the cross-origin simulator; add dependencies or invent unverified numeric circuit values.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Select a preset | A different preset is selected | Formula, expectation, guide, and iframe URL all correspond to that preset; guide returns to step one | No error expected |
| Simulator is still loading | No iframe load event before timeout | Loading state becomes a clear slow-load fallback with retry and open-in-new-tab actions | Do not claim confirmed simulator failure |
| Retry simulator | Retry action from fallback | A fresh iframe load attempt begins for the selected preset | If it times out again, retain fallback actions |
| Use the guide | Student advances or returns through steps | Current step and progress are clear; steps explain probe/control actions for the selected circuit | Keep all steps usable without iframe introspection |

</frozen-after-approval>

## Code Map

- `app/page.tsx` -- owns current lab navigation and contains all five preset URLs, preset buttons, and the imperative `document.getElementById("circuit-frame")` update. Replace only the Circuits markup with the new component; preserve Mechanics/Waves and surrounding workspace behavior.
- `components/circuits/CircuitLab.tsx` -- new owner of selected preset and guide-step state; composes the selector, theory card, guide, and simulator frame.
- `components/circuits/CircuitPresetSelector.tsx` -- new accessible, data-driven preset selection UI.
- `components/circuits/CircuitTheoryCard.tsx` -- new formula, reference conditions, and qualitative/formula-derived expected result display.
- `components/circuits/CircuitGuidePanel.tsx` -- new preset-aware step sequence with previous/next/reset controls.
- `components/circuits/CircuitSimulatorFrame.tsx` -- new controlled iframe with load, timeout, retry, and external-open behavior.
- `lib/circuits/presets.ts` -- new typed registry for title, URL, description, theory, reference conditions, and guide steps.
- `AGENTS.md` -- project instructions require Next.js 16 local docs, `npm run build`, and `npm run lint`; existing lint warnings are already documented.

## Tasks & Acceptance

**Execution:**
- [x] `lib/circuits/presets.ts` -- define typed preset metadata after verifying the actual Falstad pages; use the verified title “Voltage Divider” for `voltdivide.txt` rather than the inaccurate current “Series & Parallel” label.
- [x] `components/circuits/CircuitPresetSelector.tsx`, `CircuitTheoryCard.tsx`, `CircuitGuidePanel.tsx`, `CircuitLab.tsx` -- implement declarative selection, formula/reference presentation, and an interactive guide that resets when the preset changes.
- [x] `components/circuits/CircuitSimulatorFrame.tsx` -- render the selected URL from props/state and implement timeout fallback, retry, and open-in-new-tab behavior without direct DOM mutation.
- [x] `app/page.tsx` -- replace the inline Circuits implementation with `CircuitLab`; leave other labs and the landing-screen scope untouched.
- [x] `tests/circuits.test.mjs` -- cover preset selection/theory/guide alignment, guide reset/navigation, and iframe timeout/retry state transitions using the Node built-in test runner.
- [x] Verify with `node --test tests/circuits.test.mjs`, `npm run build`, `npm run lint`, and browser checks for preset selection, guide reset/navigation, and iframe loading/retry.

**Acceptance Criteria:**
- Given any of the five presets, when selected, then its verified Falstad destination, matching theory, and matching guide appear together.
- Given the voltage-divider preset, when displayed, then it is identified as a voltage divider and explains `Vout = Vin × R2 / (R1 + R2)` rather than claiming a general series/parallel circuit.
- Given each preset, when a student follows its guide, then the guide explains voltage and current probing and the relevant switch, resistance, or frequency adjustment, without suggesting parent-page control of the iframe.
- Given an iframe that has not loaded before the timeout, when fallback appears, then retry and open-in-new-tab actions are available; retry starts a new attempt.
- Given the completed change, when `npm run build` and `npm run lint` run, then both exit successfully; report any pre-existing lint warnings separately.

## Implementation Notes

- Verified all five Falstad built-in pages and corrected `voltdivide.txt` to “Voltage Divider.” Read the loaded schematics to confirm the displayed reference values: 5 V with 100 Ω/1 kΩ branches (50 mA/5 mA), 10 V divider taps, 100 Ω/200 µF RC (20 ms), balanced 200/100 Ω and 400/200 Ω Wheatstone arms (0 A), and 1 H/15 µF LRC resonance (about 41.1 Hz).
- Added preset-aware theory and probe/control instructions, an accessible selector, step navigation with boundary clamping/reset, and state-driven iframe loading/timeout/retry/external-open handling. Unknown preset IDs throw instead of falling back silently.
- Local browser checks confirmed preset selection updates theory and restarts the guide, external simulator timeout displays recovery actions, retry returns to loading, and Wave navigation still works.
- `node --test tests/circuits.test.mjs` passed (7 tests); `npm run build` passed; `npm run lint` exited successfully with the existing `<img>` optimization warning in `app/page.tsx`.
- Quick review found missing current-probe steps in two guides; added explicit ammeter instructions to Voltage Divider and Wheatstone and enforced current-probe coverage for all five presets. Re-ran tests, build, and lint successfully.
## Plan Change Log

## Review Triage Log

- medium / patch -- `lib/circuits/presets.ts`: Voltage Divider and Wheatstone guides omitted current probing despite the approved per-preset acceptance criterion; added explicit Ammeter steps and a regression assertion for every preset guide.

## Design Notes

Live page checks confirmed the current Falstad URLs load these circuit titles: Ohm’s Law (`ohms.txt`), Voltage Divider (`voltdivide.txt`), Capacitor (`cap.txt`), Wheatstone Bridge (`wheatstone.txt`), and LRC Circuit (`lrc.txt`). The standalone `.txt` paths are not public URLs; `startCircuit` resolves the named built-in presets through `circuitjs.html`.

The simulator is cross-origin. The theory card must be explicitly a reference based on the stated formula/conditions, not a live meter readout. Use formulas and expected trends unless preset component values can be verified; do not fabricate numeric outputs. Guide steps should teach students to use Falstad’s own voltage/current probes, click an available switch, edit resistance, or vary source frequency as appropriate.

Use React state for the selected preset and guide step. Derive iframe `src` from the selected preset and remount on retry. An iframe `load` event only establishes that the embedded page loaded; use a timeout to offer recovery rather than asserting the simulator is broken.

## Verification

**Commands:**
- `node --test tests/circuits.test.mjs` -- expected: circuit preset and state-transition tests pass.
- `npm run build` -- expected: production build and TypeScript checks succeed.
- `npm run lint` -- expected: exits successfully; distinguish existing warnings in `MechanicsLab.tsx`, `WavesLab.tsx`, or `page.tsx` from any new diagnostics.

**Manual checks:**
- Select all five presets and confirm each title/URL pairing, especially “Voltage Divider.”
- Advance/back/reset guide steps; changing presets returns the guide to its first step and updates the theory.
- Confirm timeout fallback offers retry and an external link; retry reloads the currently selected preset.
- Confirm Mechanics and Waves navigation still works and no Circuits DOM mutation remains in `page.tsx`.
