import assert from "node:assert/strict";
import test from "node:test";
import {
  atwoodTelemetry,
  circularTelemetry,
  freeFallTelemetry,
  frictionTelemetry,
  pendulumTelemetry,
  projectileTelemetry,
} from "../lib/physics/mechanics.ts";
import {
  deriveWaveValues,
  generateWaveChartData,
} from "../lib/physics/waves.ts";

test("mechanics telemetry retains current default values and display rounding", () => {
  assert.deepEqual(atwoodTelemetry(3, 6, 1), {
    acceleration: 3.2666666666666666,
    tension: 39.2,
  });
  const projectile = projectileTelemetry(1, 45, 20);
  assert.equal(projectile.theoreticalRange.toFixed(1), "54.0");
  assert.equal(projectile.maxHeight.toFixed(1), "13.5");
  assert.equal(pendulumTelemetry(180, 1).frequency.toFixed(2), "0.37");
  assert.equal(freeFallTelemetry(1).impactVelocity.toFixed(2), "14.00");
  const circular = circularTelemetry(180, 0.05, 3);
  assert.equal(circular.centripetalForce.toFixed(1), "72.9");
  assert.equal(circular.tangentialSpeed.toFixed(2), "8.10");
  assert.deepEqual(frictionTelemetry(3, 1, 0.3), {
    maxStaticFriction: 10.584,
    kineticFriction: 8.82,
  });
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
  const standing = generateWaveChartData(
    "standing", 340, 3, 4, 3, 4, 0, 2, false,
  );
  const quantum = generateWaveChartData(
    "standing", 340, 3, 4, 3, 4, 0, 2, true,
  );
  const packet = generateWaveChartData(
    "packet", 340, 3, 4, 3, 4, 0, 2, false,
  );

  assert.equal(superposition.length, 101);
  assert.deepEqual(superposition[0], { x: 0, primary: 0, secondary: 0, resultant: 0 });
  assert.deepEqual(standing[25], { x: 25, primary: 6.4, secondary: -6.4, resultant: 0 });
  assert.deepEqual(quantum[25], { x: 25, primary: 8, secondary: 0, resultant: 5.6 });
  assert.equal(packet.length, 121);
  assert.deepEqual(packet[60], { x: 60, primary: 7.2, secondary: 7.2, resultant: -7.2 });
});
