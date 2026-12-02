---
title: "Implement PhysicsNexus v3.0 Mechanics"
type: feature
ticket: ""
created: "2026-12-02"
status: built
baseline_revision: "656b8b6921a5ac9d91ed42cbe6aefb32c4a8b89c"
route: full
route_source: auto
risk: high
review: "quick"
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 1
context:
  - AGENTS.md
  - _bmad-output/plan-physicsnexus-v3-architecture.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** MechanicsLab lacks body-centered force vectors, coupled multi-physics experiments, live energy accounting, and downloadable telemetry. These features need coherent physics calculations that can be validated outside the Matter.js canvas.

**Approach:** Extend pure mechanics helpers with SI force decomposition and scenario energy references; adapt the active client-side Matter.js scene into live FBD, energy, and bounded telemetry views. Add three compound scenarios, CSV export, and equation/energy tests.

## Boundaries & Constraints

**Always:** Preserve the client-component boundary and existing engine lifetime pattern. Keep calculation helpers pure and use SI units. Show Newton labels independent of canvas arrow scaling. Keep friction thermal loss distinct from collision loss. Support an active-body selector in coupled scenes. Retain a bounded run buffer at 10 samples/second with a maximum of 10,000 samples. Keep exports local and add no dependency.

**Never:** Modify WavesLab, HybridLab, circuit behavior, or introduce server persistence. Do not treat Matter.js pixel-scale contacts as exact SI constraint forces or assert ideal energy conservation on raw discrete trajectories.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Force decomposition | Mass, gravity vector, contact geometry, velocity, friction coefficients, optional spring/tension | Return named Weight, Normal, Static/Kinetic Friction, Tension, Spring vectors in N; no contact or absent interaction returns zero force | Reject invalid non-finite or negative physical parameters |
| Incline spring experiment | Angle, friction, spring constant, mass, initial state | Block descends, compresses and rebounds; KE + gravitational/spring PE + friction thermal accounting closes within tolerance | Clamp travel; reset state and energy counter |
| Pendulum collision | Bob/block masses, length/release, restitution, track friction | Collision transfers momentum; collision loss is separate from frictional thermal loss; block slides | Restitution constrained to [0,1]; reset both bodies and counters |
| Inclined Atwood | Masses, angle, friction, gravity | Shared signed acceleration/tension reference; static equilibrium or sliding; energy accounting includes friction work | Handle zero acceleration and loss of incline contact explicitly |
| CSV export | Current run samples | Header and rows export finite SI values for time, position, velocity, forces, energies | Empty run disables export; failed download preserves recorder |

</frozen-after-approval>

## Code Map

- `app/MechanicsLab.tsx` — experiment union, controls, scene setup/cleanup (~254–876), render callbacks, parameter synchronization, and lab panels. Add scenario branches, input adapters, refs/throttled readout, controls, FBD table, energy bar, bounded recording, and download. Keep engine lifecycle keyed to experiment.
- `lib/physics/mechanics.ts` — current pure scalar telemetry helpers. Add typed 2D force inputs/results, friction decomposition, compound reference/energy calculations, collision loss, and CSV-safe pure serialization only if it keeps the module cohesive.
- `lib/physics/mechanicsCanvas.ts` — drawVectorArrow already renders pixel deltas and suppresses arrows under 4 px. Add or reuse a bounded Newton-to-pixel FBD drawing helper and color mapping; label actual N.
- `tests/physics.test.mjs` — Node built-in test suite already covers mechanics and waves. Extend it for force vector equations and scenario energy identities/edge cases.
- `_bmad-output/plan-physicsnexus-v3-architecture.md` — approved design and accepted defaults; preserve its scope.

## Tasks & Acceptance

**Execution:**
- [x] `lib/physics/mechanics.ts` — add pure, typed SI force decomposition and energy/reference helpers for incline spring, pendulum collision loss, and inclined Atwood, including friction and contact edge handling.
- [x] `lib/physics/mechanicsCanvas.ts` — add proportional, bounded FBD vectors with force-kind colors and Newton labels from the body origin.
- [x] `app/MechanicsLab.tsx` — add all three compound scenarios and sliders; compute live snapshots; allow active body selection; add FBD toggle/readout, KE/PE/thermal bar, bounded 10 Hz recorder (10,000 row cap), and CSV download.
- [x] `tests/physics.test.mjs` — test force equations/directions, static-to-kinetic transition, absent forces, frictionless conservation identities, friction thermal balance, collision loss separation, and existing regressions.

**Acceptance Criteria:**
- Given valid SI inputs, when force decomposition runs, then named vectors have correct Newton magnitudes/directions, and zero/invalid interaction cases follow the matrix.
- Given any compound scenario, when simulated or reset, then controls update the scene and the pure energy ledger remains internally consistent; collision dissipation is separate from friction thermal loss.
- Given Show FBD is enabled, when the selected body moves, then scaled arrows originate at its center and textual labels/readout show the unscaled force values in N. Selection changes the subject; toggle hides both.
- Given a current run with samples, when Export CSV is clicked, then one local CSV downloads with stable columns and at most 10,000 rows.
- Given implementation is complete, when the requested test, lint, and build commands run, then all pass without new lint errors.

## Implementation Notes

- Added deterministic force decomposition and SI steppers for incline/spring, pendulum/block collision, and inclined Atwood. The active scene snapshot drives canvas arrows, force rows, energy values, and CSV samples.
- Friction work is integrated over SI distance. Pendulum collision and Atwood end-stop losses are separate from friction heat. Atwood travel is bounded and the normal vector is perpendicular to the incline.
- UI refresh and CSV sampling run at 10 Hz; the sample buffer is capped at 10,000 rows and resets with Launch/Reset or experiment change. Parameter adjustments preserve the active ledger.
- Added force, conservation/work, collision, Atwood equilibrium/end-stop, and CSV tests. Browser inspection exercised FBD display, body selection, scene behavior, and a successful CSV download; the final Atwood normal/end-stop corrections were verified by unit tests after that browser pass.
- Independent final verification: `node --test tests/physics.test.mjs` passed 8/8; `npm run lint`, `npm run build`, and `git diff --check` passed. Node emitted a module-type performance warning for direct `.ts` imports in the test runner.

## Plan Change Log

- Quick review found scenario telemetry detached from physical state and a decorative-only spring. Clarified that motion, forces, energy, and CSV must derive from one authoritative SI state per body; this avoids reporting values that do not describe the rendered simulation. KEEP: retain the client-only engine lifecycle, explicit active-body selection, and bounded local recorder.
- Browser inspection found the Atwood FBD normal direction and unbounded travel needed correction. Corrected the perpendicular normal and added a bounded end stop whose energy loss is tracked separately, avoiding incorrect displayed force values and bodies leaving the viewport. KEEP: keep the deterministic SI stepping and shared telemetry snapshot.

## Review Triage Log

- medium — bad_plan — `app/MechanicsLab.tsx`: friction heating used pixel speed and applied to non-contact bodies, so it did not equal friction work. Verified against the `afterUpdate` integration and selected-body state.
- medium — bad_plan — `app/MechanicsLab.tsx`: incline spring was drawn but exerted no restoring force and could not produce spring-driven rebound. Verified no spring constraint or force was applied in that scene.
- medium — bad_plan — `app/MechanicsLab.tsx`: UI force table decomposed a fixed mass/default velocity and omitted selected-body interactions, while canvas arrows used another body snapshot. Verified the table call site and selector logic.
- medium — bad_plan — `app/MechanicsLab.tsx`: CSV force values were constants and timestamp used cumulative engine time, not current-run time. Verified recorder append fields and reset behavior.
- medium — bad_plan — `app/MechanicsLab.tsx`: parameter synchronization zeroed energy UI without resetting body/ledger state. Verified `updateScene` and conditional reset behavior.
- medium — patch — `app/MechanicsLab.tsx`: the inclined-angle control was visible in the horizontal pendulum experiment and changed only an invisible track angle. Verified the scenario-specific render and state equations.
- medium — patch — `lib/physics/mechanics.ts`: pendulum impact fired when centers crossed zero, before the scene's bob and block contact geometry. Verified the event condition against rendered radii/widths and plan requirement for actual collision.

## Design Notes

Matter bodies use pixels and several existing experiments are kinematic. Each compound scene must define one authoritative SI state per body and update the rendered body and snapshot from it. The incline scene must apply a restoring spring force (or equivalent explicit 1D spring integrator), visibly compress and rebound, and use traveled distance for friction work. The pendulum scene must detect an actual bob/block collision and account for collision loss separately from post-impact friction work. The Atwood scene must use one signed system coordinate, shared acceleration/tension, and move both masses consistently; zero acceleration is a valid static equilibrium. Force decomposition, canvas arrows, readout table, and CSV samples must consume the same latest selected-body force snapshot. CSV time is run-relative, and each force column must contain the corresponding calculated force rather than a placeholder. Parameter changes may reset the scene only when that is the existing behavior; never clear a running energy ledger without resetting its scene and run buffer. Publish UI snapshots on a throttle while drawing the newest snapshot on each render. Keep the three scenario branches localized; do not refactor all legacy experiments into a generic scene framework.

## Verification

**Commands:**
- `node --test tests/physics.test.mjs` — expected: all mechanics, scenario energy, and wave regression tests pass.
- `npm run lint` — expected: exit 0 with no new errors; existing warnings in MechanicsLab, WavesLab, and page.tsx may remain.
- `npm run build` — expected: production build and TypeScript checks pass.

**Manual checks:**
- Cycle all new modes; change parameters, reset, resize; verify no duplicate canvas.
- Toggle FBD and switch selected bodies; compare arrows and N table.
- Observe energy bar through incline compression/rebound and collision/sliding; export, inspect CSV header/row count.
