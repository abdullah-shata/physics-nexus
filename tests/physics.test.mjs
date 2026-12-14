import assert from "node:assert/strict";
import test from "node:test";
import {
  atwoodEnergy,
  atwoodTelemetry,
  collisionEnergyLoss,
  circularTelemetry,
  decomposeForces,
  freeFallTelemetry,
  forceEquilibrium,
  frictionTelemetry,
  inclineSpringEnergy,
  inclinedAtwoodEnergy,
  mechanicsSamplesToCsv,
  pendulumTelemetry,
  pendulumCollisionEnergy,
  projectileTelemetry,
  realGravity,
  stepInclineSpring,
  stepInclinedAtwood,
  stepPendulumCollision,
} from "../lib/physics/mechanics.ts";
import { clampToRange, normalizeNumericDraft } from "../lib/numeric.ts";
import {
  deriveWaveValues,
  generateWaveChartData,
  quantumEnergyEv,
} from "../lib/physics/waves.ts";
import { formatSI, ohmsLawCurrent, solveParallelCircuit } from "../lib/physics/circuits.ts";

test("mechanics telemetry uses SI gravity and launch speed without hidden multipliers", () => {
  assert.equal(realGravity(9.8), 9.8);
  assert.deepEqual(atwoodTelemetry(3, 6, 9.8), {
    acceleration: 3.2666666666666666,
    tension: 39.2,
  });
  const atwoodDemo = atwoodTelemetry(2, 5, 9.8);
  assert.equal(atwoodDemo.acceleration.toFixed(2), "4.20");
  assert.equal(atwoodDemo.tension.toFixed(2), "28.00");
  assert.deepEqual(atwoodTelemetry(0, 0, 9.8), { acceleration: 0, tension: 0 });
  const atwoodE = atwoodEnergy(2, 5, 9.8, 0.5, Math.sqrt(4.2));
  assert.ok(Math.abs(atwoodE.kinetic + atwoodE.potential) < 1e-12);
  assert.deepEqual(atwoodEnergy(0, 0, 9.8, 1, 2), { kinetic: 0, potential: 0 });

  const projectile20 = projectileTelemetry(9.8, 45, 20);
  assert.equal(projectile20.theoreticalRange.toFixed(1), "40.8");
  assert.equal(projectile20.maxHeight.toFixed(1), "10.2");
  assert.equal(projectile20.flightTime.toFixed(2), "2.89");

  const projectile50 = projectileTelemetry(9.8, 45, 50);
  assert.equal(projectile50.theoreticalRange.toFixed(0), "255");
  assert.equal(projectile50.maxHeight.toFixed(1), "63.8");
  assert.equal(projectile50.flightTime.toFixed(1), "7.2");

  assert.equal(pendulumTelemetry(180, 9.8).frequency.toFixed(2), "0.37");
  assert.deepEqual(pendulumTelemetry(0, 9.8), { period: 0, frequency: 0 });
  assert.equal(freeFallTelemetry(9.8).impactVelocity.toFixed(2), "14.00");
  const circular = circularTelemetry(180, 0.05, 3);
  assert.equal(circular.centripetalForce.toFixed(1), "72.9");
  assert.equal(circular.tangentialSpeed.toFixed(2), "8.10");
  assert.deepEqual(frictionTelemetry(3, 9.8, 0.3), {
    maxStaticFriction: 10.584,
    kineticFriction: 8.82,
  });
});

test("numeric input normalization strips leading zeros and clamping enforces bounds", () => {
  assert.equal(normalizeNumericDraft("012"), "12");
  assert.equal(normalizeNumericDraft("05"), "5");
  assert.equal(normalizeNumericDraft("00.5"), "0.5");
  assert.equal(normalizeNumericDraft("-05"), "-5");
  assert.equal(clampToRange(12, 100, 800), 100);
  assert.equal(clampToRange(950, 100, 800), 800);
  assert.equal(clampToRange(350, 100, 800), 350);
});

test("force decomposition reports correct directions, static-to-kinetic transition and absent contact", () => {
  const base = { mass: 2, gravity: { x: 0, y: 9.8 }, normal: { x: 0, y: -1 }, tangent: { x: 1, y: 0 }, velocityAlongTangent: 0, contact: true, muStatic: 0.5, muKinetic: 0.3 };
  const held = decomposeForces({ ...base, applied: { x: 3, y: 0 } });
  assert.deepEqual(held.weight, { x: 0, y: 19.6 });
  assert.deepEqual(held.normal, { x: 0, y: -19.6 });
  assert.equal(held.staticFriction.x, -3);
  assert.deepEqual(held.kineticFriction, { x: 0, y: 0 });
  const sliding = decomposeForces({ ...base, applied: { x: 12, y: 0 }, velocityAlongTangent: 1 });
  assert.equal(sliding.staticFriction.x, 0);
  assert.ok(Math.abs(sliding.kineticFriction.x + 5.88) < 1e-12);
  const airborne = decomposeForces({ ...base, contact: false, spring: { x: 1, y: 2 } });
  assert.equal(airborne.normal.x, 0);
  assert.equal(airborne.normal.y, 0);
  assert.deepEqual(airborne.staticFriction, { x: 0, y: 0 });
  assert.deepEqual(airborne.spring, { x: 1, y: 2 });
  assert.throws(() => decomposeForces({ ...base, mass: -1 }));
});

test("incline spring state compresses, rebounds and balances friction work in SI units", () => {
  const parameters = { mass: 1, gravity: 9.8, angleRadians: Math.PI / 6, muStatic: 0, muKinetic: 0, springK: 80, springStart: 0.8, maxTravel: 2 };
  let state = { position: 0.2, velocity: 0, thermalLoss: 0, time: 0 };
  const initial = inclineSpringEnergy(state, parameters).total;
  let maximumPosition = state.position; let reachedSpring = false; let rebounded = false;
  for (let i = 0; i < 2400; i++) {
    state = stepInclineSpring(state, parameters, 1 / 120).state;
    if (state.position > parameters.springStart + 0.1) reachedSpring = true;
    if (reachedSpring) maximumPosition = Math.max(maximumPosition, state.position);
    if (reachedSpring && state.position < maximumPosition - 0.15) rebounded = true;
  }
  assert.ok(reachedSpring && rebounded);
  assert.ok(Math.abs(inclineSpringEnergy(state, parameters).total - initial) < 0.15);

  const rough = { ...parameters, muStatic: 0.3, muKinetic: 0.2 };
  let roughState = { position: 0.2, velocity: 0, thermalLoss: 0, time: 0 };
  const roughInitial = inclineSpringEnergy(roughState, rough).total;
  for (let i = 0; i < 1200; i++) roughState = stepInclineSpring(roughState, rough, 1 / 120).state;
  assert.ok(roughState.thermalLoss > 0);
  assert.ok(Math.abs(inclineSpringEnergy(roughState, rough).total - roughInitial) < 0.3);
});

test("pendulum collision dissipation stays separate from track friction work", () => {
  let state = { angle: -0.65, angularVelocity: 0, blockPosition: 0, blockVelocity: 0, collided: false, thermalLoss: 0, collisionLoss: 0, time: 0 };
  const parameters = { bobMass: 1, blockMass: 2, length: 1.8, gravity: 9.8, restitution: 0.4, muKinetic: 0.2, bobRadiusPx: 20, blockWidthPx: 42, blockHeightPx: 30, trackOffsetPx: 15, pixelsPerMeter: 100 };
  let impactAngle = Number.NaN;
  for (let i = 0; i < 600; i++) {
    const previous = state;
    state = stepPendulumCollision(state, { ...parameters, dt: 1 / 120 });
    if (!previous.collided && state.collided) impactAngle = state.angle;
  }
  assert.equal(state.collided, true);
  assert.ok(impactAngle < 0, "physical bob/block contact occurs before the centerline crossing");
  assert.ok(state.collisionLoss > 0);
  assert.ok(state.thermalLoss > 0);
  assert.ok(state.blockPosition > 0);
  assert.equal(pendulumCollisionEnergy(state, parameters).collisionLoss, state.collisionLoss);
  assert.ok(Math.abs(collisionEnergyLoss(1, 2, 4, 0, 0.4) - 4.48) < 1e-12);
});

test("inclined Atwood shares signed motion, static equilibrium and friction energy accounting", () => {
  const resting = stepInclinedAtwood({ position: 0, velocity: 0, thermalLoss: 0, collisionLoss: 0, time: 0 }, { inclineMass: 2, hangingMass: 2, angleRadians: 0, gravity: 9.8, muStatic: 1.2, muKinetic: 0.3, dt: 0.1 });
  assert.equal(resting.acceleration, 0);
  assert.equal(resting.tension, 19.6);
  assert.ok(Math.abs(resting.forces.normal.y + 19.6) < 1e-12);
  let state = { position: 0, velocity: 0, thermalLoss: 0, collisionLoss: 0, time: 0 };
  const parameters = { inclineMass: 2, hangingMass: 4, angleRadians: Math.PI / 6, gravity: 9.8, muStatic: 0.4, muKinetic: 0.2 };
  const initial = inclinedAtwoodEnergy(state, { ...parameters, initialPosition: 0 }).total;
  for (let i = 0; i < 1200; i++) state = stepInclinedAtwood(state, { ...parameters, dt: 1 / 120 }).state;
  assert.ok(state.position > 0 && state.thermalLoss > 0);
  const inclineForces = stepInclinedAtwood({ ...state, position: 0, velocity: 0 }, { ...parameters, dt: 1 / 120 }).forces;
  assert.ok(Math.abs(Math.hypot(inclineForces.normal.x, inclineForces.normal.y) - parameters.inclineMass * parameters.gravity * Math.cos(parameters.angleRadians)) < 1e-10);
  assert.ok(Math.abs(inclinedAtwoodEnergy(state, { ...parameters, initialPosition: 0 }).total - initial) < 0.5);
  const stopped = stepInclinedAtwood({ position: 0, velocity: 2, thermalLoss: 0, collisionLoss: 0, time: 0 }, { ...parameters, dt: 1, maxTravel: 0.1 });
  assert.ok(Math.abs(stopped.state.position) <= 0.1);
  assert.ok(stopped.state.collisionLoss > 0);
});

test("CSV exports finite run-relative telemetry with stable escaped columns", () => {
  const csv = mechanicsSamplesToCsv([{ time_s: 0.1, x_m: "1,2", force_x_N: -3, kinetic_J: 4 }]);
  const rows = csv.split("\r\n");
  assert.match(rows[0], /^time_s,x_m,y_m,vx_m_s,vy_m_s,force_x_N/);
  assert.equal(rows.length, 2);
  assert.match(rows[1], /"1,2"/);
});

test("wave derivations preserve frequency, phase, and velocities", () => {
  const values = deriveWaveValues(340, 3, 4, 90, 0.65);

  assert.equal(values.f1Hz, 300);
  assert.equal(values.f2Hz, 400);
  assert.equal(values.phaseVelocity, 340);
  assert.equal(values.groupVelocity, 221);
  assert.equal(values.phaseRad, Math.PI / 2);
});

test("wave chart samples preserve mode-specific output shapes and values", () => {
  const superposition = generateWaveChartData(
    "superposition", 340, 3, 4, 3, 4, 0, 2, false,
  );
  const animatedSuperposition = generateWaveChartData(
    "superposition", 340, 3, 4, 3, 4, 0, 2, false, 0.01,
  );
  const standing = generateWaveChartData(
    "standing", 340, 3, 4, 3, 4, 0, 2, false,
  );
  const quantum = generateWaveChartData(
    "standing", 340, 3, 4, 3, 4, 0, 2, true,
  );
  const packet = generateWaveChartData(
    "packet", 340, 3, 4, 3, 4, 0, 2, false,
  );
  const unconfigured = generateWaveChartData(
    "superposition", 0, 0, 0, 0, 0, 0, 0, false,
  );

  assert.equal(superposition.length, 101);
  assert.notDeepEqual(animatedSuperposition, superposition);
  assert.equal(unconfigured.length, 101);
  assert.ok(unconfigured.every(point => Number.isFinite(point.primary) && Number.isFinite(point.resultant)));
  assert.deepEqual(superposition[0], { x: 0, primary: 0, secondary: 0, resultant: 0 });
  assert.deepEqual(standing[25], { x: 25, primary: 6.4, secondary: -6.4, resultant: 0 });
  assert.deepEqual(quantum[25], { x: 25, primary: 2, secondary: 0, resultant: 1 });
  assert.deepEqual(quantum[75], { x: 75, primary: 2, secondary: 0, resultant: -1 });
  assert.equal(quantum[0].primary, 0);
  assert.equal(quantum[50].primary, 0);
  assert.equal(quantum[100].primary, 0);
  assert.ok(quantum.every(point => point.primary >= 0));
  assert.ok(Math.abs(quantumEnergyEv(2) / quantumEnergyEv(1) - 4) < 1e-12);
  assert.equal(packet.length, 121);
  assert.deepEqual(packet[60], { x: 60, primary: 7.2, secondary: 7.2, resultant: -7.2 });
});

test("circuit Ohm law and parallel branches solve current and format SI units", () => {
  assert.equal(ohmsLawCurrent(5, 100), 0.05);
  const solution = solveParallelCircuit(10, [100, 1000]);
  assert.deepEqual(solution.branchCurrentsA, [0.1, 0.01]);
  assert.equal(solution.totalCurrentA, 0.11);
  assert.ok(Math.abs(solution.totalResistanceOhm - 90.9090909091) < 1e-8);
  assert.equal(solution.powerW, 1.1);
  assert.equal(formatSI(0.05, "A"), "50 mA");
  assert.equal(formatSI(1000, "Ω"), "1 kΩ");
  assert.throws(() => ohmsLawCurrent(5, 0));
});

test('force equilibrium resolves vectors and computes the equilibrant', () => {
  const result = forceEquilibrium([{ magnitude: 10, angleDegrees: 0 }, { magnitude: 10, angleDegrees: 180 }, { magnitude: 5, angleDegrees: 90 }]);
  assert.ok(Math.abs(result.sumFx) < 1e-12);
  assert.ok(Math.abs(result.sumFy - 5) < 1e-12);
  assert.ok(Math.abs(result.resultant.magnitude - 5) < 1e-12);
  assert.equal(result.equilibrant.angleDegrees, 270);
  assert.equal(result.isBalanced, false);
  assert.equal(forceEquilibrium([{ magnitude: 10, angleDegrees: 0 }, { magnitude: 10, angleDegrees: 180 }]).isBalanced, true);
});

