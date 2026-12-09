"use client";
import React, { useEffect, useRef, useState } from "react";
import Matter from "matter-js";
import { Sliders, Play, Target, Calculator, Gauge, Lightbulb } from "lucide-react";
import FormulaCard from "../components/shared/FormulaCard";
import LabSlider from "../components/shared/LabSlider";
import {
  atwoodTelemetry,
  circularTelemetry,
  collisionEnergyLoss,
  forceEquilibrium,
  frictionTelemetry,
  pendulumTelemetry,
  projectileTelemetry,
  realGravity,
  decomposeForces,
  inclinedAtwoodEnergy,
  inclineSpringEnergy,
  mechanicsSamplesToCsv,
  pendulumCollisionEnergy,
  stepInclineSpring,
  stepPendulumCollision,
  stepInclinedAtwood,
  type ForceSnapshot,
  type InclineSpringState,
  type PendulumCollisionState,
  type InclinedAtwoodState,
} from "../lib/physics/mechanics";
import {
  drawHelicalSpring,
  drawPivotJoint,
  drawScientificGridBehind,
  drawStyledBox,
  drawStyledCircle,
  drawStyledGround,
  drawTrajectoryTrail,
  drawVectorArrow,
  drawForceVectors,
} from "../lib/physics/mechanicsCanvas";

type ExperimentType =
  | "atwood"
  | "projectile"
  | "pendulum"
  | "freefall"
  | "circular"
  | "friction"
  | "cradle"
  | "spring"
  | "inclineSpring"
  | "pendulumCollision"
  | "inclinedAtwood"
  | "collision2d";

type MechanicsParameters = {
  gravity: number;
  restitution: number;
  resetKey: number;
  launchAngle: number;
  launchPower: number;
  targetDistance: number;
  mass1: number;
  mass2: number;
  frictionCoeff: number;
  appliedForce: number;
  lengthOrRadius: number;
  angularSpeed: number;
  inclineAngle: number;
  springK: number;
  releaseAngle: number;
  showFbd: boolean;
  activeBody: string;
  forces?: { magnitude: number; angleDegrees: number }[];
  velocity1?: number;
  velocity2?: number;
};

type CompoundSnapshot = {
  body: string;
  position: { x: number; y: number };
  velocity: { x: number; y: number };
  forces: ForceSnapshot;
  kinetic: number;
  potential: number;
  thermal: number;
  collision: number;
  time: number;
};

type SceneRuntime = {
  update: (parameters: MechanicsParameters) => void;
};

function parseNumericInput(raw: string) {
  const normalized = raw.replace(/^(-?)0+(?=\d)/, "$1");
  return normalized === "" || normalized === "-" ? 0 : Number(normalized);
}

export default function MechanicsLab() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const sceneRuntimeRef = useRef<SceneRuntime | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const [experiment, setExperiment] = useState<ExperimentType>("atwood");
  const [gravity, setGravity] = useState(0);
  const [restitution, setRestitution] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);

  const [launchAngle, setLaunchAngle] = useState(0);
  const [launchPower, setLaunchPower] = useState(0);
  const [targetDistance, setTargetDistance] = useState(0);

  const [mass1, setMass1] = useState(0);
  const [mass2, setMass2] = useState(0);

  const [frictionCoeff, setFrictionCoeff] = useState(0);
  const [appliedForce, setAppliedForce] = useState(0);

  const [lengthOrRadius, setLengthOrRadius] = useState(0);
  const [angularSpeed, setAngularSpeed] = useState(0);
  const [inclineAngle, setInclineAngle] = useState(0);
  const [springK, setSpringK] = useState(0);
  const [releaseAngle, setReleaseAngle] = useState(0);
  const [forces, setForces] = useState([{ magnitude: 0, angleDegrees: 0 }, { magnitude: 0, angleDegrees: 0 }, { magnitude: 0, angleDegrees: 0 }]);
  const [velocity1, setVelocity1] = useState(0);
  const [velocity2, setVelocity2] = useState(0);
  const equilibrium = forceEquilibrium(forces);
  const [showFbd, setShowFbd] = useState(false);
  const [activeBody, setActiveBody] = useState("Block");
  const [compoundSnapshot, setCompoundSnapshot] = useState<CompoundSnapshot | null>(null);
  const [sampleCount, setSampleCount] = useState(0);
  const experimentValid = experiment === "atwood" || experiment === "inclinedAtwood" ? mass1 > 0 && mass2 > 0 && gravity > 0 : experiment === "projectile" ? launchPower > 0 && gravity > 0 : experiment === "pendulum" || experiment === "pendulumCollision" ? lengthOrRadius > 0 && gravity > 0 : experiment === "circular" ? lengthOrRadius > 0 && angularSpeed > 0 : experiment === "inclineSpring" ? mass1 > 0 && springK > 0 : true;
  const samplesRef = useRef<Record<string, number | string | null>[]>([]);

  const gReal = realGravity(gravity);
  const projectile = projectileTelemetry(gravity, launchAngle, launchPower);
  const theoreticalRange = projectile.theoreticalRange.toFixed(1);
  const maxHeight = projectile.maxHeight.toFixed(1);
  const flightTime = projectile.flightTime.toFixed(2);

  const getExperimentInfo = () => {
    switch (experiment) {
      case "atwood": {
        const atwood = atwoodTelemetry(mass1, mass2, gravity);
        const accel = atwood.acceleration.toFixed(2);
        const tension = atwood.tension.toFixed(2);
        return {
          title: "Atwood's Machine (Newton's 2nd Law)",
          formula: "a = [(m₂ - m₁) / (m₁ + m₂)] · g",
          secondaryFormula: "T = [2m₁m₂ / (m₁ + m₂)] · g",
          symbols: [
            { symbol: "a", meaning: "Acceleration (m/s²)" },
            { symbol: "m₁, m₂", meaning: "Hanging masses (kg)" },
            { symbol: "g", meaning: "Gravity (m/s²)" },
            { symbol: "T", meaning: "String tension (N)" },
          ],
          desc: "Coupled masses suspended over a frictionless pulley demonstrate net gravitational force and uniform linear acceleration.",
          metrics: [
            { label: "System Acceleration (a)", value: `${accel} m/s²`, color: "text-amber-400" },
            { label: "String Tension (T)", value: `${tension} N`, color: "text-cyan-400" },
          ],
          challenge: "Set m₁ = m₂ to observe static equilibrium (a = 0 m/s²), or maximize mass difference to observe peak acceleration.",
        };
      }
      case "projectile":
        return {
          title: "2D Kinematics & Projectile Trajectory",
          formula: "R = (v₀² · sin 2θ) / g",
          secondaryFormula: "H_max = (v₀ · sin θ)² / 2g",
          symbols: [
            { symbol: "R", meaning: "Horizontal range (m)" },
            { symbol: "v₀", meaning: "Launch speed (m/s)" },
            { symbol: "θ", meaning: "Launch angle (°)" },
            { symbol: "g", meaning: "Gravity (m/s²)" },
          ],
          desc: "Decomposes motion into constant horizontal velocity (vₓ) and constant vertical gravitational acceleration (-g).",
          metrics: [
            { label: "Theoretical Range (R)", value: `${theoreticalRange} m`, color: "text-cyan-400" },
            { label: "Max Height / Time", value: `${maxHeight} m / ${flightTime} s`, color: "text-emerald-400" },
          ],
          challenge: `Set Target Distance to ${targetDistance}m, calculate θ and v₀ using the formula, and hit the green target.`,
        };
      case "pendulum": {
        const pendulum = pendulumTelemetry(lengthOrRadius, gravity);
        const period = pendulum.period.toFixed(2);
        const freq = pendulum.frequency.toFixed(2);
        return {
          title: "Simple Harmonic Motion (Pendulum)",
          formula: "T = 2π · √(L / g)",
          secondaryFormula: "f = 1 / T",
          symbols: [
            { symbol: "T", meaning: "Period (s)" },
            { symbol: "L", meaning: "String length (m)" },
            { symbol: "g", meaning: "Gravity (m/s²)" },
            { symbol: "f", meaning: "Frequency (Hz)" },
          ],
          desc: "For small angles, oscillation period depends solely on string length (L) and gravity (g), independent of bob mass.",
          metrics: [
            { label: "Periodic Time (T)", value: `${period} s`, color: "text-cyan-400" },
            { label: "Oscillation Freq (f)", value: `${freq} Hz`, color: "text-amber-400" },
          ],
          challenge: "Quadruple the string length (L) and observe how the periodic time (T) doubles.",
        };
      }
      case "freefall": {
        const balance = forceEquilibrium(forces);
        return {
          title: "Force Equilibrium (2D Vectors)", formula: "ΣF⃗ = m a⃗", secondaryFormula: `R = ${balance.resultant.magnitude.toFixed(2)} N · θ = ${balance.resultant.angleDegrees.toFixed(1)}°`,
          symbols: [{ symbol: "F", meaning: "Force magnitude (N)" }, { symbol: "θ", meaning: "Force angle (degrees)" }],
          desc: "Resolve three coplanar forces and apply the equilibrant to cancel their net force.",
          metrics: [{ label: "ΣFx / ΣFy", value: `${balance.sumFx.toFixed(2)} / ${balance.sumFy.toFixed(2)} N`, color: "text-amber-400" }, { label: "Status", value: balance.isBalanced ? "EQUILIBRIUM" : "UNBALANCED", color: balance.isBalanced ? "text-emerald-400" : "text-rose-400" }],
          challenge: "Adjust the force magnitudes and directions, then apply the equilibrant to lock the body.",
        };
      }
      case "circular": {
        const circular = circularTelemetry(lengthOrRadius, angularSpeed, mass1);
        const v_tan = circular.tangentialSpeed.toFixed(2);
        const fc = circular.centripetalForce.toFixed(1);
        return {
          title: "Uniform Circular Motion",
          formula: "F_c = m · ω² · r",
          secondaryFormula: "F_c = (m · v²) / r",
          symbols: [
            { symbol: "F_c", meaning: "Centripetal force (N)" },
            { symbol: "m", meaning: "Orbiter mass (kg)" },
            { symbol: "ω", meaning: "Angular speed (rad/s)" },
            { symbol: "r", meaning: "Orbit radius (m)" },
          ],
          desc: "An object moving in a circular path experiences constant inward centripetal acceleration perpendicular to tangential velocity.",
          metrics: [
            { label: "Centripetal Force (F_c)", value: `${fc} N`, color: "text-cyan-400" },
            { label: "Tangential Speed (v)", value: `${v_tan} m/s`, color: "text-amber-400" },
          ],
          challenge: "Double the angular velocity (ω) and observe how centripetal force increases fourfold (ω²).",
        };
      }
      case "friction": {
        const friction = frictionTelemetry(mass1, gravity, frictionCoeff);
        const maxStaticFriction = friction.maxStaticFriction.toFixed(1);
        const kineticFriction = friction.kineticFriction.toFixed(1);
        return {
          title: "Kinetic & Static Friction",
          formula: "f_k = μ_k · N",
          secondaryFormula: "F_net = F_applied - f_k = m · a",
          symbols: [
            { symbol: "f_k", meaning: "Kinetic friction (N)" },
            { symbol: "μ_k", meaning: "Friction coeff" },
            { symbol: "N", meaning: "Normal force (N)" },
            { symbol: "F_net", meaning: "Net force (N)" },
          ],
          desc: "Motion initiates only when applied horizontal force exceeds maximum static friction (μ_s · m · g).",
          metrics: [
            { label: "Kinetic Friction (f_k)", value: `${kineticFriction} N`, color: "text-cyan-400" },
            { label: "Static Threshold (f_s)", value: `${maxStaticFriction} N`, color: "text-amber-400" },
          ],
          challenge: "Increase μ to 0.8 and lower Applied Force to 10N to test static equilibrium against sliding.",
        };
      }
      case "cradle":
      case "collision2d":
        return {
          title: experiment === "collision2d" ? "2D Momentum Collision" : "Conservation of Linear Momentum",
          formula: "m₁v₁ + m₂v₂ = m₁v₁' + m₂v₂'",
          secondaryFormula: "e = v_rel' / v_rel",
          symbols: [
            { symbol: "m₁, m₂", meaning: "Sphere masses (kg)" },
            { symbol: "v, v'", meaning: "Pre/post velocity" },
            { symbol: "e", meaning: "Restitution coeff" },
          ],
          desc: "Demonstrates elastic collisions where both total momentum and kinetic energy transfer through intermediate spheres.",
          metrics: [
            { label: "Restitution Coeff (e)", value: `${restitution.toFixed(2)}`, color: "text-cyan-400" },
            ...(experiment === "collision2d" ? [{ label: "Collision Energy Loss", value: `${collisionEnergyLoss(mass1, mass2, velocity1, velocity2, restitution).toFixed(2)} J`, color: "text-violet-400" }] : []),
            { label: "Collision Type", value: restitution > 0.85 ? "Near-Elastic" : "Inelastic", color: "text-amber-400" },
          ],
          challenge: "Lower Elasticity to 30% to observe kinetic energy dissipation into heat and sound.",
        };
      case "spring":
        return {
          title: "Hooke's Law & Elastic Energy",
          formula: "F_s = -k · x",
          secondaryFormula: "U_s = ½ k x²",
          symbols: [
            { symbol: "F_s", meaning: "Restoring force (N)" },
            { symbol: "k", meaning: "Stiffness (N/m)" },
            { symbol: "x", meaning: "Displacement (m)" },
            { symbol: "U_s", meaning: "Potential energy (J)" },
          ],
          desc: "Restoring force exerted by an ideal spring is directly proportional and opposite to its displacement from equilibrium.",
          metrics: [
            { label: "Gravity Field (g)", value: `${gReal.toFixed(1)} m/s²`, color: "text-amber-400" },
            { label: "Spring Stiffness (k)", value: "30.0 N/m", color: "text-cyan-400" },
          ],
          challenge: "Drag the cyan mass downward and release to observe damped harmonic oscillation.",
        };
      case "inclineSpring":
        return { title: "Incline, Friction & Spring Buffer", formula: "K + mgh + ½kx² + Q = constant", secondaryFormula: "Fspring = −kx · Q = ∫ μk N ds", symbols: [], desc: "An SI-integrated block descends the ramp, compresses the spring and rebounds while friction work accumulates in joules.", metrics: [{ label: "Spring stiffness", value: `${springK} N/m`, color: "text-cyan-400" }], challenge: "Change ramp angle, friction, mass and spring stiffness; reset to begin a new run." };
      case "pendulumCollision":
        return { title: "Pendulum Collision & Sliding Block", formula: "e = (v₂′ − v₁′)/(v₁ − v₂)", secondaryFormula: "ΔEcollision tracked separately from friction heat", symbols: [], desc: "A pendulum bob collides with the track block at the bottom of its arc; the block slides with track friction.", metrics: [{ label: "Restitution", value: restitution.toFixed(2), color: "text-cyan-400" }], challenge: "Choose bob or block as the FBD subject. Reset to release the bob again." };
      case "inclinedAtwood": {
        const theta = inclineAngle * Math.PI / 180;
        const normalN = mass1 * gReal * Math.cos(theta);
        const drive = mass2 * gReal - mass1 * gReal * Math.sin(theta);
        const a = Math.abs(drive) <= frictionCoeff * 1.2 * normalN ? 0 : (drive - Math.sign(drive) * frictionCoeff * normalN) / (mass1 + mass2);
        const tension = mass2 * (gReal - a);
        return { title: "Inclined Atwood Pulley", formula: "a = (m₂g − m₁g sinθ − fₖ)/(m₁ + m₂)", secondaryFormula: `T = ${tension.toFixed(2)} N · a = ${a.toFixed(2)} m/s²`, symbols: [], desc: "A shared signed SI coordinate couples the incline and hanging masses with one tension and physical friction work.", metrics: [{ label: "Tension reference", value: `${tension.toFixed(2)} N`, color: "text-cyan-400" }, { label: "Acceleration", value: `${a.toFixed(2)} m/s²`, color: "text-amber-400" }], challenge: "Change both masses, incline angle, and friction to test sliding and static equilibrium." };
      }
    }
  };

  const info = getExperimentInfo();

  /* The scene lifecycle intentionally depends only on experiment.
     Parameter changes are synchronized in place by the following effect. */
  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    if (!sceneRef.current) return;

    const { Engine, Render, Runner, Bodies, Composite, Constraint, Mouse, MouseConstraint, Body, Events } = Matter;
    const engine = Engine.create();
    engineRef.current = engine;
    engine.gravity.y = gravity;
    let updateScene: ((parameters: MechanicsParameters) => void) | null = null;

    const width = sceneRef.current.clientWidth || 340;
    const isMobile = width < 640;
    const height = isMobile ? 340 : 420;

    const render = Render.create({
      element: sceneRef.current,
      engine,
      options: { width, height, wireframes: false, background: "transparent" },
    });

    if (experiment === "freefall") {
      engine.gravity.y = 0;
      const center = { x: width / 2, y: height / 2 };
      const body = Bodies.rectangle(center.x, center.y, 46, 46, { isStatic: true, render: { fillStyle: "transparent" } });
      let lastReset = -1; let offset = { x: 0, y: 0 }; let velocity = { x: 0, y: 0 };
      let sceneForces = forces; let telemetry = forceEquilibrium(sceneForces);
      Events.on(engine, "beforeUpdate", () => {
        telemetry = forceEquilibrium(sceneForces);
        if (!telemetry.isBalanced) {
          const dt = 1 / 60; velocity.x += telemetry.sumFx / 5 * dt; velocity.y += telemetry.sumFy / 5 * dt;
          offset.x = Math.max(-width * .28, Math.min(width * .28, offset.x + velocity.x * dt * 35));
          offset.y = Math.max(-height * .25, Math.min(height * .25, offset.y - velocity.y * dt * 35));
          Body.setPosition(body, { x: center.x + offset.x, y: center.y + offset.y });
        } else velocity = { x: 0, y: 0 };
      });
      Events.on(render, "afterRender", () => {
        const ctx = render.context; const x = body.position.x, y = body.position.y;
        sceneForces.forEach((force, i) => { const a = force.angleDegrees * Math.PI / 180; drawVectorArrow(ctx, x, y, Math.cos(a) * force.magnitude * 4, -Math.sin(a) * force.magnitude * 4, ["#38BDF8", "#F59E0B", "#A78BFA"][i], `F${i + 1}`); });
        if (!telemetry.isBalanced) { ctx.save(); ctx.setLineDash([7, 5]); drawVectorArrow(ctx, x, y, telemetry.sumFx * 4, -telemetry.sumFy * 4, "#FB7185", "R"); ctx.restore(); }
        drawStyledBox(ctx, x, y, 46, 46, 0, telemetry.isBalanced ? "emerald" : "amber", "m");
        ctx.fillStyle = telemetry.isBalanced ? "#34D399" : "#FB7185"; ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center"; ctx.fillText(telemetry.isBalanced ? "EQUILIBRIUM" : "UNBALANCED", width / 2, 28);
        drawScientificGridBehind(ctx, width, height);
      });
      Composite.add(engine.world, body);
      updateScene = parameters => {
        sceneForces = parameters.forces ?? sceneForces; telemetry = forceEquilibrium(sceneForces);
        if (parameters.resetKey !== lastReset || telemetry.isBalanced) { lastReset = parameters.resetKey; offset = { x: 0, y: 0 }; velocity = { x: 0, y: 0 }; Body.setPosition(body, center); }
      };
    } else if (experiment === "inclineSpring" || experiment === "pendulumCollision" || experiment === "inclinedAtwood") {
      engine.gravity.y = 0;
      const rampAngle = (experiment === "inclinedAtwood" ? -1 : 1) * inclineAngle * Math.PI / 180;
      const rampLength = Math.min(width * 0.74, 300);
      const rampCenter = { x: width / 2, y: height * 0.62 };
      let rampStart = { x: rampCenter.x - Math.cos(rampAngle) * rampLength / 2, y: rampCenter.y - Math.sin(rampAngle) * rampLength / 2 };
      const track = Bodies.rectangle(width / 2, height * 0.62, rampLength, 16, { isStatic: true, angle: experiment === "pendulumCollision" ? 0 : rampAngle, render: { fillStyle: "transparent" } });
      const block = Bodies.rectangle(rampStart.x, rampStart.y, 42, 30, { isStatic: true, render: { fillStyle: "transparent" } });
      const secondary = Bodies.rectangle(width * 0.5, height * 0.5, 38, 30, { isStatic: true, render: { fillStyle: "transparent" } });
      const pivot = { x: width * 0.34, y: height * 0.17 };
      const bob = Bodies.circle(pivot.x, pivot.y + lengthOrRadius, 20, { isStatic: true, render: { fillStyle: "transparent" } });
      let trackY = pivot.y + lengthOrRadius + 15;
      const pulley = { x: rampCenter.x + Math.cos(inclineAngle * Math.PI / 180) * rampLength / 2, y: rampCenter.y - Math.sin(inclineAngle * Math.PI / 180) * rampLength / 2 - 12 };
      const samples: Record<string, number | string | null>[] = samplesRef.current;
      const normalizedActiveBody = experiment === "inclineSpring" ? "Block" : experiment === "pendulumCollision" ? (activeBody === "Block" ? "Block" : "Bob") : (activeBody === "Hanging mass" ? "Hanging mass" : "Incline mass");
      let sceneParameters: MechanicsParameters = { gravity, restitution, resetKey, launchAngle, launchPower, targetDistance, mass1, mass2, frictionCoeff, appliedForce, lengthOrRadius, angularSpeed, inclineAngle, springK, releaseAngle, showFbd, activeBody: normalizedActiveBody };
      let inclineState: InclineSpringState = { position: 0.25, velocity: 0, thermalLoss: 0, time: 0 };
      let pendulumState: PendulumCollisionState = { angle: -releaseAngle * Math.PI / 180, angularVelocity: 0, blockPosition: 0, blockVelocity: 0, collided: false, thermalLoss: 0, collisionLoss: 0, time: 0 };
      let atwoodState: InclinedAtwoodState = { position: 0, velocity: 0, thermalLoss: 0, collisionLoss: 0, time: 0 };
      let displaySnapshot: CompoundSnapshot | null = null;
      let lastUiTime = -Infinity; let lastSampleTime = -0.1; let previousReset = -1;
      const renderBody = (body: Matter.Body, point: { x: number; y: number }, velocity: { x: number; y: number }) => {
        Matter.Body.setPosition(body, point);
        Matter.Body.setVelocity(body, { x: velocity.x * 100 / 60, y: velocity.y * 100 / 60 });
      };
      const forceMagnitude = (v: { x: number; y: number }) => Math.hypot(v.x, v.y);
      const totalForce = (forces: ForceSnapshot) => Object.values(forces).reduce((sum, f) => ({ x: sum.x + f.x, y: sum.y + f.y }), { x: 0, y: 0 });
      const publish = (snapshot: CompoundSnapshot) => {
        if (snapshot.time - lastUiTime >= 0.1) { lastUiTime = snapshot.time; displaySnapshot = snapshot; setCompoundSnapshot(snapshot); }
        if (snapshot.time - lastSampleTime >= 0.1 && samples.length < 10000) {
          lastSampleTime = snapshot.time;
          const net = totalForce(snapshot.forces);
          samples.push({ time_s: snapshot.time, x_m: snapshot.position.x, y_m: snapshot.position.y, vx_m_s: snapshot.velocity.x, vy_m_s: snapshot.velocity.y,
            force_x_N: net.x, force_y_N: net.y, weight_N: forceMagnitude(snapshot.forces.weight), normal_N: forceMagnitude(snapshot.forces.normal),
            friction_N: forceMagnitude(snapshot.forces.staticFriction) + forceMagnitude(snapshot.forces.kineticFriction), tension_N: forceMagnitude(snapshot.forces.tension), spring_N: forceMagnitude(snapshot.forces.spring),
            kinetic_J: snapshot.kinetic, potential_J: snapshot.potential, thermal_J: snapshot.thermal, collision_loss_J: snapshot.collision });
          setSampleCount(samples.length);
        }
      };
      const resetRun = () => {
        inclineState = { position: 0.25, velocity: 0, thermalLoss: 0, time: 0 };
        pendulumState = { angle: -sceneParameters.releaseAngle * Math.PI / 180, angularVelocity: 0, blockPosition: 0, blockVelocity: 0, collided: false, thermalLoss: 0, collisionLoss: 0, time: 0 };
        atwoodState = { position: 0, velocity: 0, thermalLoss: 0, collisionLoss: 0, time: 0 };
        samples.length = 0; setSampleCount(0); lastSampleTime = -0.1; lastUiTime = -Infinity;
        setCompoundSnapshot(null);
      };
      const makeSnapshot = (dt: number) => {
        const g = realGravity(sceneParameters.gravity);
        if (experiment === "inclineSpring") {
          const theta = sceneParameters.inclineAngle * Math.PI / 180;
          const maximum = Math.min(2.8, rampLength / 100);
          const springStart = maximum * 0.61;
          const stepped = stepInclineSpring(inclineState, { mass: sceneParameters.mass1, gravity: g, angleRadians: theta, muStatic: sceneParameters.frictionCoeff * 1.2, muKinetic: sceneParameters.frictionCoeff, springK: sceneParameters.springK, springStart, maxTravel: maximum }, dt);
          inclineState = stepped.state;
          const tangent = { x: Math.cos(theta), y: Math.sin(theta) };
          const origin = { x: rampStart.x + tangent.x * inclineState.position * 100, y: rampStart.y + tangent.y * inclineState.position * 100 };
          renderBody(block, origin, { x: tangent.x * inclineState.velocity, y: tangent.y * inclineState.velocity });
          const springAnchor = { x: rampStart.x + tangent.x * springStart * 100, y: rampStart.y + tangent.y * springStart * 100 };
          renderBody(secondary, springAnchor, { x: 0, y: 0 });
          const energy = inclineSpringEnergy(inclineState, { mass: sceneParameters.mass1, gravity: g, angleRadians: theta, muStatic: sceneParameters.frictionCoeff * 1.2, muKinetic: sceneParameters.frictionCoeff, springK: sceneParameters.springK, springStart, maxTravel: maximum });
          return { body: "Block", position: { x: tangent.x * inclineState.position, y: tangent.y * inclineState.position }, velocity: { x: tangent.x * inclineState.velocity, y: tangent.y * inclineState.velocity }, forces: stepped.forces, kinetic: energy.kinetic, potential: energy.gravitational + energy.spring, thermal: energy.thermalLoss, collision: 0, time: inclineState.time } satisfies CompoundSnapshot;
        }
        if (experiment === "pendulumCollision") {
          const length = sceneParameters.lengthOrRadius / 100;
          pendulumState = stepPendulumCollision(pendulumState, { bobMass: sceneParameters.mass1, blockMass: sceneParameters.mass2, length, gravity: g, restitution: sceneParameters.restitution, muKinetic: sceneParameters.frictionCoeff, dt, bobRadiusPx: 20, blockWidthPx: 42, blockHeightPx: 30, trackOffsetPx: 15, pixelsPerMeter: 100 });
          const bobX = pivot.x + length * 100 * Math.sin(pendulumState.angle);
          const bobY = pivot.y + length * 100 * Math.cos(pendulumState.angle);
          renderBody(bob, { x: bobX, y: bobY }, { x: length * Math.cos(pendulumState.angle) * pendulumState.angularVelocity, y: -length * Math.sin(pendulumState.angle) * pendulumState.angularVelocity });
          const blockX = pivot.x + pendulumState.blockPosition * 100;
          renderBody(secondary, { x: blockX, y: trackY }, { x: pendulumState.blockVelocity, y: 0 });
          const selectedBob = sceneParameters.activeBody !== "Block";
          let forces: ForceSnapshot;
          let position: { x: number; y: number }; let velocity: { x: number; y: number };
          if (selectedBob) {
            const radial = { x: Math.sin(pendulumState.angle), y: Math.cos(pendulumState.angle) };
            const speed = length * pendulumState.angularVelocity;
            const tensionMagnitude = Math.max(0, sceneParameters.mass1 * (speed * speed / length + g * Math.cos(pendulumState.angle)));
            forces = decomposeForces({ mass: sceneParameters.mass1, gravity: { x: 0, y: g }, normal: { x: 0, y: -1 }, tangent: { x: 1, y: 0 }, velocityAlongTangent: length * Math.cos(pendulumState.angle) * pendulumState.angularVelocity, contact: false, muStatic: 0, muKinetic: 0, tension: { x: -radial.x * tensionMagnitude, y: -radial.y * tensionMagnitude } });
            position = { x: length * Math.sin(pendulumState.angle), y: length * Math.cos(pendulumState.angle) }; velocity = { x: length * Math.cos(pendulumState.angle) * pendulumState.angularVelocity, y: -length * Math.sin(pendulumState.angle) * pendulumState.angularVelocity };
          } else {
            forces = decomposeForces({ mass: sceneParameters.mass2, gravity: { x: 0, y: g }, normal: { x: 0, y: -1 }, tangent: { x: 1, y: 0 }, velocityAlongTangent: pendulumState.blockVelocity, contact: pendulumState.collided, muStatic: sceneParameters.frictionCoeff, muKinetic: sceneParameters.frictionCoeff });
            position = { x: pendulumState.blockPosition, y: 0 }; velocity = { x: pendulumState.blockVelocity, y: 0 };
          }
          const energy = pendulumCollisionEnergy(pendulumState, { bobMass: sceneParameters.mass1, blockMass: sceneParameters.mass2, length, gravity: g });
          return { body: selectedBob ? "Bob" : "Block", position, velocity, forces, kinetic: energy.kinetic, potential: energy.potential, thermal: energy.thermalLoss, collision: energy.collisionLoss, time: pendulumState.time } satisfies CompoundSnapshot;
        }
        const theta = sceneParameters.inclineAngle * Math.PI / 180;
        const stepped = stepInclinedAtwood(atwoodState, { inclineMass: sceneParameters.mass1, hangingMass: sceneParameters.mass2, angleRadians: theta, gravity: g, muStatic: sceneParameters.frictionCoeff * 1.2, muKinetic: sceneParameters.frictionCoeff, dt });
        atwoodState = stepped.state;
        const tangent = { x: -Math.cos(theta), y: Math.sin(theta) };
        const blockStart = { x: pulley.x + tangent.x * Math.min(1.5, rampLength / 200), y: pulley.y + 12 + tangent.y * Math.min(1.5, rampLength / 200) };
        const blockOrigin = { x: blockStart.x - tangent.x * atwoodState.position * 100, y: blockStart.y - tangent.y * atwoodState.position * 100 };
        const hangOrigin = { x: pulley.x, y: pulley.y + 35 + atwoodState.position * 100 };
        renderBody(block, blockOrigin, { x: -tangent.x * atwoodState.velocity, y: -tangent.y * atwoodState.velocity });
        renderBody(secondary, hangOrigin, { x: 0, y: atwoodState.velocity });
        const selectedHang = sceneParameters.activeBody === "Hanging mass";
        const forces = selectedHang
          ? decomposeForces({ mass: sceneParameters.mass2, gravity: { x: 0, y: g }, normal: { x: 0, y: -1 }, tangent: { x: 0, y: 1 }, velocityAlongTangent: atwoodState.velocity, contact: false, muStatic: 0, muKinetic: 0, tension: { x: 0, y: -stepped.tension } })
          : stepped.forces;
        const energy = inclinedAtwoodEnergy(atwoodState, { inclineMass: sceneParameters.mass1, hangingMass: sceneParameters.mass2, angleRadians: theta, gravity: g, initialPosition: 0 });
        const blockV = { x: -tangent.x * atwoodState.velocity, y: -tangent.y * atwoodState.velocity };
        return { body: selectedHang ? "Hanging mass" : "Incline mass", position: selectedHang ? { x: 0, y: atwoodState.position } : { x: -tangent.x * atwoodState.position, y: -tangent.y * atwoodState.position }, velocity: selectedHang ? { x: 0, y: atwoodState.velocity } : blockV, forces, kinetic: energy.kinetic, potential: energy.potential, thermal: energy.thermalLoss, collision: energy.collisionLoss, time: atwoodState.time } satisfies CompoundSnapshot;
      };
      Events.on(engine, "afterUpdate", () => {
        const dt = Math.min(0.04, Math.max(0, engine.timing.lastDelta / 1000 || 1 / 60));
        publish(makeSnapshot(dt));
      });
      Events.on(render, "afterRender", () => {
        const ctx = render.context;
        if (experiment === "pendulumCollision") {
          drawStyledGround(ctx, width, trackY + 18, height);
          ctx.strokeStyle = "#64748B"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, trackY + 18); ctx.lineTo(width, trackY + 18); ctx.stroke();
          ctx.strokeStyle = "#94A3B8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pivot.x, pivot.y); ctx.lineTo(bob.position.x, bob.position.y); ctx.stroke(); drawPivotJoint(ctx, pivot.x, pivot.y, 7, "#38BDF8");
          drawStyledCircle(ctx, bob.position.x, bob.position.y, 20, "amber", `${sceneParameters.mass1}kg`);
          drawStyledBox(ctx, secondary.position.x, secondary.position.y, 42, 30, 0, "cyan", `${sceneParameters.mass2}kg`);
        } else {
          drawStyledGround(ctx, width, height - 24, height);
          ctx.save(); ctx.translate(track.position.x, track.position.y); ctx.rotate(track.angle); ctx.fillStyle = "#334155"; ctx.fillRect(-rampLength / 2, -8, rampLength, 16); ctx.restore();
          drawStyledBox(ctx, block.position.x, block.position.y, 42, 30, track.angle, "amber", `${sceneParameters.mass1}kg`);
          if (experiment === "inclineSpring") {
            const theta = sceneParameters.inclineAngle * Math.PI / 180; const tangent = { x: Math.cos(theta), y: Math.sin(theta) };
            const anchor = { x: rampStart.x + tangent.x * Math.min(rampLength / 100 * 0.61, 2.8) * 100, y: rampStart.y + tangent.y * Math.min(rampLength / 100 * 0.61, 2.8) * 100 };
            drawHelicalSpring(ctx, anchor.x, anchor.y, block.position.x, block.position.y, 8, 8, "#F59E0B");
          } else {
            ctx.strokeStyle = "#94A3B8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(block.position.x, block.position.y); ctx.lineTo(pulley.x, pulley.y); ctx.lineTo(secondary.position.x, secondary.position.y); ctx.stroke(); ctx.fillStyle = "#CBD5E1"; ctx.beginPath(); ctx.arc(pulley.x, pulley.y, 12, 0, Math.PI * 2); ctx.fill();
            drawStyledBox(ctx, secondary.position.x, secondary.position.y, 38, 30, 0, "cyan", `${sceneParameters.mass2}kg`);
          }
        }
        if (sceneParameters.showFbd && displaySnapshot) drawForceVectors(ctx, displaySnapshot.body === "Hanging mass" ? secondary.position.x : displaySnapshot.body === "Bob" ? bob.position.x : block.position.x, displaySnapshot.body === "Hanging mass" ? secondary.position.y : displaySnapshot.body === "Bob" ? bob.position.y : block.position.y, displaySnapshot.forces);
        drawScientificGridBehind(ctx, width, height);
      });
      Composite.add(engine.world, [track, block, secondary, bob]);
      updateScene = parameters => {
        const selectedBody = experiment === "inclineSpring" ? "Block" : experiment === "pendulumCollision" ? (parameters.activeBody === "Block" ? "Block" : "Bob") : (parameters.activeBody === "Hanging mass" ? "Hanging mass" : "Incline mass");
        sceneParameters = { ...parameters, activeBody: selectedBody };
        if (parameters.resetKey !== previousReset) { previousReset = parameters.resetKey; resetRun(); }
        track.angle = (experiment === "inclinedAtwood" ? -1 : 1) * parameters.inclineAngle * Math.PI / 180;
        const theta = parameters.inclineAngle * Math.PI / 180;
        rampStart = { x: rampCenter.x - Math.cos(theta) * rampLength / 2, y: rampCenter.y + (experiment === "inclinedAtwood" ? 1 : -1) * Math.sin(theta) * rampLength / 2 };
        pulley.x = rampCenter.x + Math.cos(theta) * rampLength / 2; pulley.y = rampCenter.y - Math.sin(theta) * rampLength / 2 - 12;
        trackY = pivot.y + parameters.lengthOrRadius + 15;
      };
    } else if (experiment === "atwood") {
      engine.gravity.y = 0;
      const pulleyX = width / 2;
      const pulleyY = isMobile ? 65 : 80;
      const pulleyRadius = isMobile ? 32 : 40;
      const maxTravel = isMobile ? 95 : 115;

      let offset = 0;
      let vel = 0;
      let accel = ((mass2 - mass1) / (mass1 + mass2)) * gReal * 0.04;

      const pulley = Bodies.circle(pulleyX, pulleyY, pulleyRadius, {
        isStatic: true,
        render: { fillStyle: "#1E293B", strokeStyle: "#94A3B8", lineWidth: 3 },
      });
      const axle = Bodies.circle(pulleyX, pulleyY, 7, { isStatic: true, render: { fillStyle: "#F97316" } });

      const size1 = (isMobile ? 30 : 36) + mass1 * 2.8;
      const size2 = (isMobile ? 30 : 36) + mass2 * 2.8;
      const baseY = isMobile ? 195 : 230;
      let currentSize1 = size1;
      let currentSize2 = size2;
      let currentMass1 = mass1;
      let currentMass2 = mass2;

      const box1 = Bodies.rectangle(pulleyX - pulleyRadius, baseY, size1, size1, {
        isStatic: true,
        render: { fillStyle: "#38BDF8", strokeStyle: "#7DD3FC", lineWidth: 2 },
      });
      const box2 = Bodies.rectangle(pulleyX + pulleyRadius, baseY, size2, size2, {
        isStatic: true,
        render: { fillStyle: "#F97316", strokeStyle: "#FDBA74", lineWidth: 2 },
      });

      Events.on(engine, "beforeUpdate", () => {
        if (Math.abs(offset) < maxTravel) {
          vel += accel * 0.1;
          offset += vel;
          if (offset > maxTravel) offset = maxTravel;
          if (offset < -maxTravel) offset = -maxTravel;
        }
        Body.setPosition(box1, { x: pulleyX - pulleyRadius, y: baseY - offset });
        Body.setPosition(box2, { x: pulleyX + pulleyRadius, y: baseY + offset });
      });

      Events.on(render, "afterRender", () => {
        const ctx = render.context;
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(pulleyX, 15);
        ctx.lineTo(pulleyX, pulleyY);
        ctx.stroke();

        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(pulleyX - pulleyRadius, pulleyY);
        ctx.lineTo(box1.position.x, box1.position.y - currentSize1 / 2);
        ctx.moveTo(pulleyX + pulleyRadius, pulleyY);
        ctx.lineTo(box2.position.x, box2.position.y - currentSize2 / 2);
        ctx.stroke();

        drawStyledCircle(ctx, pulleyX, pulleyY, pulleyRadius, "slate");
        drawPivotJoint(ctx, pulleyX, pulleyY, 8, "#F59E0B");

        drawStyledBox(ctx, box1.position.x, box1.position.y, currentSize1, currentSize1, 0, "cyan", `${currentMass1}kg`);
        drawStyledBox(ctx, box2.position.x, box2.position.y, currentSize2, currentSize2, 0, "amber", `${currentMass2}kg`);

        if (Math.abs(vel) > 0.04) {
          const vArrow = Math.max(-42, Math.min(42, vel * 12));
          drawVectorArrow(ctx, box1.position.x - currentSize1 / 2 - 12, box1.position.y, 0, -vArrow, "#22D3EE", "v₁");
          drawVectorArrow(ctx, box2.position.x + currentSize2 / 2 + 12, box2.position.y, 0, vArrow, "#F59E0B", "v₂");
        }

        drawScientificGridBehind(ctx, width, height);
      });

      Composite.add(engine.world, [pulley, axle, box1, box2]);
      updateScene = (parameters) => {
        const accelNext = ((parameters.mass2 - parameters.mass1) / (parameters.mass1 + parameters.mass2)) * realGravity(parameters.gravity) * 0.04;
        const desiredSize1 = (isMobile ? 30 : 36) + parameters.mass1 * 2.8;
        const desiredSize2 = (isMobile ? 30 : 36) + parameters.mass2 * 2.8;
        offset = 0;
        vel = 0;
        // Reuse the same bodies while reflecting the changed masses.
        Body.scale(box1, desiredSize1 / currentSize1, desiredSize1 / currentSize1);
        Body.scale(box2, desiredSize2 / currentSize2, desiredSize2 / currentSize2);
        currentSize1 = desiredSize1;
        currentSize2 = desiredSize2;
        currentMass1 = parameters.mass1;
        currentMass2 = parameters.mass2;
        Body.setPosition(box1, { x: pulleyX - pulleyRadius, y: baseY });
        Body.setPosition(box2, { x: pulleyX + pulleyRadius, y: baseY });
        // Keep the existing beforeUpdate handler in sync with the new acceleration.
        accel = accelNext;
      };
    } else if (experiment === "projectile") {
      const originX = isMobile ? 40 : 65;
      const groundY = height - 35;
      const scale = isMobile ? 5.5 : 9.5;
      const ground = Bodies.rectangle(width / 2, height - 18, width, 36, { isStatic: true, render: { fillStyle: "#1E293B" } });
      let currentTargetX = Math.min(width - 30, originX + targetDistance * scale);
      let currentTargetDistance = targetDistance;
      let currentLaunchRad = (launchAngle * Math.PI) / 180;
      const targetX = currentTargetX;
      const target = Bodies.rectangle(targetX, groundY - 22, 32, 44, {
        restitution: 0.3,
        render: { fillStyle: "#10B981", strokeStyle: "#34D399", lineWidth: 2 },
      });

      const rad = currentLaunchRad;
      const projectile = Bodies.circle(originX + Math.cos(rad) * 32, groundY - 18 - Math.sin(rad) * 32, 10, {
        restitution,
        frictionAir: 0.002,
        render: { fillStyle: "#F97316" },
      });

      const trail: { x: number; y: number }[] = [];
      const speedFactor = isMobile ? 0.75 : 0.98;
      let currentResetKey = resetKey;

      if (resetKey > 0) {
        Body.setVelocity(projectile, {
          x: Math.cos(rad) * launchPower * speedFactor,
          y: -Math.sin(rad) * launchPower * speedFactor,
        });
      } else {
        Body.setStatic(projectile, true);
      }

      Events.on(engine, "afterUpdate", () => {
        if (currentResetKey > 0 && projectile.position.y < groundY - 10 && projectile.position.x < width) {
          trail.push({ x: projectile.position.x, y: projectile.position.y });
        }
      });

      Events.on(render, "afterRender", () => {
        const ctx = render.context;
        drawStyledGround(ctx, width, groundY, height);

        ctx.font = "10px monospace";
        ctx.fillStyle = "#64748B";
        ctx.strokeStyle = "#334155";
        const step = isMobile ? 10 : 5;
        for (let m = 0; m <= 70; m += step) {
          const xPos = originX + m * scale;
          if (xPos < width - 15) {
            ctx.beginPath();
            ctx.moveTo(xPos, groundY);
            ctx.lineTo(xPos, groundY + 8);
            ctx.stroke();
            ctx.fillText(`${m}m`, xPos - 9, groundY + 21);
          }
        }

        drawTrajectoryTrail(ctx, trail, "#F59E0B");
        drawStyledBox(ctx, target.position.x, target.position.y, 32, 44, target.angle, "emerald");

        ctx.save();
        ctx.translate(originX, groundY - 18);
        ctx.rotate(-currentLaunchRad);
        ctx.fillStyle = "#38BDF8";
        ctx.fillRect(0, -7, 36, 14);
        ctx.restore();

        drawPivotJoint(ctx, originX, groundY - 14, 14, "#38BDF8");
        drawStyledCircle(ctx, projectile.position.x, projectile.position.y, 10, "amber");

        if (currentResetKey > 0 && projectile.speed > 0.4) {
          drawVectorArrow(
            ctx,
            projectile.position.x,
            projectile.position.y,
            projectile.velocity.x * 2.5,
            projectile.velocity.y * 2.5,
            "#22D3EE",
            "v",
          );
        }

        ctx.fillStyle = "#34D399";
        ctx.font = "bold 11px monospace";
        ctx.fillText(`${currentTargetDistance}m`, currentTargetX - 14, groundY - 52);

        drawScientificGridBehind(ctx, width, height);
      });

      Composite.add(engine.world, [ground, target, projectile]);
      updateScene = (parameters) => {
        engine.gravity.y = parameters.gravity;
        const radNext = (parameters.launchAngle * Math.PI) / 180;
        const targetXNext = Math.min(width - 30, originX + parameters.targetDistance * scale);
        currentLaunchRad = radNext;
        currentTargetX = targetXNext;
        currentTargetDistance = parameters.targetDistance;
        currentResetKey = parameters.resetKey;
        projectile.restitution = parameters.restitution;
        Body.setPosition(target, { x: targetXNext, y: groundY - 22 });
        Body.setPosition(projectile, {
          x: originX + Math.cos(radNext) * 32,
          y: groundY - 18 - Math.sin(radNext) * 32,
        });
        Body.setVelocity(projectile, { x: 0, y: 0 });
        Body.setAngularVelocity(projectile, 0);
        if (parameters.resetKey > 0) {
          const speedFactor = isMobile ? 0.75 : 0.98;
          Body.setStatic(projectile, false);
          Body.setVelocity(projectile, {
            x: Math.cos(radNext) * parameters.launchPower * speedFactor,
            y: -Math.sin(radNext) * parameters.launchPower * speedFactor,
          });
        } else {
          Body.setStatic(projectile, true);
        }
        trail.length = 0;
      };
    } else if (experiment === "pendulum") {
      const len = isMobile ? Math.min(180, lengthOrRadius * 0.75) : lengthOrRadius;
      const anchor = { x: width / 2, y: 45 };
      const bob = Bodies.circle(width / 2 + len * 0.7, 45 + len * 0.7, 22, {
        inertia: Infinity,
        friction: 0,
        frictionAir: 0.0005,
        render: { fillStyle: "transparent" },
      });
      const rod = Constraint.create({
        pointA: anchor,
        bodyB: bob,
        length: len,
        stiffness: 1,
        render: { strokeStyle: "#38BDF8", lineWidth: 2.5 },
      });
      const trail: { x: number; y: number }[] = [];
      let currentLen = len;

      Events.on(engine, "afterUpdate", () => {
        trail.push({ x: bob.position.x, y: bob.position.y });
        if (trail.length > 40) trail.shift();
      });

      Events.on(render, "afterRender", () => {
        const ctx = render.context;
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.arc(anchor.x, anchor.y, currentLen, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        drawTrajectoryTrail(ctx, trail, "#22D3EE");
        drawPivotJoint(ctx, anchor.x, anchor.y, 7, "#22D3EE");
        drawStyledCircle(ctx, bob.position.x, bob.position.y, 22, "amber", "m");
        if (bob.speed > 0.3) {
          drawVectorArrow(ctx, bob.position.x, bob.position.y, bob.velocity.x * 3, bob.velocity.y * 3, "#22D3EE", "v");
        }
        drawScientificGridBehind(ctx, width, height);
      });

      Composite.add(engine.world, [bob, rod]);
      updateScene = (parameters) => {
        const lenNext = isMobile ? Math.min(180, parameters.lengthOrRadius * 0.75) : parameters.lengthOrRadius;
        currentLen = lenNext;
        rod.length = lenNext;
        rod.stiffness = 1;
        Body.setPosition(bob, { x: width / 2 + lenNext * 0.7, y: 45 + lenNext * 0.7 });
        Body.setVelocity(bob, { x: 0, y: 0 });
        Body.setAngularVelocity(bob, 0);
        engine.gravity.y = parameters.gravity;
        trail.length = 0;
      };
    } else if (experiment === "circular") {
      engine.gravity.y = 0;
      const cx = width / 2;
      const cy = height / 2;
      let angle = 0;
      let sceneAngularSpeed = angularSpeed;
      let radius = Math.min(isMobile ? 115 : 155, lengthOrRadius * 0.7);

      const centerPin = Bodies.circle(cx, cy, 9, { isStatic: true, render: { fillStyle: "transparent" } });
      const orbiter = Bodies.circle(cx + radius, cy, 18, { isStatic: true, render: { fillStyle: "transparent" } });
      const trail: { x: number; y: number }[] = [];

      Events.on(engine, "beforeUpdate", () => {
        angle += sceneAngularSpeed;
        const nx = cx + Math.cos(angle) * radius;
        const ny = cy + Math.sin(angle) * radius;
        Body.setPosition(orbiter, { x: nx, y: ny });
        trail.push({ x: nx, y: ny });
        if (trail.length > 42) trail.shift();
      });

      Events.on(render, "afterRender", () => {
        const ctx = render.context;
        ctx.save();
        ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        drawTrajectoryTrail(ctx, trail, "#22D3EE");

        ctx.strokeStyle = "rgba(56, 189, 248, 0.6)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(orbiter.position.x, orbiter.position.y);
        ctx.stroke();

        drawPivotJoint(ctx, cx, cy, 9, "#22D3EE");
        drawStyledCircle(ctx, orbiter.position.x, orbiter.position.y, 18, "amber");

        const tangentLen = Math.min(55, Math.max(22, sceneAngularSpeed * 450));
        const tx = -Math.sin(angle) * tangentLen;
        const ty = Math.cos(angle) * tangentLen;
        drawVectorArrow(ctx, orbiter.position.x, orbiter.position.y, tx, ty, "#22D3EE", "v");

        const inwardLen = Math.min(48, Math.max(18, sceneAngularSpeed * 380));
        const fx = -Math.cos(angle) * inwardLen;
        const fy = -Math.sin(angle) * inwardLen;
        drawVectorArrow(ctx, orbiter.position.x, orbiter.position.y, fx, fy, "#10B981", "Fc");

        drawScientificGridBehind(ctx, width, height);
      });

      Composite.add(engine.world, [centerPin, orbiter]);
      updateScene = (parameters) => {
        radius = Math.min(isMobile ? 115 : 155, parameters.lengthOrRadius * 0.7);
        angle = 0;
        Body.setPosition(orbiter, { x: cx + radius, y: cy });
        sceneAngularSpeed = parameters.angularSpeed;
        trail.length = 0;
      };
    } else if (experiment === "friction") {
      const ground = Bodies.rectangle(width / 2, height - 25, width, 50, {
        isStatic: true,
        friction: frictionCoeff,
        render: { fillStyle: "transparent" },
      });
      const block = Bodies.rectangle(80, height - 75, 60, 50, {
        mass: mass1,
        friction: frictionCoeff,
        frictionStatic: frictionCoeff * 1.2,
        render: { fillStyle: "transparent" },
      });
      let sceneAppliedForce = appliedForce;
      let sceneFrictionCoeff = frictionCoeff;
      let sceneMass = mass1;

      Events.on(engine, "beforeUpdate", () => {
        if (block.position.x < width - 60) {
          Body.applyForce(block, block.position, { x: sceneAppliedForce * 0.00015, y: 0 });
        }
      });

      Events.on(render, "afterRender", () => {
        const ctx = render.context;
        drawStyledGround(ctx, width, height - 50, height);
        drawStyledBox(ctx, block.position.x, block.position.y, 60, 50, block.angle, "amber", `${sceneMass}kg`);

        if (sceneAppliedForce > 0) {
          const fLen = Math.min(75, Math.max(18, sceneAppliedForce * 1.1));
          drawVectorArrow(ctx, block.position.x + 30, block.position.y, fLen, 0, "#10B981", "F");
        }
        if (block.speed > 0.1 || (sceneAppliedForce > 0 && sceneFrictionCoeff > 0)) {
          const fricLen = Math.min(55, Math.max(14, sceneFrictionCoeff * 55));
          drawVectorArrow(ctx, block.position.x - 30, block.position.y + 16, -fricLen, 0, "#22D3EE", "f");
        }
        drawScientificGridBehind(ctx, width, height);
      });

      Composite.add(engine.world, [ground, block]);
      updateScene = (parameters) => {
        sceneAppliedForce = parameters.appliedForce;
        sceneFrictionCoeff = parameters.frictionCoeff;
        sceneMass = parameters.mass1;
        ground.friction = parameters.frictionCoeff;
        block.friction = parameters.frictionCoeff;
        block.frictionStatic = parameters.frictionCoeff * 1.2;
        Body.setMass(block, parameters.mass1);
        Body.setPosition(block, { x: 80, y: height - 75 });
        Body.setVelocity(block, { x: 0, y: 0 });
        Body.setAngularVelocity(block, 0);
        engine.gravity.y = parameters.gravity;
      };
    } else if (experiment === "collision2d") {
      engine.gravity.y = 0;
      const y = height * .55;
      const first = Bodies.circle(width * .28, y, 26, { restitution, friction: 0, frictionAir: 0, render: { fillStyle: "transparent" } });
      const second = Bodies.circle(width * .72, y, 34, { restitution, friction: 0, frictionAir: 0, render: { fillStyle: "transparent" } });
      const resetCollision = (p: MechanicsParameters) => {
        Body.setMass(first, p.mass1); Body.setMass(second, p.mass2); first.restitution = second.restitution = p.restitution;
        Body.setPosition(first, { x: width * .28, y }); Body.setPosition(second, { x: width * .72, y });
        Body.setVelocity(first, { x: (p.velocity1 ?? 5) * 2.2, y: 0 }); Body.setVelocity(second, { x: (p.velocity2 ?? -2) * 2.2, y: 0 });
      };
      Events.on(render, "afterRender", () => {
        const ctx = render.context; ctx.strokeStyle = "#475569"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(20, y + 40); ctx.lineTo(width - 20, y + 40); ctx.stroke();
        drawStyledCircle(ctx, first.position.x, first.position.y, 26, "amber", `${mass1}kg`); drawStyledCircle(ctx, second.position.x, second.position.y, 34, "cyan", `${mass2}kg`);
        drawVectorArrow(ctx, first.position.x, first.position.y - 34, first.velocity.x * 3, 0, "#FBBF24", "v1"); drawVectorArrow(ctx, second.position.x, second.position.y - 42, second.velocity.x * 3, 0, "#67E8F9", "v2"); drawScientificGridBehind(ctx, width, height);
      });
      Composite.add(engine.world, [first, second]);
      let previousReset = -1; let previousConfig = "";
      updateScene = parameters => {
        const config = `${parameters.mass1},${parameters.mass2},${parameters.velocity1},${parameters.velocity2}`;
        if (parameters.resetKey !== previousReset || config !== previousConfig) { previousReset = parameters.resetKey; previousConfig = config; resetCollision(parameters); }
        first.restitution = second.restitution = parameters.restitution;
      };
      resetCollision({ mass1, mass2, restitution, velocity1, velocity2 } as MechanicsParameters);
    } else if (experiment === "cradle") {
      const r = isMobile ? 20 : 25;
      const startX = width / 2 - r * 4;
      const startY = 65;
      const cradleBodies: Matter.Body[] = [];
      const cradleOrigins: { x: number; y: number }[] = [];
      for (let i = 0; i < 5; i++) {
        const x = startX + i * (r * 2 + 2);
        const circle = Bodies.circle(x, startY + (isMobile ? 160 : 195), r, {
          inertia: Infinity,
          restitution,
          friction: 0,
          frictionAir: 0.0001,
          render: { fillStyle: "transparent" },
        });
        const constraint = Constraint.create({
          pointA: { x, y: startY },
          bodyB: circle,
          render: { strokeStyle: "#64748B", lineWidth: 2 },
        });
        Composite.add(engine.world, [circle, constraint]);
        cradleBodies.push(circle);
        cradleOrigins.push({ x, y: startY + (isMobile ? 160 : 195) });
        if (i === 0) Body.translate(circle, { x: isMobile ? -90 : -140, y: -60 });
      }

      Events.on(render, "afterRender", () => {
        const ctx = render.context;
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(startX - 20, startY);
        ctx.lineTo(startX + 4 * (r * 2 + 2) + 20, startY);
        ctx.stroke();

        cradleOrigins.forEach((origin) => {
          drawPivotJoint(ctx, origin.x, startY, 5, "#38BDF8");
        });

        cradleBodies.forEach((circle, i) => {
          drawStyledCircle(ctx, circle.position.x, circle.position.y, r, i === 0 ? "amber" : "cyan");
          if (circle.speed > 0.5) {
            drawVectorArrow(ctx, circle.position.x, circle.position.y, circle.velocity.x * 2.5, circle.velocity.y * 2.5, "#10B981");
          }
        });

        drawScientificGridBehind(ctx, width, height);
      });

      updateScene = (parameters) => {
        cradleBodies.forEach((circle, i) => {
          circle.restitution = parameters.restitution;
          Body.setVelocity(circle, { x: 0, y: 0 });
          Body.setAngularVelocity(circle, 0);
          const origin = cradleOrigins[i];
          if (i === 0) {
            Body.setPosition(circle, {
              x: origin.x + (isMobile ? -90 : -140),
              y: origin.y - 60,
            });
          } else {
            Body.setPosition(circle, origin);
          }
        });
        engine.gravity.y = parameters.gravity;
      };
    } else if (experiment === "spring") {
      const anchor = { x: width / 2, y: 50 };
      const bob = Bodies.rectangle(width / 2, isMobile ? 210 : 260, 65, 65, {
        restitution: 0.8,
        frictionAir: 0.005,
        render: { fillStyle: "transparent" },
      });
      const spring = Constraint.create({
        pointA: anchor,
        bodyB: bob,
        stiffness: 0.03,
        damping: 0.01,
        render: { visible: false },
      });
      const trail: { x: number; y: number }[] = [];

      Events.on(engine, "afterUpdate", () => {
        trail.push({ x: bob.position.x, y: bob.position.y });
        if (trail.length > 32) trail.shift();
      });

      Events.on(render, "afterRender", () => {
        const ctx = render.context;
        drawTrajectoryTrail(ctx, trail, "#22D3EE");
        drawHelicalSpring(ctx, anchor.x, anchor.y, bob.position.x, bob.position.y - 32, 10, 11, "#F59E0B");
        drawPivotJoint(ctx, anchor.x, anchor.y, 7, "#F59E0B");
        drawStyledBox(ctx, bob.position.x, bob.position.y, 65, 65, bob.angle, "cyan", "m");

        if (Math.abs(bob.velocity.y) > 0.4) {
          drawVectorArrow(ctx, bob.position.x + 44, bob.position.y, 0, bob.velocity.y * 3, "#22D3EE", "v");
        }
        drawScientificGridBehind(ctx, width, height);
      });

      Composite.add(engine.world, [bob, spring]);
      updateScene = (parameters) => {
        engine.gravity.y = parameters.gravity;
        spring.stiffness = 0.03;
        spring.damping = 0.01;
        Body.setPosition(bob, { x: width / 2, y: isMobile ? 210 : 260 });
        Body.setVelocity(bob, { x: 0, y: 0 });
        Body.setAngularVelocity(bob, 0);
        trail.length = 0;
      };
    }

    const mouse = Mouse.create(render.canvas);
    const mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.2, render: { visible: false } },
    });
    Composite.add(engine.world, mouseConstraint);

    if (updateScene) {
      sceneRuntimeRef.current = { update: updateScene };
    }

    if (experiment !== "inclineSpring" && experiment !== "pendulumCollision" && experiment !== "inclinedAtwood") {
      let lastSampleTime = -Infinity;
      let lastUiTime = -Infinity;
      Events.on(engine, "afterUpdate", () => {
        const body = engine.world.bodies.find(candidate => !candidate.isStatic && !candidate.isSensor)
          ?? engine.world.bodies.find(candidate => !candidate.isSensor);
        const time = engine.timing.timestamp / 1000;
        if (!body) return;
        const mass = body.mass;
        const vx = body.velocity.x * 0.01;
        const vy = body.velocity.y * 0.01;
        const kinetic = 0.5 * mass * (vx * vx + vy * vy);
        const potential = mass * 9.81 * Math.max(0, (height - body.position.y) * 0.01);
        const weight = { x: 0, y: mass * 9.81 };
        const normal = { x: 0, y: body.position.y >= height - 30 ? -mass * 9.81 : 0 };
        const snapshot: CompoundSnapshot = {
          body: body.label || "Simulation body",
          position: { x: body.position.x * 0.01, y: body.position.y * 0.01 },
          velocity: { x: vx, y: vy },
          forces: { weight, normal, staticFriction: { x: 0, y: 0 }, kineticFriction: { x: 0, y: 0 }, tension: { x: 0, y: 0 }, spring: { x: 0, y: 0 } },
          kinetic,
          potential,
          thermal: 0,
          collision: 0,
          time,
        };
        if (time - lastUiTime >= 0.1) {
          lastUiTime = time;
          setCompoundSnapshot(snapshot);
        }
        if (time - lastSampleTime >= 0.05) {
          lastSampleTime = time;
          samplesRef.current.push({ time_s: time, x_m: snapshot.position.x, y_m: snapshot.position.y, vx_m_s: vx, vy_m_s: vy, force_x_N: 0, force_y_N: mass * 9.81, weight_N: mass * 9.81, normal_N: Math.hypot(normal.x, normal.y), kinetic_J: kinetic, potential_J: potential, thermal_J: 0, collision_loss_J: 0 });
          setSampleCount(samplesRef.current.length);
        }
      });
    }

    Render.run(render);
    const runner = Runner.create();
    runnerRef.current = runner;

    return () => {
      sceneRuntimeRef.current = null;
      runnerRef.current = null;
      engineRef.current = null;
      Render.stop(render);
      Runner.stop(runner);
      Composite.clear(engine.world, false);
      Engine.clear(engine);
      render.canvas.remove();
      samplesRef.current.length = 0;
      setSampleCount(0);
      setCompoundSnapshot(null);
    };
  }, [experiment]);
  /* eslint-enable react-hooks/exhaustive-deps */

  useEffect(() => {
    sceneRuntimeRef.current?.update({
      gravity,
      restitution,
      resetKey,
      launchAngle,
      launchPower,
      targetDistance,
      mass1,
      mass2,
      frictionCoeff,
      appliedForce,
      lengthOrRadius,
      angularSpeed,
      inclineAngle,
      springK,
      releaseAngle,
      showFbd,
      activeBody,
      forces,
      velocity1,
      velocity2,
    });
  }, [gravity, restitution, resetKey, launchAngle, launchPower, targetDistance, mass1, mass2, frictionCoeff, appliedForce, lengthOrRadius, angularSpeed, inclineAngle, springK, releaseAngle, showFbd, activeBody, forces, velocity1, velocity2]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
      <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Sliders className="w-4 h-4" />
            <span>Curriculum Experiments</span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            12 Labs
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: "atwood", label: "Pulley (Atwood)" },
            { id: "projectile", label: "Projectile Motion" },
            { id: "pendulum", label: "Simple Pendulum" },
            { id: "freefall", label: "Force Equilibrium" },
            { id: "circular", label: "Circular Motion" },
            { id: "friction", label: "Newton & Friction" },
            { id: "cradle", label: "Momentum Cradle" },
            { id: "spring", label: "Hooke's Spring" },
            { id: "inclineSpring", label: "Incline + Spring" },
            { id: "pendulumCollision", label: "Pendulum Collision" },
            { id: "inclinedAtwood", label: "Inclined Atwood" },
            { id: "collision2d", label: "2D Elastic/Inelastic Collision" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
          onClick={() => { setRunning(false); if (runnerRef.current) Matter.Runner.stop(runnerRef.current); setExperiment(item.id as ExperimentType); }}
              className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                experiment === item.id
                  ? "bg-amber-500/15 border-amber-500/70 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.15)]"
                  : "border-slate-800 bg-[#0B0F19]/60 text-slate-400 hover:border-slate-700 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {experiment !== "circular" && (
          <LabSlider
            label="Gravity (g)"
            valueDisplay={`${gReal.toFixed(1)} m/s²`}
            min={0.2}
            max={2.5}
            step={0.1}
            value={gravity}
            onChange={setGravity}
            accent="amber"
          />
        )}

        {experiment === "freefall" && <section className="space-y-2 rounded-xl border border-slate-800 bg-[#0B0F19] p-3">
          <div className="flex items-center justify-between"><span className="text-xs font-bold text-white">Three applied forces</span><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${equilibrium.isBalanced ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"}`}>{equilibrium.isBalanced ? "EQUILIBRIUM" : "UNBALANCED"}</span></div>
          {forces.map((force, index) => <div key={index} className="grid grid-cols-[32px_1fr_1fr] items-center gap-2 text-[10px] text-slate-300"><b>F{index + 1}</b><label>N <input aria-label={`F${index + 1} magnitude (N)`} type="number" min="0" max="30" step="0.5" value={force.magnitude} onChange={event => setForces(current => current.map((item, i) => i === index ? { ...item, magnitude: Math.max(0, parseNumericInput(event.target.value)) } : item))} className="w-full rounded bg-slate-900 p-1" /></label><label>° <input aria-label={`F${index + 1} angle`} type="number" min="0" max="360" value={force.angleDegrees} onChange={event => setForces(current => current.map((item, i) => i === index ? { ...item, angleDegrees: Math.max(0, Math.min(360, parseNumericInput(event.target.value))) } : item))} className="w-full rounded bg-slate-900 p-1" /></label></div>)}
          <div className="text-[10px] text-slate-400">ΣFx {equilibrium.sumFx.toFixed(2)} N · ΣFy {equilibrium.sumFy.toFixed(2)} N</div>
          <button type="button" onClick={() => { const balance = forceEquilibrium(forces.slice(0, 2)).equilibrant; setForces(current => current.map((force, i) => i === 2 ? { magnitude: balance.magnitude, angleDegrees: balance.angleDegrees } : force)); }} className="w-full rounded-lg bg-cyan-500/15 px-3 py-2 text-xs font-bold text-cyan-200">Apply Equilibrant (Auto-Balance)</button>
        </section>}

        {experiment === "collision2d" && <>
          <LabSlider label="Mass 1 (m1)" valueDisplay={`${mass1} kg`} min={1} max={10} step={1} value={mass1} onChange={setMass1} accent="amber" validationMessage="Mass must be greater than 0" />
          <LabSlider label="Mass 2 (m2)" valueDisplay={`${mass2} kg`} min={1} max={10} step={1} value={mass2} onChange={setMass2} accent="cyan" validationMessage="Mass must be greater than 0" />
          <LabSlider label="Initial velocity v1" valueDisplay={`${velocity1} m/s`} min={-10} max={10} step={0.5} value={velocity1} onChange={setVelocity1} accent="amber" />
          <LabSlider label="Initial velocity v2" valueDisplay={`${velocity2} m/s`} min={-10} max={10} step={0.5} value={velocity2} onChange={setVelocity2} accent="cyan" />
          <LabSlider label="Restitution (e)" valueDisplay={restitution.toFixed(2)} min={0} max={1} step={0.05} value={restitution} onChange={setRestitution} accent="emerald" />
        </>}

        {experiment === "projectile" && (
          <>
            <LabSlider
              label={
                <span className="text-emerald-300 flex items-center gap-1">
                  <Target className="w-3 h-3" /> Target Distance (x)
                </span>
              }
              valueDisplay={`${targetDistance} m`}
              min={15}
              max={65}
              step={1}
              value={targetDistance}
              onChange={setTargetDistance}
              accent="emerald"
            />
            <LabSlider
              label="Launch Angle (θ)"
              valueDisplay={`${launchAngle}°`}
              min={15}
              max={80}
              step={1}
              value={launchAngle}
              onChange={setLaunchAngle}
              accent="cyan"
              validationMessage="Mass must be greater than 0"
            />
            <LabSlider
              label="Initial Velocity (v₀)"
              valueDisplay={`${launchPower} m/s`}
              min={10}
              max={28}
              step={1}
              value={launchPower}
              onChange={setLaunchPower}
              accent="cyan"
            />
            <div className="bg-[#0B0F19] border border-slate-800 p-2.5 rounded-xl text-xs flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5 text-cyan-400" /> Theoretical Range
              </span>
              <span className="text-cyan-300 font-mono font-bold">{theoreticalRange} m</span>
            </div>
          </>
        )}

        {(experiment === "atwood" || experiment === "inclineSpring" || experiment === "pendulumCollision" || experiment === "inclinedAtwood") && (
          <>
            <LabSlider
              label="Mass 1 (m₁)"
              valueDisplay={`${mass1} kg`}
              min={1}
              max={10}
              step={1}
              value={mass1}
              onChange={setMass1}
              accent="cyan"
            />
            <LabSlider
              label="Mass 2 (m₂)"
              valueDisplay={`${mass2} kg`}
              min={1}
              max={10}
              step={1}
              value={mass2}
              onChange={setMass2}
              accent="amber"
              validationMessage="Mass must be greater than 0"
            />
          </>
        )}

        {(experiment === "pendulum" || experiment === "circular" || experiment === "pendulumCollision") && (
          <LabSlider
            label={experiment === "pendulum" || experiment === "pendulumCollision" ? "String Length (L)" : "Orbit Radius (r)"}
            valueDisplay={`${(lengthOrRadius / 100).toFixed(2)} m`}
            min={100}
            max={240}
            step={10}
            value={lengthOrRadius}
            onChange={setLengthOrRadius}
            accent="cyan"
          />
        )}

        {experiment === "circular" && (
          <LabSlider
            label="Angular Speed (ω)"
            valueDisplay={`${(angularSpeed * 60).toFixed(1)} rad/s`}
            min={0.01}
            max={0.12}
            step={0.01}
            value={angularSpeed}
            onChange={setAngularSpeed}
            accent="amber"
          />
        )}

        {experiment === "friction" && (
          <>
            <LabSlider
              label="Applied Force (F)"
              valueDisplay={`${appliedForce} N`}
              min={0}
              max={60}
              step={5}
              value={appliedForce}
              onChange={setAppliedForce}
              accent="amber"
            />
            <LabSlider
              label="Friction Coeff (μ)"
              valueDisplay={`${frictionCoeff}`}
              min={0}
              max={1}
              step={0.05}
              value={frictionCoeff}
              onChange={setFrictionCoeff}
              accent="cyan"
            />
          </>
        )}

        {experiment === "cradle" && (
          <LabSlider
            label="Elasticity (Restitution)"
            valueDisplay={`${(restitution * 100).toFixed(0)}%`}
            min={0.1}
            max={1}
            step={0.05}
            value={restitution}
            onChange={setRestitution}
            accent="cyan"
          />
        )}

        {(experiment === "inclineSpring" || experiment === "pendulumCollision" || experiment === "inclinedAtwood") && <>
          {(experiment === "inclineSpring" || experiment === "inclinedAtwood") && <LabSlider label="Incline Angle (θ)" valueDisplay={`${inclineAngle}°`} min={5} max={60} step={1} value={inclineAngle} onChange={setInclineAngle} accent="amber" />}
          <LabSlider label="Track Friction (μk)" valueDisplay={frictionCoeff.toFixed(2)} min={0} max={1} step={0.05} value={frictionCoeff} onChange={setFrictionCoeff} accent="cyan" />
          {experiment === "inclineSpring" && <LabSlider label="Spring Stiffness (k)" valueDisplay={`${springK} N/m`} min={20} max={180} step={5} value={springK} onChange={setSpringK} accent="emerald" />}
          {experiment === "pendulumCollision" && <LabSlider label="Restitution (e)" valueDisplay={restitution.toFixed(2)} min={0} max={1} step={0.05} value={restitution} onChange={setRestitution} accent="emerald" />}
          {experiment === "pendulumCollision" && <LabSlider label="Release Angle" valueDisplay={`${releaseAngle}°`} min={15} max={70} step={1} value={releaseAngle} onChange={setReleaseAngle} accent="amber" />}
          <label className="text-xs text-slate-300">Active body <select className="ml-2 rounded bg-slate-900 p-1" value={experiment === "inclineSpring" ? "Block" : experiment === "pendulumCollision" ? (activeBody === "Block" ? "Block" : "Bob") : (activeBody === "Hanging mass" ? "Hanging mass" : "Incline mass")} onChange={event => setActiveBody(event.target.value)}>
            {(experiment === "pendulumCollision" ? ["Bob", "Block"] : experiment === "inclinedAtwood" ? ["Incline mass", "Hanging mass"] : ["Block"]).map(body => <option key={body}>{body}</option>)}
          </select></label>
        </>}

        {!(["inclineSpring", "pendulumCollision", "inclinedAtwood"] as ExperimentType[]).includes(experiment) && <label className="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" checked={showFbd} onChange={event => setShowFbd(event.target.checked)} />Show FBD</label>}

        {!experimentValid && <p className="text-[11px] text-rose-400">Enter positive values for the required mass, length, speed, or gravity fields before starting.</p>}
        <div className="mt-auto flex flex-wrap gap-1.5">
          <button type="button" disabled={!experimentValid} onClick={() => { if (!running) { setResetKey(k => k + 1); if (engineRef.current) engineRef.current.timing.timeScale = speed; if (runnerRef.current && engineRef.current) Matter.Runner.run(runnerRef.current, engineRef.current); setRunning(true); } else { if (runnerRef.current) Matter.Runner.stop(runnerRef.current); setRunning(false); } }} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-bold text-slate-950 disabled:opacity-40"><Play className="h-4 w-4" />{running ? "Pause" : "Play / Launch"}</button>
          <button type="button" onClick={() => { if (engineRef.current) Matter.Engine.update(engineRef.current, 1000/60); }} className="rounded-lg bg-slate-800 px-3 py-2 text-xs text-white">Step</button>
          <button type="button" onClick={() => { if (runnerRef.current) Matter.Runner.stop(runnerRef.current); setRunning(false); setResetKey(k => k + 1); }} className="rounded-lg bg-slate-800 px-3 py-2 text-xs text-white">Reset</button>
          {[0.5,1,2].map(value=><button key={value} type="button" onClick={()=>{setSpeed(value);if(engineRef.current)engineRef.current.timing.timeScale=value;}} className={`rounded px-2 py-1 text-[10px] ${speed===value?"bg-cyan-500 text-slate-950":"bg-slate-800 text-slate-300"}`}>{value}x</button>)}
        </div>
      </div>

      <div className="lg:col-span-3 flex flex-col gap-4">
        <div className="bg-[#0B0F19] border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
          <div className="bg-[#0F1626] px-4 py-2.5 border-b border-slate-800 flex justify-between items-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
              2D Rigid Body Physics Workspace
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              Vectors · Trails · Grid
            </span>
          </div>
          <div ref={sceneRef} className="w-full overflow-hidden" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          <FormulaCard
            title={info.title}
            primaryFormula={info.formula}
            secondaryFormula={info.secondaryFormula}
            symbols={info.symbols}
            description={info.desc}
            accent="cyan"
          />

          <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
              <Gauge className="w-4 h-4" />
              <span className="text-white">Live Analytical Telemetry</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {info.metrics.map((m) => (
                <div key={m.label} className="bg-[#0B0F19] border border-slate-800/80 rounded-xl p-3">
                  <span className="text-[10px] text-slate-400 block mb-1">{m.label}</span>
                  <span className={`text-base sm:text-lg font-mono font-bold ${m.color}`}>{m.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
              <Lightbulb className="w-4 h-4" />
              <span className="text-white">Interactive Lab Objective</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{info.challenge}</p>
            <span className="text-[10px] text-slate-500 pt-1 border-t border-slate-800/80">
              Adjust parameters on the left &amp; click Launch / Reset
            </span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 text-xs text-slate-300">
            <div className="font-bold text-cyan-300 mb-3">Selected body forces · N</div>
            {showFbd && compoundSnapshot ? <div className="grid grid-cols-2 gap-2">{Object.entries(compoundSnapshot.forces).map(([name, force]) => <span key={name}>{name}: {Math.hypot(force.x, force.y).toFixed(2)} N</span>)}</div> : <p className="text-slate-500">Enable Show FBD to display vectors and force values.</p>}
            <div className="mt-2 text-slate-500">Subject: {compoundSnapshot?.body ?? activeBody}</div>
          </section>
          <section className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 text-xs text-slate-300">
            <div className="font-bold text-amber-300 mb-3">System energy · J</div>
            {compoundSnapshot ? <>
              {(() => { const sum = Math.abs(compoundSnapshot.kinetic) + Math.abs(compoundSnapshot.potential) + compoundSnapshot.thermal + compoundSnapshot.collision; const width = (value: number) => `${sum ? Math.min(100, Math.abs(value) / sum * 100) : 0}%`; return <div className="flex h-3 overflow-hidden rounded bg-slate-800"><span className="bg-cyan-400" style={{ width: width(compoundSnapshot.kinetic) }} /><span className="bg-amber-400" style={{ width: width(compoundSnapshot.potential) }} /><span className="bg-rose-400" style={{ width: width(compoundSnapshot.thermal) }} /><span className="bg-violet-500" style={{ width: width(compoundSnapshot.collision) }} /></div>; })()}
              <div className="mt-3 grid grid-cols-2 gap-2"><span>KE {compoundSnapshot.kinetic.toFixed(3)}</span><span>PE {compoundSnapshot.potential.toFixed(3)}</span><span>Friction heat {compoundSnapshot.thermal.toFixed(3)}</span><span>Collision loss {compoundSnapshot.collision.toFixed(3)}</span></div>
            </> : <p className="text-slate-500">Reset or launch to start a run.</p>}
            <button type="button" disabled={!sampleCount} onClick={() => { try { const blob = new Blob([mechanicsSamplesToCsv(samplesRef.current)], { type: "text/csv;charset=utf-8" }); const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = "mechanics-run.csv"; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); } catch { /* Keep the in-memory recorder available if the browser blocks downloads. */ } }} className="mt-3 rounded bg-emerald-700 px-3 py-2 disabled:opacity-40">Export CSV ({sampleCount})</button>
          </section>
        </div>
      </div>
    </div>
  );
}
