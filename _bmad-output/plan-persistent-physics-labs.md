---
title: "Extract physics calculations and stabilize mechanics simulation"
type: refactor
ticket: ""
created: "2026-11-29"
status: built
baseline_revision: "ecadb2f22e653ecee77f0c37e0e5046828e8612a"
route: full
route_source: auto
risk: medium
review: "quick"
review_source: "pinned"
lenses_ran: ["quick"]
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Physics calculations are embedded in lab UI components, and MechanicsLab tears down and recreates its Matter.js engine and world whenever a simulation parameter changes.

**Approach:** Move pure mechanics and wave calculations into `lib/physics/` and keep the Matter.js engine, renderer, runner, and world stable while the selected experiment remains active. Parameter changes and reset actions update or reset existing simulation objects; experiment changes and unmounts still clean up the engine.

## Boundaries & Constraints

**Always:** Preserve current formulas, displayed values, chart samples, controls, visual presentation, and experiment selection/reset behavior. Update the existing world in place for parameter changes; release Matter.js resources on experiment change and unmount.

**Never:** Change the UI design, add a new lab, modify HybridLab or circuit behavior, add dependencies, or recreate the engine/world in response to parameter or reset changes.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Adjust active experiment | Any existing parameter slider changes | Existing canvas/world remains active and reflects the selected parameter values without engine teardown | No error expected |
| Reset experiment | Launch / Reset is activated | Existing experiment returns to its reset state without replacing its engine/world | No error expected |
| Change experiment or unmount | Experiment identifier changes or component is removed | Previous renderer and runner stop, resources are cleared, and a new scene is created only for the newly selected experiment | No leaked canvas or running loop |
| Compute lab values | Existing mechanics or wave inputs | Extracted functions produce the same numeric outputs and wave chart points as before | Existing input ranges remain valid |

</frozen-after-approval>

## Code Map

- `app/MechanicsLab.tsx` -- contains all eight Matter.js scene setups, their lifecycle effect, mechanics telemetry formulas, controls, and presentation. Keep UI markup and labels here; make scene lifecycle depend on the experiment only and synchronize parameter/reset changes against the existing world.
- `app/WavesLab.tsx` -- owns wave-derived values and chart point generation alongside UI. Delegate the pure derived values and sample generation to `lib/physics/waves.ts`, preserving chart data shape and rounding.
- `lib/physics/mechanics.ts` -- new pure mechanics calculation module for projectile, Atwood, pendulum, free-fall, circular-motion, and friction telemetry.
- `lib/physics/waves.ts` -- new pure wave calculations and chart-sample generation, with no React or chart-library dependency.
- `package.json` -- existing validation scripts; no test runner is configured. Do not change dependencies.

## Tasks & Acceptance

**Execution:**
- [x] `lib/physics/mechanics.ts` -- extract current mechanics equations into typed pure functions; retain display formatting and strings in the component.
- [x] `lib/physics/waves.ts` and `app/WavesLab.tsx` -- extract wave metrics/sample calculations and consume them without changing chart data or displayed values.
- [x] `app/MechanicsLab.tsx` -- consume mechanics functions; initialize the Matter.js scene only for an experiment, synchronize current parameters and reset existing bodies/world in place, and preserve cleanup on experiment change/unmount.

**Acceptance Criteria:**
- Given the existing slider ranges and defaults, when any lab calculation runs, then all displayed metrics and wave chart points retain their previous values and formatting.
- Given an active Mechanics experiment, when its parameters change or Reset is clicked, then the current engine/world is retained and its scene reflects the new values or reset state.
- Given an experiment change or component unmount, when cleanup runs, then the old renderer and runner stop and the canvas is removed.
- Given the completed refactor, when `npm run build` runs, then TypeScript compilation and static page generation succeed.

## Implementation Notes

- Extracted mechanics telemetry and wave derivation/chart generation into pure modules; wave chart memoization remains limited to chart inputs.
- Matter.js setup now depends only on the active experiment. Parameter changes and reset actions update/reposition existing bodies, and render callbacks read mutable current values where needed.
- Added `tests/physics.test.mjs` using Node's built-in test runner; production-browser checks confirmed stable canvas identity during parameter/reset updates, one canvas through all experiment switches, and cleanup when leaving Mechanics.
- Quick review found the extracted projectile max-height equation did not square launch speed; corrected it and added an assertion for the default displayed value.

## Plan Change Log

## Review Triage Log

- medium / patch — `lib/physics/mechanics.ts:9`: The extracted equation squared only `sin(angle)`, unlike the original squared `(v0 * sin(angle))`, so the displayed projectile maximum height was incorrect; restored the original expression and added a regression assertion.

## Design Notes

Keep the physics functions pure and narrowly scoped to calculations/sample data; do not move educational copy or layout into the domain modules. Keep the existing Matter.js scene definitions together unless a small lifecycle helper is necessary to separate setup from parameter synchronization. Existing parameter changes reset the scene today because they rerun the effect; preserve that observable reset behavior by repositioning/updating existing bodies rather than replacing the engine or world. Reset actions follow the same in-place path.

## Verification

**Commands:**
- `node --test tests/physics.test.mjs` -- expected: mechanics and wave regression tests pass.
- `npm run build` -- expected: production build, TypeScript, and static generation succeed.
- `npm run lint` -- expected: no new lint errors; report any existing warnings separately.

**Manual checks:**
- Confirm each Mechanics slider and Launch / Reset updates its canvas without adding a second canvas or restarting the Matter runner.
- Confirm switching among all eight experiments and leaving the component removes the old canvas.
- Compare Waves chart values and mechanics metric labels/values at default and representative slider settings.
