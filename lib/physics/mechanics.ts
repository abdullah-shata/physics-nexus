export function realGravity(gravity: number): number {
  return gravity * 9.8;
}

export function projectileTelemetry(gravity: number, angleDegrees: number, power: number) {
  const gReal = realGravity(gravity);
  const v0Real = power * 1.15;
  const angleRadians = (angleDegrees * Math.PI) / 180;
  return {
    theoreticalRange: (v0Real * v0Real * Math.sin(2 * angleRadians)) / gReal,
    maxHeight: Math.pow(v0Real * Math.sin(angleRadians), 2) / (2 * gReal),
    flightTime: (2 * v0Real * Math.sin(angleRadians)) / gReal,
  };
}

export function atwoodTelemetry(mass1: number, mass2: number, gravity: number) {
  const gReal = realGravity(gravity);
  return {
    acceleration: ((mass2 - mass1) / (mass1 + mass2)) * gReal,
    tension: ((2 * mass1 * mass2) / (mass1 + mass2)) * gReal,
  };
}

export function pendulumTelemetry(lengthPixels: number, gravity: number) {
  const gReal = realGravity(gravity);
  const lengthMeters = lengthPixels / 100;
  const period = 2 * Math.PI * Math.sqrt(lengthMeters / gReal);
  return { period, frequency: 1 / Number(period.toFixed(2)) };
}

export function freeFallTelemetry(gravity: number, dropHeight = 10) {
  return {
    gravity: realGravity(gravity),
    impactVelocity: Math.sqrt(2 * realGravity(gravity) * dropHeight),
  };
}

export function circularTelemetry(
  lengthOrRadius: number,
  angularSpeed: number,
  mass: number,
) {
  const radiusMeters = Math.min(160, lengthOrRadius * 0.75) / 50;
  const omega = angularSpeed * 60;
  return {
    centripetalForce: mass * omega * omega * radiusMeters,
    tangentialSpeed: omega * radiusMeters,
  };
}

export function frictionTelemetry(
  mass: number,
  gravity: number,
  frictionCoefficient: number,
) {
  const normalForce = mass * realGravity(gravity);
  return {
    maxStaticFriction: frictionCoefficient * 1.2 * normalForce,
    kineticFriction: frictionCoefficient * normalForce,
  };
}
