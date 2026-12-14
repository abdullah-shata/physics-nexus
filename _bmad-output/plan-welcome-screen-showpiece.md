---
title: "Showpiece WelcomeScreen and WorkspaceHeader Navigation Shell"
type: feature
ticket: ""
created: "2026-11-29"
status: built
baseline_revision: "9c60dbd99325eb6b2e9ead2e2e395468baa83a9a"
route: full
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: ["quick"]
review_loop_iteration: 0
context:
  - "{project-root}/AGENTS.md"
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** `app/page.tsx` currently drops users directly into the Mechanics Lab with a combined header, offering no dedicated landing experience to introduce PhysicsNexus HUE Edition or preview its three virtual labs.

**Approach:** Build a "Showpiece" `WelcomeScreen` (composed of `WelcomeHero`, `LabPreviewCards`, and `CapabilityStrip`) in our dark-slate and emerald/amber scientific aesthetic, paired with a compact `WorkspaceHeader` featuring lab tabs and a "Home" button. Keep workspace views completely free of landing-page clutter and respect `prefers-reduced-motion`.

## Boundaries & Constraints

**Always:** Match the existing dark-slate (`#0B0F19`, `#0F1626`) and emerald/amber/cyan scientific palette; provide custom SVG illustrative diagrams on all three lab preview cards; support direct launch into any lab from its card and a "Launch Virtual Lab" primary CTA; include a "Home" button in `WorkspaceHeader` to return to `WelcomeScreen`; respect `prefers-reduced-motion` (`motion-reduce:` and CSS media query); verify with `npm run build` and `npm run lint`.

**Never:** Modify physics calculations (`lib/physics/*`), Matter.js/Recharts lab internals (`MechanicsLab.tsx`, `WavesLab.tsx`), or Circuits simulator internals (`components/circuits/*`, `lib/circuits/*`); leak landing-page hero, preview cards, or capability strip into the workspace view; add external animation or UI dependencies.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Initial visit | `view === "welcome"` | Renders `WelcomeScreen` with `WelcomeHero`, `LabPreviewCards`, and `CapabilityStrip`; no workspace lab mounted | No error expected |
| Primary CTA click | Click "Launch Virtual Lab" | Transitions to `view === "workspace"` with default `"mechanics"` lab active and `WorkspaceHeader` visible | No error expected |
| Preview card click | Click Mechanics, Waves, or Circuits card | Transitions to `view === "workspace"` with that specific lab tab active immediately | No error expected |
| Workspace tab switch | Click another lab tab in `WorkspaceHeader` | Switches active lab in place without returning to welcome screen | No error expected |
| Home button click | Click "Home" in `WorkspaceHeader` | Returns to `view === "welcome"` with clean `WelcomeScreen` | No error expected |
| Reduced motion | OS/browser `prefers-reduced-motion: reduce` | Subtle grid/accent animations are disabled cleanly via `motion-reduce` and CSS media rules | No error expected |

</frozen-after-approval>

## Code Map

- `app/page.tsx` -- currently owns `activeTab` state, the 89-line header/nav/main/footer shell, and renders `MechanicsLab`, `WavesLab`, and `CircuitLab`. Update to manage `view` (`"welcome"` | `"workspace"`) and `activeTab`, rendering either `WelcomeScreen` or `WorkspaceHeader` + active lab.
- `app/globals.css` -- global Tailwind v4 stylesheet (`@import "tailwindcss";`). Add subtle scientific grid background pattern and gentle keyframe animations guarded by `@media (prefers-reduced-motion: reduce)`.
- `components/welcome/WelcomeHero.tsx` -- new hero section with HUE Edition badge, sleek headline, scientific grid/orbital SVG visual, and primary "Launch Virtual Lab" CTA.
- `components/welcome/LabPreviewCards.tsx` -- new 3-card interactive grid (Mechanics Lab, Wave Mechanics, Circuits Simulator) with custom illustrative SVG diagrams that launch directly into each lab on click.
- `components/welcome/CapabilityStrip.tsx` -- new stats bar highlighting 3 virtual labs, 8 mechanics experiments, 3 wave modes, and 5 circuit presets.
- `components/welcome/WelcomeScreen.tsx` -- new showpiece container composing `WelcomeHero`, `LabPreviewCards`, `CapabilityStrip`, and HUE attribution footer.
- `components/workspace/WorkspaceHeader.tsx` -- new compact workspace header with HUE branding, lab switcher tabs, and a "Home" button returning to `WelcomeScreen`.
- `app/MechanicsLab.tsx`, `app/WavesLab.tsx`, `components/circuits/CircuitLab.tsx` -- read-only context; do not modify.

## Tasks & Acceptance

**Execution:**
- [x] `app/globals.css` -- add scientific coordinate grid background utility and subtle pulse/float keyframes with `@media (prefers-reduced-motion: reduce)` overrides -- supports Showpiece aesthetic while respecting accessibility.
- [x] `components/welcome/WelcomeHero.tsx` -- implement hero with HUE Edition badge, headline, scientific SVG backdrop, and "Launch Virtual Lab" CTA -- satisfies Requirement 1.
- [x] `components/welcome/LabPreviewCards.tsx` -- implement 3 interactive lab cards with custom SVG diagrams (mechanics trajectory/pendulum, wave interference, circuit schematic) and direct-launch callbacks -- satisfies Requirement 2.
- [x] `components/welcome/CapabilityStrip.tsx` -- implement stats strip showing 3 virtual labs, 8 mechanics experiments, 3 wave modes, and 5 circuit presets -- satisfies Requirement 3.
- [x] `components/welcome/WelcomeScreen.tsx` -- compose the welcome experience in dark-slate/emerald/amber aesthetic -- unifies the landing screen.
- [x] `components/workspace/WorkspaceHeader.tsx` -- implement compact workspace navigation bar with lab tabs and "Home" button -- satisfies Requirement 4.
- [x] `app/page.tsx` -- wire `view` and `activeTab` state between `WelcomeScreen` and `WorkspaceHeader` + lab views, keeping workspace clean of landing clutter -- completes integration.
- [x] Verify with `npm run build` and `npm run lint` -- confirm TypeScript compilation, static generation, and zero new lint errors.

**Acceptance Criteria:**
- Given the initial app load, when `WelcomeScreen` renders, then `WelcomeHero` (with HUE Edition badge, scientific grid visual, and "Launch Virtual Lab" CTA), `LabPreviewCards` (3 cards with custom SVG diagrams), and `CapabilityStrip` (3 virtual labs, 8 mechanics experiments, 3 wave modes, 5 circuit presets) are all visible.
- Given any `LabPreviewCards` card, when clicked, then the app enters the workspace with that exact lab active (`mechanics`, `waves`, or `circuits`).
- Given the workspace view, when rendered, then `WorkspaceHeader` shows compact lab tabs and a "Home" button, and no landing-page hero, preview cards, or capability strip are present.
- Given `WorkspaceHeader`, when "Home" is clicked, then the app returns to `WelcomeScreen`.
- Given `prefers-reduced-motion: reduce`, when animations are evaluated, then motion-dependent animations are suppressed.
- Given the completed implementation, when `npm run build` and `npm run lint` run, then both exit 0 (reporting any pre-existing lint warnings separately).

## Implementation Notes

- Built `WelcomeScreen` (`WelcomeHero`, `CapabilityStrip`, `LabPreviewCards`), `WorkspaceHeader`, and `app/page.tsx` view/tab state in the dark-slate (`#0B0F19` / `#0F1626`) and emerald/amber/cyan aesthetic with `prefers-reduced-motion` support in `app/globals.css` and Tailwind `motion-reduce:` utilities.
- Verified with `npm run build` (exit 0) and `npm run lint` (exit 0, 0 errors/warnings).

## Plan Change Log

## Review Triage Log

- Quick review (`quick`): 0 findings (no unmet acceptance criteria, broken rules, or bugs).

## Design Notes

Keep navigation state (`view: "welcome" | "workspace"` and `activeTab: "mechanics" | "waves" | "circuits"`) in `app/page.tsx` as simple React state so launching a lab from any card or returning home is instantaneous with zero routing overhead.

Use inline SVGs for the `LabPreviewCards` diagrams (e.g., parabolic trajectory + pendulum arc in amber/orange for Mechanics, dual-sine interference pattern in cyan/purple for Waves, and a resistor-capacitor-source loop schematic in emerald for Circuits) so they render crisply at any DPI with zero external asset requests.

## Verification

**Commands:**
- `npm run build` -- expected: TypeScript check and Next.js production build succeed with exit code 0.
- `npm run lint` -- expected: exits 0; distinguish pre-existing warnings in `MechanicsLab.tsx`, `WavesLab.tsx`, or `page.tsx` from any new diagnostics.
