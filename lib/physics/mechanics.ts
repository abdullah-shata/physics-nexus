export const PIXELS_PER_METER = 100;
export const METERS_PER_PIXEL = 1 / PIXELS_PER_METER;

export function realGravity(gravity: number): number {
  return gravity;
}

export function forceEquilibrium(forces: { magnitude: number; angleDegrees: number }[]) {
  const components = forces.map(({ magnitude, angleDegrees }) => {
    if (!Number.isFinite(magnitude) || magnitude < 0 || !Number.isFinite(angleDegrees)) throw new RangeError("Forces require finite non-negative magnitudes and finite angles");
    const angle = angleDegrees * Math.PI / 180;
    return { x: magnitude * Math.cos(angle), y: magnitude * Math.sin(angle) };
  });
  const sumFx = components.reduce((sum, force) => sum + force.x, 0);
  const sumFy = components.reduce((sum, force) => sum + force.y, 0);
  const magnitude = Math.hypot(sumFx, sumFy);
  return { sumFx, sumFy, resultant: { magnitude, angleDegrees: (Math.atan2(sumFy, sumFx) * 180 / Math.PI + 360) % 360 }, equilibrant: { magnitude, angleDegrees: (Math.atan2(-sumFy, -sumFx) * 180 / Math.PI + 360) % 360 }, isBalanced: magnitude < 1e-9, components };
}

export function projectileTelemetry(gravity: number, angleDegrees: number, power: number) {
  const gReal = realGravity(gravity);
  const v0Real = power;
  if (!Number.isFinite(gReal) || gReal <= 0 || !Number.isFinite(v0Real) || v0Real < 0 || !Number.isFinite(angleDegrees)) {
    return { theoreticalRange: 0, maxHeight: 0, flightTime: 0 };
  }
  const angleRadians = (angleDegrees * Math.PI) / 180;
  return {
    theoreticalRange: (v0Real * v0Real * Math.sin(2 * angleRadians)) / gReal,
    maxHeight: Math.pow(v0Real * Math.sin(angleRadians), 2) / (2 * gReal),
    flightTime: (2 * v0Real * Math.sin(angleRadians)) / gReal,
  };
}

export function atwoodTelemetry(mass1: number, mass2: number, gravity: number) {
  const gReal = realGravity(gravity);
  const totalMass = mass1 + mass2;
  if (!Number.isFinite(totalMass) || totalMass <= 0 || !Number.isFinite(mass1) || !Number.isFinite(mass2) || !Number.isFinite(gReal) || gReal < 0) {
    return { acceleration: 0, tension: 0 };
  }
  return {
    acceleration: ((mass2 - mass1) / totalMass) * gReal,
    tension: ((2 * mass1 * mass2) / totalMass) * gReal,
  };
}

export function atwoodEnergy(mass1: number, mass2: number, gravity: number, deltaY: number, velocity: number) {
  const gReal = realGravity(gravity);
  if (![mass1, mass2, gReal, deltaY, velocity].every(Number.isFinite) || mass1 < 0 || mass2 < 0 || mass1 + mass2 <= 0 || gReal < 0) {
    return { kinetic: 0, potential: 0 };
  }
  const kinetic = 0.5 * (mass1 + mass2) * velocity * velocity;
  const potential = (mass1 - mass2) * gReal * deltaY;
  return { kinetic, potential };
}

export function pendulumTelemetry(lengthPixels: number, gravity: number) {
  const gReal = realGravity(gravity);
  if (!Number.isFinite(lengthPixels) || lengthPixels <= 0 || !Number.isFinite(gReal) || gReal <= 0) {
    return { period: 0, frequency: 0 };
  }
  const lengthMeters = lengthPixels * METERS_PER_PIXEL;
  const period = 2 * Math.PI * Math.sqrt(lengthMeters / gReal);
  const roundedPeriod = Number(period.toFixed(2));
  return { period, frequency: roundedPeriod > 0 ? 1 / roundedPeriod : 0 };
}

export function freeFallTelemetry(gravity: number, dropHeight = 10) {
  const gReal = realGravity(gravity);
  if (!Number.isFinite(gReal) || gReal < 0 || !Number.isFinite(dropHeight) || dropHeight < 0) {
    return { gravity: 0, impactVelocity: 0 };
  }
  return {
    gravity: gReal,
    impactVelocity: Math.sqrt(2 * gReal * dropHeight),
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

export type ForceVector = { x: number; y: number };
export type ForceName = "weight" | "normal" | "staticFriction" | "kineticFriction" | "tension" | "spring";
export type ForceDecompositionInput = {
  mass: number;
  gravity: ForceVector;
  normal: ForceVector;
  tangent: ForceVector;
  velocityAlongTangent: number;
  contact: boolean;
  muStatic: number;
  muKinetic: number;
  applied?: ForceVector;
  tension?: ForceVector;
  spring?: ForceVector;
};
export type ForceSnapshot = Record<ForceName, ForceVector>;

const zeroForce = (): ForceVector => ({ x: 0, y: 0 });
const addForce = (...vectors: ForceVector[]): ForceVector => vectors.reduce((sum, vector) => ({ x: sum.x + vector.x, y: sum.y + vector.y }), zeroForce());
const scaleForce = (vector: ForceVector, scalar: number): ForceVector => ({ x: vector.x * scalar, y: vector.y * scalar });
const dotForce = (a: ForceVector, b: ForceVector) => a.x * b.x + a.y * b.y;
const normalizeForce = (vector: ForceVector): ForceVector => { const magnitude = Math.hypot(vector.x, vector.y); return magnitude ? scaleForce(vector, 1 / magnitude) : zeroForce(); };
const finiteVector = (v: ForceVector) => Number.isFinite(v.x) && Number.isFinite(v.y);

/** SI force decomposition. Normal/tangent are directions; optional forces are explicit world-space vectors. */
export function decomposeForces(input: ForceDecompositionInput): ForceSnapshot {
  const { mass, gravity, normal, tangent, contact, muStatic, muKinetic, velocityAlongTangent } = input;
  const applied = input.applied ?? zeroForce(); const tension = input.tension ?? zeroForce(); const spring = input.spring ?? zeroForce();
  if (![mass, muStatic, muKinetic, velocityAlongTangent].every(Number.isFinite) || mass < 0 || muStatic < 0 || muKinetic < 0 || [gravity, normal, tangent, applied, tension, spring].some(v => !finiteVector(v))) throw new RangeError("Force inputs must be finite and physical");
  const weight = scaleForce(gravity, mass);
  const n = normalizeForce(normal); const t = normalizeForce(tangent);
  const normalMagnitude = contact ? Math.max(0, -dotForce(addForce(weight, applied, tension, spring), n)) : 0;
  const normalForce = normalMagnitude > 0 ? scaleForce(n, normalMagnitude) : zeroForce();
  const withoutFriction = addForce(weight, normalForce, applied, tension, spring);
  const tangentDemand = dotForce(withoutFriction, t);
  const staticLimit = muStatic * normalMagnitude;
  let staticFriction = zeroForce(); let kineticFriction = zeroForce();
  if (contact && Math.abs(tangentDemand) <= staticLimit && Math.abs(tangentDemand) > 1e-12) staticFriction = scaleForce(t, -tangentDemand);
  else if (contact && normalMagnitude > 0) {
    const direction = Math.abs(velocityAlongTangent) > 1e-7 ? Math.sign(velocityAlongTangent) : Math.sign(tangentDemand);
    kineticFriction = scaleForce(t, -direction * muKinetic * normalMagnitude);
  }
  return { weight, normal: normalForce, staticFriction, kineticFriction, tension, spring };
}

export type InclineSpringState = { position: number; velocity: number; thermalLoss: number; time: number };
export type InclineSpringParameters = { mass: number; gravity: number; angleRadians: number; muStatic: number; muKinetic: number; springK: number; springStart: number; maxTravel: number };
export function stepInclineSpring(state: InclineSpringState, parameters: InclineSpringParameters, dt: number) {
  if (![state.position,state.velocity,state.thermalLoss,state.time,parameters.mass,parameters.gravity,parameters.angleRadians,parameters.muStatic,parameters.muKinetic,parameters.springK,parameters.springStart,parameters.maxTravel,dt].every(Number.isFinite) || parameters.mass <= 0 || parameters.gravity < 0 || parameters.springK < 0 || parameters.muStatic < 0 || parameters.muKinetic < 0 || dt < 0) throw new RangeError("Invalid incline spring state");
  const normal = { x: -Math.sin(parameters.angleRadians), y: -Math.cos(parameters.angleRadians) };
  const tangent = { x: Math.cos(parameters.angleRadians), y: Math.sin(parameters.angleRadians) };
  const normalN = parameters.mass * parameters.gravity * Math.cos(parameters.angleRadians);
  const staticLimit = parameters.muStatic * normalN;
  const accelerationAndFriction = (position: number, velocity: number) => {
    const compressionAtPosition = Math.max(0, position - parameters.springStart);
    const springAtPosition = -parameters.springK * compressionAtPosition;
    const tangentialDrive = parameters.mass * parameters.gravity * Math.sin(parameters.angleRadians) + springAtPosition;
    const staticFriction = Math.abs(velocity) < 1e-7 && Math.abs(tangentialDrive) <= staticLimit ? -tangentialDrive : 0;
    const friction = staticFriction || (Math.abs(velocity) < 1e-7 && Math.abs(tangentialDrive) < 1e-12 ? 0 : -Math.sign(Math.abs(velocity) > 1e-7 ? velocity : tangentialDrive) * parameters.muKinetic * normalN);
    return { acceleration: (tangentialDrive + friction) / parameters.mass, friction };
  };
  const start = accelerationAndFriction(state.position, state.velocity);
  const predictedPosition = state.position + state.velocity * dt + 0.5 * start.acceleration * dt * dt;
  const predictedVelocity = state.velocity + start.acceleration * dt;
  const end = accelerationAndFriction(predictedPosition, predictedVelocity);
  const position = Math.min(parameters.maxTravel, Math.max(0, predictedPosition));
  let velocity = state.velocity + 0.5 * (start.acceleration + end.acceleration) * dt;
  if ((position === 0 && velocity < 0) || (position === parameters.maxTravel && velocity > 0)) velocity = 0;
  const displacement = position - state.position;
  const frictionWork = Math.abs(0.5 * (start.friction + end.friction) * displacement);
  const next = { position, velocity, thermalLoss: state.thermalLoss + frictionWork, time: state.time + dt };
  const currentCompression = Math.max(0, position - parameters.springStart);
  const currentSpring = scaleForce(tangent, -parameters.springK * currentCompression);
  const forces = decomposeForces({ mass: parameters.mass, gravity: { x: 0, y: parameters.gravity }, normal, tangent, velocityAlongTangent: next.velocity, contact: true, muStatic: parameters.muStatic, muKinetic: parameters.muKinetic, spring: currentSpring });
  return { state: next, forces, compression: currentCompression };
}

export function inclineSpringEnergy(state: InclineSpringState, parameters: InclineSpringParameters) {
  const height = (parameters.maxTravel - state.position) * Math.sin(parameters.angleRadians);
  const compression = Math.max(0, state.position - parameters.springStart);
  const kinetic = 0.5 * parameters.mass * state.velocity ** 2;
  const gravitational = parameters.mass * parameters.gravity * height;
  const spring = 0.5 * parameters.springK * compression ** 2;
  return { kinetic, gravitational, spring, thermalLoss: state.thermalLoss, total: kinetic + gravitational + spring + state.thermalLoss };
}

export type PendulumCollisionState = { angle: number; angularVelocity: number; blockPosition: number; blockVelocity: number; collided: boolean; thermalLoss: number; collisionLoss: number; time: number };
export function stepPendulumCollision(state: PendulumCollisionState, input: { bobMass: number; blockMass: number; length: number; gravity: number; restitution: number; muKinetic: number; dt: number; bobRadiusPx: number; blockWidthPx: number; blockHeightPx: number; trackOffsetPx: number; pixelsPerMeter: number }) {
  const { bobMass, blockMass, length, gravity, restitution, muKinetic, dt, bobRadiusPx, blockWidthPx, blockHeightPx, trackOffsetPx, pixelsPerMeter } = input;
  if (![bobMass,blockMass,length,gravity,restitution,muKinetic,dt,bobRadiusPx,blockWidthPx,blockHeightPx,trackOffsetPx,pixelsPerMeter,state.angle,state.angularVelocity,state.blockPosition,state.blockVelocity,state.thermalLoss,state.collisionLoss,state.time].every(Number.isFinite) || bobMass <= 0 || blockMass <= 0 || length <= 0 || gravity < 0 || restitution < 0 || restitution > 1 || muKinetic < 0 || dt < 0 || bobRadiusPx <= 0 || blockWidthPx <= 0 || blockHeightPx <= 0 || trackOffsetPx < 0 || pixelsPerMeter <= 0) throw new RangeError("Invalid pendulum collision state");
  const next = { ...state };
  next.angularVelocity += -(gravity / length) * Math.sin(next.angle) * dt;
  const priorAngle = next.angle; next.angle += next.angularVelocity * dt;
  const horizontalContactAngle = Math.asin(Math.min(1, (bobRadiusPx + blockWidthPx / 2) / (length * pixelsPerMeter)));
  const verticalAllowance = bobRadiusPx + blockHeightPx / 2 - trackOffsetPx;
  const verticalContactAngle = verticalAllowance <= 0 ? 0 : Math.acos(Math.max(-1, Math.min(1, 1 - verticalAllowance / (length * pixelsPerMeter))));
  const contactAngle = Math.min(horizontalContactAngle, verticalContactAngle);
  const contactThreshold = -contactAngle;
  const crossedFirstContact = priorAngle <= contactThreshold && next.angle >= contactThreshold;
  const beganOverlappedAndMovingIn = priorAngle > contactThreshold && priorAngle < 0 && next.angle > priorAngle;
  if (verticalAllowance >= 0 && !next.collided && next.angularVelocity > 0 && (crossedFirstContact || beganOverlappedAndMovingIn)) {
    const cosine = Math.cos(next.angle);
    const bobVelocityX = length * cosine * next.angularVelocity;
    const effectiveBobMass = bobMass / (cosine * cosine);
    const postBobVelocityX = ((effectiveBobMass - restitution * blockMass) * bobVelocityX + (1 + restitution) * blockMass * next.blockVelocity) / (effectiveBobMass + blockMass);
    const postBlock = ((1 + restitution) * effectiveBobMass * bobVelocityX + (blockMass - restitution * effectiveBobMass) * next.blockVelocity) / (effectiveBobMass + blockMass);
    next.collisionLoss += collisionEnergyLoss(effectiveBobMass, blockMass, bobVelocityX, next.blockVelocity, restitution);
    next.angularVelocity = postBobVelocityX / (length * cosine);
    next.blockVelocity = postBlock;
    next.collided = true;
  }
  const friction = next.blockVelocity === 0 ? 0 : -Math.sign(next.blockVelocity) * muKinetic * blockMass * gravity;
  const oldBlockPosition = next.blockPosition;
  const oldBlockVelocity = next.blockVelocity;
  const blockAcceleration = friction / blockMass;
  const candidateVelocity = oldBlockVelocity + blockAcceleration * dt;
  let displacement: number;
  if (oldBlockVelocity !== 0 && Math.sign(candidateVelocity) !== Math.sign(oldBlockVelocity)) {
    const stopTime = Math.min(dt, Math.abs(oldBlockVelocity / blockAcceleration));
    displacement = oldBlockVelocity * stopTime + 0.5 * blockAcceleration * stopTime ** 2;
    next.blockVelocity = 0;
  } else {
    next.blockVelocity = candidateVelocity;
    displacement = (oldBlockVelocity + candidateVelocity) * 0.5 * dt;
  }
  next.blockPosition = oldBlockPosition + displacement;
  next.thermalLoss += Math.abs(friction * displacement);
  next.time += dt;
  return next;
}

export function pendulumCollisionEnergy(state: PendulumCollisionState, input: { bobMass: number; blockMass: number; length: number; gravity: number }) {
  const bobKinetic = 0.5 * input.bobMass * (input.length * state.angularVelocity) ** 2;
  const blockKinetic = 0.5 * input.blockMass * state.blockVelocity ** 2;
  const bobPotential = input.bobMass * input.gravity * input.length * (1 - Math.cos(state.angle));
  return { kinetic: bobKinetic + blockKinetic, potential: bobPotential, thermalLoss: state.thermalLoss, collisionLoss: state.collisionLoss, total: bobKinetic + blockKinetic + bobPotential + state.thermalLoss + state.collisionLoss };
}

export type InclinedAtwoodState = { position: number; velocity: number; thermalLoss: number; collisionLoss: number; time: number };
export function stepInclinedAtwood(state: InclinedAtwoodState, input: { inclineMass: number; hangingMass: number; angleRadians: number; gravity: number; muStatic: number; muKinetic: number; dt: number; maxTravel?: number; endStopRestitution?: number }) {
  const { inclineMass, hangingMass, angleRadians, gravity, muStatic, muKinetic, dt } = input;
  const maxTravel = input.maxTravel ?? 1.2; const endStopRestitution = input.endStopRestitution ?? 0.45;
  if (![state.position,state.velocity,state.thermalLoss,state.collisionLoss,state.time,inclineMass,hangingMass,angleRadians,gravity,muStatic,muKinetic,dt,maxTravel,endStopRestitution].every(Number.isFinite) || inclineMass <= 0 || hangingMass <= 0 || angleRadians < 0 || angleRadians >= Math.PI / 2 || gravity < 0 || muStatic < 0 || muKinetic < 0 || dt < 0 || maxTravel <= 0 || endStopRestitution < 0 || endStopRestitution > 1) throw new RangeError("Invalid inclined Atwood state");
  const normal = inclineMass * gravity * Math.cos(angleRadians);
  const drive = hangingMass * gravity - inclineMass * gravity * Math.sin(angleRadians);
  const friction = Math.abs(state.velocity) < 1e-7 && Math.abs(drive) <= muStatic * normal ? -drive : -Math.sign(Math.abs(state.velocity) > 1e-7 ? state.velocity : drive) * muKinetic * normal;
  const acceleration = (drive + friction) / (inclineMass + hangingMass);
  const velocity = state.velocity + acceleration * dt;
  const candidatePosition = state.position + (state.velocity + velocity) * 0.5 * dt;
  let position = candidatePosition;
  let nextVelocity = Math.abs(velocity) < 1e-8 ? 0 : velocity;
  let collisionLoss = state.collisionLoss;
  let thermalLoss = state.thermalLoss;
  if (Math.abs(candidatePosition) > maxTravel) {
    position = Math.sign(candidatePosition) * maxTravel;
    const travelFraction = Math.max(0, Math.min(1, (position - state.position) / (candidatePosition - state.position)));
    const beforeImpact = state.velocity + acceleration * dt * travelFraction;
    nextVelocity = -beforeImpact * endStopRestitution;
    collisionLoss += 0.5 * (inclineMass + hangingMass) * (beforeImpact ** 2 - nextVelocity ** 2);
    thermalLoss += Math.abs(friction * (position - state.position));
  } else {
    thermalLoss += Math.abs(friction * (position - state.position));
  }
  const next = { position, velocity: nextVelocity, thermalLoss, collisionLoss, time: state.time + dt };
  const tension = hangingMass * (gravity - acceleration);
  const tangentDown = { x: -Math.cos(angleRadians), y: Math.sin(angleRadians) };
  const forces = decomposeForces({ mass: inclineMass, gravity: { x: 0, y: gravity }, normal: { x: -Math.sin(angleRadians), y: -Math.cos(angleRadians) }, tangent: tangentDown, velocityAlongTangent: -velocity, contact: normal > 0, muStatic, muKinetic, tension: scaleForce(tangentDown, -tension) });
  return { state: next, forces, acceleration, tension, normal, drive, staticEquilibrium: acceleration === 0 };
}

export function inclinedAtwoodEnergy(state: InclinedAtwoodState, input: { inclineMass: number; hangingMass: number; angleRadians: number; gravity: number; initialPosition: number }) {
  const kinetic = 0.5 * (input.inclineMass + input.hangingMass) * state.velocity ** 2;
  const potential = (input.inclineMass * Math.sin(input.angleRadians) - input.hangingMass) * input.gravity * state.position;
  const offset = Math.abs(potential) + Math.abs((input.inclineMass * Math.sin(input.angleRadians) - input.hangingMass) * input.gravity * input.initialPosition);
  return { kinetic, potential, thermalLoss: state.thermalLoss, collisionLoss: state.collisionLoss, total: kinetic + potential + state.thermalLoss + state.collisionLoss, displayOffset: offset };
}

export function collisionEnergyLoss(massA: number, massB: number, velocityA: number, velocityB: number, restitution: number) {
  if (![massA,massB,velocityA,velocityB,restitution].every(Number.isFinite) || massA < 0 || massB < 0 || restitution < 0 || restitution > 1) throw new RangeError("Invalid collision inputs");
  const reducedMass = massA + massB > 0 ? massA * massB / (massA + massB) : 0;
  return 0.5 * reducedMass * (1 - restitution ** 2) * (velocityA - velocityB) ** 2;
}

export type MechanicsCsvSample = Record<string, string | number | null | undefined>;
export const MECHANICS_CSV_COLUMNS = ["time_s","x_m","y_m","vx_m_s","vy_m_s","force_x_N","force_y_N","weight_N","normal_N","friction_N","tension_N","spring_N","kinetic_J","potential_J","thermal_J","collision_loss_J"] as const;
export function mechanicsSamplesToCsv(samples: MechanicsCsvSample[]) {
  const escape = (value: unknown) => { const s = value == null ? "" : String(value); return /[",\r\n]/.test(s) ? `"${s.replaceAll('"','""')}"` : s; };
  return [MECHANICS_CSV_COLUMNS.join(","), ...samples.map(row => MECHANICS_CSV_COLUMNS.map(column => escape(row[column])).join(","))].join("\r\n");
}
