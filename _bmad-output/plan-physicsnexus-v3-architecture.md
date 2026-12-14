---
title: "PhysicsNexus v3.0 Mechanics Architecture Plan"
template: solution-design
version: 1.0.0
category: decisions
status: final
created: "2026-12-02"
updated: "2026-12-02"
sources:
  - AGENTS.md
  - app/MechanicsLab.tsx
  - lib/physics/mechanics.ts
  - lib/physics/mechanicsCanvas.ts
  - tests/physics.test.mjs
  - _bmad-output/plan-persistent-physics-labs.md
view: offer
mode: fast
---

# PhysicsNexus v3.0 Mechanics Architecture Plan

## Table of Contents

- [Executive summary](#executive-summary)
- [Problem and constraints](#problem-and-constraints)
- [Options considered](#options-considered)
- [Proposed solution](#proposed-solution)
- [Integration and data flows](#integration-and-data-flows)
- [Operational and security posture](#operational-and-security-posture)
- [Rollout and risks](#rollout-and-risks)
- [Cost and effort](#cost-and-effort)
- [Open questions](#open-questions)

## Executive summary

**Decision requested:** approve the architecture and sequencing below for a MechanicsLab v3.0 implementation. This plan adds force decomposition and FBD visualization, three coupled experiments, energy accounting, CSV export, and focused physics tests. It keeps the browser simulation in the existing client component and keeps deterministic mechanics calculations in pure functions under lib/physics.

The recommended design treats experiment state as the source for both canvas visuals and recorded telemetry. Typed force and energy helpers in lib/physics/mechanics.ts own calculations; MechanicsLab adapts the active Matter.js scene into model inputs, draws vectors through the existing canvas layer, and samples bounded telemetry. The existing experiment lifecycle pattern is preserved: parameter updates synchronize into the active scene rather than recreating the engine. The existing tests/physics.test.mjs already covers current mechanics and waves, so v3.0 extends it with force-equation and scenario energy invariants.

This makes equations independently testable and avoids a second simulation engine. The trade-off is that the three compound scenes need explicit per-scenario state and force adapters, because Matter.js collision dynamics are not themselves a closed-form educational model. Energy tests will validate the pure scenario model and accounting invariants; browser behavior still needs manual interaction checks. **[ASSUMPTION: v3.0 is one release slice with no persistence, server API, or new dependency.]**

## Problem and constraints

### Current baseline

- MechanicsLab is a client component that owns the Matter.js engine, renderer, runner, scene controls, and existing eight experiment modes.
- lib/physics/mechanics.ts contains pure scalar telemetry helpers. lib/physics/mechanicsCanvas.ts contains shared canvas drawing primitives, including drawVectorArrow.
- tests/physics.test.mjs exists and uses Node's built-in test runner; it currently checks existing mechanics and wave calculations.
- The prior physics-lab plan established stable engine/world lifecycle and in-place parameter synchronization. New modes should preserve this lifecycle principle.

### Scope

| ID | Requirement | Acceptance evidence |
|---|---|---|
| REQ-1 | Pure force decomposition returns instantaneous Weight, Normal, Static/Kinetic Friction, Tension, and Spring force vectors in N for a selected body. | Unit tests assert components, direction, magnitude, zero/absent forces, and static-to-kinetic transition conditions. |
| REQ-2 | A Show FBD toggle overlays proportional, color-coded force arrows and N labels from the active body's center of mass, plus a compact live force table. | Manual check confirms arrows follow the body, labels match table values, and toggle hides both views. |
| REQ-3 | Add incline plus friction plus spring buffer; pendulum/block collision then frictional slide; and inclined Atwood pulley with shared tension and acceleration. | Each can be reset, parameterized, observed, and emits coherent state and telemetry. |
| REQ-4 | Show live KE, PE, and thermal friction loss distribution. | Energy components and total update during simulation; friction loss is monotonic within tolerance when friction dissipates energy. |
| REQ-5 | Export sampled time, position, velocity, force, and energy telemetry as CSV. | CSV has a header, consistent row width, escaped values, and data from the current run. |
| REQ-6 | Extend tests/physics.test.mjs and preserve requested checks. | node --test tests/physics.test.mjs, npm run lint, and npm run build pass; existing lint warnings are reported separately. |

### Constraints and non-goals

- Preserve the "use client" boundary for Matter.js and DOM/canvas behavior.
- Keep calculations pure and framework-free; do not import React, Matter.js, or canvas types into lib/physics/mechanics.ts.
- Keep telemetry and exports local to the current browser session; no upload or durable storage is in scope.
- Do not add dependencies unless implementation uncovers a concrete gap and approval is obtained.
- Do not change the circuits iframe or other labs.
- **[ASSUMPTION: styling follows the current dark scientific canvas and panel patterns; screen design is not a separate deliverable.]**

## Options considered

| Option | Strengths | Costs and risks | Fit |
|---|---|---|---|
| Extend current MechanicsLab scenes and pure helpers (recommended) | Reuses established Matter.js lifecycle, canvas utilities, controls, test harness, and deployment. Smallest change surface. | MechanicsLab is already large; scene-local adapters and telemetry refs must avoid further tangling. | Best fit for one lab-focused release and current app boundaries. |
| Extract a generic experiment framework first | Could standardize scene creation, parameter synchronization, and data capture across all modes. | Broad refactor raises regression risk and delays requested features; abstraction requirements are not established by only three new scenes. | Over-scoped unless upcoming work demonstrates repeated needs. |
| Keep Matter.js visual-only and implement separate analytic integrators for all scenarios | Precise equations and deterministic energy tests. | Duplicates state/integration, creates visual-model drift, and synchronizes two simulation clocks. | Poor fit for interactive collisions and current ownership. |
| Do nothing | No engineering or regression cost. | Does not meet the requested capabilities. | Not acceptable against the stated scope. |

## Proposed solution

### Component responsibilities

| Component | Responsibility |
|---|---|
| lib/physics/mechanics.ts | Typed, pure force decomposition and scenario energy/diagnostic helpers. Inputs express SI quantities and geometry explicitly; outputs are force vectors and energy terms with named units. No canvas or UI logic. |
| app/MechanicsLab.tsx | Own selected experiment and controls; adapt Matter body/contact/constraint state to SI model inputs; drive live telemetry; present FBD, energy bar, and CSV action; preserve stable engine lifecycle. |
| lib/physics/mechanicsCanvas.ts | Reusable FBD drawing helper or shared arrow primitives; convert Newton magnitude to display pixels using a bounded visual scale while labels retain actual N. |
| tests/physics.test.mjs | Deterministic tests for equations, scenario state transitions, energy bookkeeping, and CSV serialization if serializer is extracted as pure logic. |

### Force contract

Introduce a 2D vector shape with components in Newtons and a force result keyed by physical force kind. Inputs should include mass, gravity vector, surface normal/unit tangent when applicable, velocity relative to the surface, contact state, applied/tension/spring inputs, and friction coefficients. The helper should:

1. Compute Weight as mass times gravity in the supplied gravity direction.
2. Compute Normal as the nonnegative contact reaction along the surface normal for the selected idealized contact model; no contact means zero normal.
3. Use Static Friction only when contact exists and the required tangential reaction is within mu_s times N; otherwise use Kinetic Friction of magnitude mu_k times N opposing relative tangential velocity, with a documented zero-velocity convention.
4. Accept Tension and Spring force as explicit signed vector inputs or derive them from explicit line/extension geometry and scalar parameters. Never infer rope or spring geometry from Matter internals inside the pure helper.
5. Return zero vectors for absent optional interactions and preserve force kinds so the UI can show applicable rows without inventing forces.

**[ASSUMPTION: the FBD supports one selected active body, not all bodies simultaneously. Compound scenes provide a primary-body selector.]** The helper is educational telemetry; Matter.js remains the visual motion integrator. Exact constraint-force recovery from engine internals is not promised.

### Compound scenario architecture

Each mix is a scene setup plus a parameter synchronization/reset adapter within MechanicsLab, consistent with current branches. Keep per-scenario state in the active scene closure or a small typed scene adapter, rather than adding every scenario's controls to global component state.

| Scenario | Bodies and coupling | Energy model and edge behavior |
|---|---|---|
| Incline, friction, spring buffer | Block constrained to an adjustable ramp path; tangential gravity and friction govern descent; bottom spring compresses and returns it. Inputs: angle, mass, friction, spring constant, initial position/speed. | Track KE, gravitational PE, spring PE, and cumulative thermal loss. Frictionless mechanical energy is conserved within integration tolerance. With friction, mechanical energy decrease is balanced by thermal loss. Clamp spring compression and reset to initial state. |
| Pendulum/block collision and sliding | Pendulum bob moves about a pivot, collides with a track block, then the block slides under kinetic friction. Inputs: bob/block masses, length/release angle, restitution, track friction. | Track impact loss separately from thermal friction loss. Restitution governs collision energy loss; reset both bodies and counters. |
| Inclined Atwood pulley | Incline block and hanging mass share a massless, inextensible rope constraint, with one tension and signed shared acceleration. Inputs: both masses, incline angle, friction, gravity. | Use ideal-system analytic acceleration/tension as reference and consistent force directions. With friction, account work as thermal energy. Define rope sign convention; do not pretend contact continues if computed normal becomes negative. |

**[ASSUMPTION: collision loss is separate from thermal friction loss, while the requested bar's thermal segment represents friction only.]** The bar may normalize display segments to total tracked energy, but underlying joule values remain available and must not conceal energy injected or lost at impacts.

## Integration and data flows

### Runtime flow

```mermaid
flowchart LR
  Controls[Mechanics controls and active scene] --> Adapter[Scene state adapter]
  Matter[Matter.js body and collision state] --> Adapter
  Adapter --> Physics[Pure mechanics force and energy helpers]
  Physics --> Snapshot[Latest telemetry snapshot]
  Snapshot --> Canvas[FBD canvas overlay]
  Snapshot --> Readout[Force table and energy bar]
  Snapshot --> Recorder[Bounded run recorder]
  Recorder --> CSV[CSV serializer and browser download]
```

### Sampling and export contract

- Capture simulation time, active-body position and velocity, force vectors, KE, PE, spring energy where applicable, cumulative thermal loss, and collision loss where applicable.
- Record run-relative time and unrounded SI values; format at presentation/export boundaries.
- Update canvas from the latest scene state during render. Publish table/bar snapshots at a throttled UI cadence to avoid React state scheduling on every physics tick. Cadence remains an implementation tuning value.
- Clear or start a new recorder on Launch/Reset and experiment change. Export only the selected current run.
- CSV uses stable column names; absent scenario-specific values are empty cells. Use a Blob/object URL and revoke it after download. Bound sample count or duration.

```mermaid
sequenceDiagram
  participant R as Matter runner
  participant S as Scene adapter
  participant P as Pure mechanics helpers
  participant U as Lab UI/canvas
  participant D as Run recorder
  R->>S: after update: body/contact/constraint state
  S->>P: SI state and interaction geometry
  P-->>S: force and energy snapshot
  S->>U: latest render snapshot
  S->>D: append on sampling interval
  U->>U: draw arrows and refresh throttled readouts
  D->>D: serialize selected run to CSV on export
```

## Operational and security posture

- Physics state and recordings remain in client memory. CSV is an explicit local download; no server, analytics, or external service receives data.
- Inputs are controlled by lab sliders. Pure helpers should guard invalid numeric inputs (non-finite or negative mass/spring constants) or document the valid-input contract; NaN must not poison renderer or CSV.
- Separate display scaling from physical magnitude. Clamp arrow length to a readable range and show true magnitude in N so one large force does not hide smaller vectors.
- Keep labels readable; use consistent colors and retain the textual table so color is not the only channel.
- Browser download errors must not stop simulation or clear captured samples.
- No service SLO or deployment change is introduced. Verification gates are local unit tests, lint, build, and manual canvas checks.

## Rollout and risks

### Implementation sequence

1. Define vector, force-input, force-output, and energy contracts in lib/physics/mechanics.ts; add equation and edge-condition tests.
2. Add scenario energy bookkeeping/reference helpers and tests for frictionless conservation, frictional thermal accounting, and collision loss.
3. Add the three scene modes and parameter/reset synchronization. Validate coordinate and sign conventions before overlay UI.
4. Add active-body selection where needed, Show FBD, canvas arrows, and live force table.
5. Add KE/PE/thermal bar and bounded telemetry recorder/CSV download.
6. Run requested automated commands and manually check scenarios, reset, toggle, resize, and export.

### Risks and mitigations

| Risk | Mitigation |
|---|---|
| Matter coordinates are pixels while equations require SI units. | Keep conversion in scene adapters and test pure helpers strictly in SI units. |
| Contact force and tension are not consistently exposed as scene values. | Derive reactions from explicit idealized scenario equations/constraints; avoid undocumented engine internals. Document approximations. |
| Discrete integration can drift from ideal energy conservation. | Use tolerance-based tests for analytic/reference helpers, track numerical residual, and do not assert exact conservation on raw Matter trajectories. |
| Per-frame telemetry can trigger render churn or unbounded memory. | Keep latest snapshot in a ref, throttle UI publication, sample at a bounded interval, and cap the run buffer. |
| MechanicsLab's experiment switch may become harder to maintain. | Localize scene logic and pure helpers; defer broad framework extraction unless implementation shows unavoidable repeated boilerplate. |
| Existing lint warnings can obscure regressions. | Compare with baseline and report known warnings from MechanicsLab, WavesLab, and page.tsx separately. |

**Rollback:** remove new experiment modes and telemetry UI at the lab boundary; retain pure helpers/tests only if useful. No persisted data migration or external-service rollback is needed.

| Approver | Area | Status |
|---|---|---|
| User / project owner | Scope, physics conventions, and release acceptance | **Approved** |
| Implementer | Technical feasibility and verification | Complete |

## Cost and effort

No infrastructure, vendor, or dependency cost is expected. Work is concentrated in MechanicsLab, lib/physics/mechanics.ts, lib/physics/mechanicsCanvas.ts, and tests/physics.test.mjs.

**[ASSUMPTION: one implementation pass is moderate in size because three coupled simulations need distinct collision/contact handling; estimate effort after approval and before coding.]** Main effort drivers are per-scene reset/update logic, coordinate/SI conversions, force/energy semantics, and manual browser verification. No cross-team dependency is known.

## Accepted defaults

1. **Active body:** Compound scenes provide selection among bob/block and incline/hanging mass; the incline-spring scene uses its block.
2. **Energy labels:** Inelastic collision loss is tracked separately from frictional thermal loss.
3. **Inclined Atwood friction:** Include block-plane static and kinetic friction, including static equilibrium when the threshold is not exceeded.
4. **Recording limit:** Sample at 10 Hz with a maximum of 10,000 rows per run.
