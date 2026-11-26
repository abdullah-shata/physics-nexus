"use client";
import React, { useEffect, useRef, useState } from "react";
import Matter from "matter-js";
import { Sliders, Play, Target, Calculator, BookOpen, Gauge, Lightbulb } from "lucide-react";

type ExperimentType =
  | "atwood"
  | "projectile"
  | "pendulum"
  | "freefall"
  | "circular"
  | "friction"
  | "cradle"
  | "spring";

export default function MechanicsLab() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [experiment, setExperiment] = useState<ExperimentType>("atwood");
  const [gravity, setGravity] = useState(1);
  const [restitution, setRestitution] = useState(0.9);
  const [resetKey, setResetKey] = useState(0);

  const [launchAngle, setLaunchAngle] = useState(45);
  const [launchPower, setLaunchPower] = useState(20);
  const [targetDistance, setTargetDistance] = useState(40);

  const [mass1, setMass1] = useState(3);
  const [mass2, setMass2] = useState(6);

  const [frictionCoeff, setFrictionCoeff] = useState(0.3);
  const [appliedForce, setAppliedForce] = useState(30);

  const [lengthOrRadius, setLengthOrRadius] = useState(180);
  const [angularSpeed, setAngularSpeed] = useState(0.05);

  const gReal = gravity * 9.8;
  const v0Real = launchPower * 1.15;
  const theoreticalRange = ((v0Real * v0Real * Math.sin((2 * launchAngle * Math.PI) / 180)) / gReal).toFixed(1);
  const maxHeight = ((Math.pow(v0Real * Math.sin((launchAngle * Math.PI) / 180), 2)) / (2 * gReal)).toFixed(1);
  const flightTime = ((2 * v0Real * Math.sin((launchAngle * Math.PI) / 180)) / gReal).toFixed(2);

  const getExperimentInfo = () => {
    switch (experiment) {
      case "atwood": {
        const accel = (((mass2 - mass1) / (mass1 + mass2)) * gReal).toFixed(2);
        const tension = (((2 * mass1 * mass2) / (mass1 + mass2)) * gReal).toFixed(2);
        return {
          title: "Atwood's Machine (Newton's 2nd Law)",
          formula: "a = [(m₂ - m₁) / (m₁ + m₂)] · g   |   T = [2m₁m₂ / (m₁ + m₂)] · g",
          desc: "Coupled masses suspended over a frictionless pulley demonstrate net gravitational force and uniform linear acceleration.",
          metrics: [
            { label: "System Acceleration (a)", value: `${accel} m/s²`, color: "text-orange-400" },
            { label: "String Tension (T)", value: `${tension} N`, color: "text-cyan-400" },
          ],
          challenge: "Set m₁ = m₂ to observe static equilibrium (a = 0 m/s²), or maximize mass difference to observe peak acceleration.",
        };
      }
      case "projectile":
        return {
          title: "2D Kinematics & Projectile Trajectory",
          formula: "R = (v₀² · sin 2θ) / g   |   H_max = (v₀ · sin θ)² / 2g",
          desc: "Decomposes motion into constant horizontal velocity (vₓ) and constant vertical gravitational acceleration (-g).",
          metrics: [
            { label: "Theoretical Range (R)", value: `${theoreticalRange} m`, color: "text-cyan-400" },
            { label: "Max Height / Time", value: `${maxHeight} m / ${flightTime} s`, color: "text-emerald-400" },
          ],
          challenge: `Set Target Distance to ${targetDistance}m, calculate θ and v₀ using the formula, and hit the green target.`,
        };
      case "pendulum": {
        const L_m = lengthOrRadius / 100;
        const period = (2 * Math.PI * Math.sqrt(L_m / gReal)).toFixed(2);
        const freq = (1 / Number(period)).toFixed(2);
        return {
          title: "Simple Harmonic Motion (Pendulum)",
          formula: "T = 2π · √(L / g)   |   f = 1 / T",
          desc: "For small angles, oscillation period depends solely on string length (L) and gravity (g), independent of bob mass.",
          metrics: [
            { label: "Periodic Time (T)", value: `${period} s`, color: "text-cyan-400" },
            { label: "Oscillation Freq (f)", value: `${freq} Hz`, color: "text-orange-400" },
          ],
          challenge: "Quadruple the string length (L) and observe how the periodic time (T) doubles.",
        };
      }
      case "freefall": {
        const dropHeight = 10;
        const impactVel = Math.sqrt(2 * gReal * dropHeight).toFixed(2);
        return {
          title: "Galileo's Equivalence Principle (Vacuum Fall)",
          formula: "y = ½ g t²   |   v_f = √(2 · g · h)",
          desc: "In the absence of air resistance, all objects fall with identical acceleration regardless of their inertial mass.",
          metrics: [
            { label: "Gravitational Accel (g)", value: `${gReal.toFixed(1)} m/s²`, color: "text-orange-400" },
            { label: "10m Impact Velocity", value: `${impactVel} m/s`, color: "text-cyan-400" },
          ],
          challenge: "Set m₁ = 1kg and m₂ = 10kg, then click Reset to verify both hit the ground simultaneously.",
        };
      }
      case "circular": {
        const r_m = Math.min(160, lengthOrRadius * 0.75) / 50;
        const omega = angularSpeed * 60;
        const v_tan = (omega * r_m).toFixed(2);
        const fc = (mass1 * omega * omega * r_m).toFixed(1);
        return {
          title: "Uniform Circular Motion & Centripetal Force",
          formula: "F_c = m · ω² · r = (m · v²) / r",
          desc: "An object moving in a circular path experiences constant inward centripetal acceleration perpendicular to tangential velocity.",
          metrics: [
            { label: "Centripetal Force (F_c)", value: `${fc} N`, color: "text-cyan-400" },
            { label: "Tangential Speed (v)", value: `${v_tan} m/s`, color: "text-orange-400" },
          ],
          challenge: "Double the angular velocity (ω) and observe how centripetal force increases fourfold (ω²).",
        };
      }
      case "friction": {
        const normalForce = mass1 * gReal;
        const maxStaticFriction = (frictionCoeff * 1.2 * normalForce).toFixed(1);
        const kineticFriction = (frictionCoeff * normalForce).toFixed(1);
        return {
          title: "Kinetic & Static Friction (Newton's Laws)",
          formula: "f_k = μ_k · N   |   F_net = F_applied - f_k = m · a",
          desc: "Motion initiates only when applied horizontal force exceeds maximum static friction (μ_s · m · g).",
          metrics: [
            { label: "Kinetic Friction (f_k)", value: `${kineticFriction} N`, color: "text-cyan-400" },
            { label: "Static Threshold (f_s)", value: `${maxStaticFriction} N`, color: "text-orange-400" },
          ],
          challenge: "Increase μ to 0.8 and lower Applied Force to 10N to test static equilibrium against sliding.",
        };
      }
      case "cradle":
        return {
          title: "Conservation of Linear Momentum & Energy",
          formula: "m₁v₁ + m₂v₂ = m₁v₁' + m₂v₂'   |   e = v_rel' / v_rel",
          desc: "Demonstrates elastic collisions where both total momentum and kinetic energy transfer through intermediate spheres.",
          metrics: [
            { label: "Restitution Coeff (e)", value: `${restitution.toFixed(2)}`, color: "text-cyan-400" },
            { label: "Collision Type", value: restitution > 0.85 ? "Near-Elastic" : "Inelastic", color: "text-orange-400" },
          ],
          challenge: "Lower Elasticity to 30% to observe kinetic energy dissipation into heat and sound.",
        };
      case "spring":
        return {
          title: "Hooke's Law & Elastic Potential Energy",
          formula: "F_s = -k · x   |   U_s = ½ k x²",
          desc: "Restoring force exerted by an ideal spring is directly proportional and opposite to its displacement from equilibrium.",
          metrics: [
            { label: "Gravity Field (g)", value: `${gReal.toFixed(1)} m/s²`, color: "text-orange-400" },
            { label: "Spring Stiffness (k)", value: "30.0 N/m", color: "text-cyan-400" },
          ],
          challenge: "Drag the blue mass downward and release to observe damped harmonic oscillation.",
        };
    }
  };

  const info = getExperimentInfo();

  useEffect(() => {
    if (!sceneRef.current) return;

    const { Engine, Render, Runner, Bodies, Composite, Constraint, Mouse, MouseConstraint, Body, Events } = Matter;
    const engine = Engine.create();
    engine.gravity.y = gravity;

    const width = sceneRef.current.clientWidth || 340;
    const isMobile = width < 640;
    const height = isMobile ? 340 : 420;

    const render = Render.create({
      element: sceneRef.current,
      engine,
      options: { width, height, wireframes: false, background: "#0B0F19" },
    });

    if (experiment === "atwood") {
      engine.gravity.y = 0;
      const pulleyX = width / 2;
      const pulleyY = isMobile ? 65 : 80;
      const pulleyRadius = isMobile ? 32 : 40;
      const maxTravel = isMobile ? 95 : 115;

      let offset = 0;
      let vel = 0;
      const accel = ((mass2 - mass1) / (mass1 + mass2)) * gReal * 0.04;

      const pulley = Bodies.circle(pulleyX, pulleyY, pulleyRadius, {
        isStatic: true,
        render: { fillStyle: "#1E293B", strokeStyle: "#94A3B8", lineWidth: 3 },
      });
      const axle = Bodies.circle(pulleyX, pulleyY, 7, { isStatic: true, render: { fillStyle: "#F97316" } });

      const size1 = (isMobile ? 30 : 36) + mass1 * 2.8;
      const size2 = (isMobile ? 30 : 36) + mass2 * 2.8;
      const baseY = isMobile ? 195 : 230;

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

        ctx.strokeStyle = "#E2E8F0";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(pulleyX - pulleyRadius, pulleyY);
        ctx.lineTo(box1.position.x, box1.position.y - size1 / 2);
        ctx.moveTo(pulleyX + pulleyRadius, pulleyY);
        ctx.lineTo(box2.position.x, box2.position.y - size2 / 2);
        ctx.stroke();

        ctx.fillStyle = "#0B0F19";
        ctx.font = "bold 11px monospace";
        ctx.fillText(`${mass1}kg`, box1.position.x - 14, box1.position.y + 4);
        ctx.fillText(`${mass2}kg`, box2.position.x - 14, box2.position.y + 4);
      });

      Composite.add(engine.world, [pulley, axle, box1, box2]);
    } else if (experiment === "projectile") {
      const originX = isMobile ? 40 : 65;
      const groundY = height - 35;
      const scale = isMobile ? 5.5 : 9.5;
      const ground = Bodies.rectangle(width / 2, height - 18, width, 36, { isStatic: true, render: { fillStyle: "#1E293B" } });
      const targetX = Math.min(width - 30, originX + targetDistance * scale);
      const target = Bodies.rectangle(targetX, groundY - 22, 32, 44, {
        restitution: 0.3,
        render: { fillStyle: "#10B981", strokeStyle: "#34D399", lineWidth: 2 },
      });

      const rad = (launchAngle * Math.PI) / 180;
      const projectile = Bodies.circle(originX + Math.cos(rad) * 32, groundY - 18 - Math.sin(rad) * 32, 10, {
        restitution,
        frictionAir: 0.002,
        render: { fillStyle: "#F97316" },
      });

      const trail: { x: number; y: number }[] = [];
      const speedFactor = isMobile ? 0.75 : 0.98;

      if (resetKey > 0) {
        Body.setVelocity(projectile, {
          x: Math.cos(rad) * launchPower * speedFactor,
          y: -Math.sin(rad) * launchPower * speedFactor,
        });
      } else {
        Body.setStatic(projectile, true);
      }

      Events.on(engine, "afterUpdate", () => {
        if (resetKey > 0 && projectile.position.y < groundY - 10 && projectile.position.x < width) {
          trail.push({ x: projectile.position.x, y: projectile.position.y });
        }
      });

      Events.on(render, "afterRender", () => {
        const ctx = render.context;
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

        if (trail.length > 1) {
          ctx.strokeStyle = "rgba(249, 115, 22, 0.65)";
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(trail[0].x, trail[0].y);
          for (let i = 1; i < trail.length; i++) ctx.lineTo(trail[i].x, trail[i].y);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.save();
        ctx.translate(originX, groundY - 18);
        ctx.rotate(-rad);
        ctx.fillStyle = "#38BDF8";
        ctx.fillRect(0, -7, 36, 14);
        ctx.restore();

        ctx.fillStyle = "#0F1626";
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(originX, groundY - 14, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#10B981";
        ctx.font = "bold 11px sans-serif";
        ctx.fillText(`${targetDistance}m`, targetX - 14, groundY - 52);
      });

      Composite.add(engine.world, [ground, target, projectile]);
    } else if (experiment === "pendulum") {
      const len = isMobile ? Math.min(180, lengthOrRadius * 0.75) : lengthOrRadius;
      const anchor = { x: width / 2, y: 45 };
      const bob = Bodies.circle(width / 2 + len * 0.7, 45 + len * 0.7, 22, {
        inertia: Infinity,
        friction: 0,
        frictionAir: 0.0005,
        render: { fillStyle: "#F97316" },
      });
      const rod = Constraint.create({
        pointA: anchor,
        bodyB: bob,
        length: len,
        stiffness: 1,
        render: { strokeStyle: "#38BDF8", lineWidth: 3 },
      });
      Composite.add(engine.world, [bob, rod]);
    } else if (experiment === "freefall") {
      const ground = Bodies.rectangle(width / 2, height - 18, width, 36, { isStatic: true, render: { fillStyle: "#1E293B" } });
      const lightBall = Bodies.circle(width / 2 - 70, 65, 16, {
        mass: mass1,
        restitution: 0.6,
        frictionAir: 0,
        render: { fillStyle: "#38BDF8" },
      });
      const heavyBall = Bodies.circle(width / 2 + 70, 65, 28, {
        mass: mass2 * 3,
        restitution: 0.6,
        frictionAir: 0,
        render: { fillStyle: "#F97316" },
      });
      Composite.add(engine.world, [ground, lightBall, heavyBall]);
    } else if (experiment === "circular") {
      engine.gravity.y = 0;
      const cx = width / 2;
      const cy = height / 2;
      let angle = 0;
      const radius = Math.min(isMobile ? 115 : 155, lengthOrRadius * 0.7);

      const centerPin = Bodies.circle(cx, cy, 9, { isStatic: true, render: { fillStyle: "#38BDF8" } });
      const orbiter = Bodies.circle(cx + radius, cy, 18, { isStatic: true, render: { fillStyle: "#F97316" } });

      Events.on(engine, "beforeUpdate", () => {
        angle += angularSpeed;
        Body.setPosition(orbiter, {
          x: cx + Math.cos(angle) * radius,
          y: cy + Math.sin(angle) * radius,
        });
      });

      Events.on(render, "afterRender", () => {
        const ctx = render.context;
        ctx.strokeStyle = "#1E293B";
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(orbiter.position.x, orbiter.position.y);
        ctx.stroke();
      });

      Composite.add(engine.world, [centerPin, orbiter]);
    } else if (experiment === "friction") {
      const ground = Bodies.rectangle(width / 2, height - 25, width, 50, {
        isStatic: true,
        friction: frictionCoeff,
        render: { fillStyle: "#1E293B" },
      });
      const block = Bodies.rectangle(80, height - 75, 60, 50, {
        mass: mass1,
        friction: frictionCoeff,
        frictionStatic: frictionCoeff * 1.2,
        render: { fillStyle: "#F97316" },
      });

      Events.on(engine, "beforeUpdate", () => {
        if (block.position.x < width - 60) {
          Body.applyForce(block, block.position, { x: appliedForce * 0.00015, y: 0 });
        }
      });

      Composite.add(engine.world, [ground, block]);
    } else if (experiment === "cradle") {
      const r = isMobile ? 20 : 25;
      const startX = width / 2 - r * 4;
      const startY = 65;
      for (let i = 0; i < 5; i++) {
        const x = startX + i * (r * 2 + 2);
        const circle = Bodies.circle(x, startY + (isMobile ? 160 : 195), r, {
          inertia: Infinity,
          restitution,
          friction: 0,
          frictionAir: 0.0001,
          render: { fillStyle: i === 0 ? "#F97316" : "#38BDF8" },
        });
        const constraint = Constraint.create({
          pointA: { x, y: startY },
          bodyB: circle,
          render: { strokeStyle: "#475569", lineWidth: 2 },
        });
        Composite.add(engine.world, [circle, constraint]);
        if (i === 0) Body.translate(circle, { x: isMobile ? -90 : -140, y: -60 });
      }
    } else if (experiment === "spring") {
      const anchor = { x: width / 2, y: 50 };
      const bob = Bodies.rectangle(width / 2, isMobile ? 210 : 260, 65, 65, {
        restitution: 0.8,
        frictionAir: 0.005,
        render: { fillStyle: "#38BDF8" },
      });
      const spring = Constraint.create({
        pointA: anchor,
        bodyB: bob,
        stiffness: 0.03,
        damping: 0.01,
        render: { strokeStyle: "#F97316", lineWidth: 4 },
      });
      Composite.add(engine.world, [bob, spring]);
    }

    const mouse = Mouse.create(render.canvas);
    const mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.2, render: { visible: false } },
    });
    Composite.add(engine.world, mouseConstraint);

    Render.run(render);
    const runner = Runner.create();
    Runner.run(runner, engine);

    return () => {
      Render.stop(render);
      Runner.stop(runner);
      Composite.clear(engine.world, false);
      Engine.clear(engine);
      render.canvas.remove();
    };
  }, [gravity, restitution, experiment, launchAngle, launchPower, targetDistance, mass1, mass2, frictionCoeff, appliedForce, lengthOrRadius, angularSpeed, resetKey]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
      <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-center gap-2 text-orange-400 font-bold border-b border-slate-800 pb-3">
          <Sliders className="w-5 h-5" />
          <span>Curriculum Experiments</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: "atwood", label: "Pulley (Atwood)" },
            { id: "projectile", label: "Projectile Motion" },
            { id: "pendulum", label: "Simple Pendulum" },
            { id: "freefall", label: "Free Fall (Galileo)" },
            { id: "circular", label: "Circular Motion" },
            { id: "friction", label: "Newton & Friction" },
            { id: "cradle", label: "Momentum Cradle" },
            { id: "spring", label: "Hooke's Spring" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setExperiment(item.id as ExperimentType)}
              className={`py-2 px-2 rounded-lg text-[11px] font-bold border transition ${
                experiment === item.id
                  ? "bg-orange-500/20 border-orange-500 text-orange-300"
                  : "border-slate-700 text-slate-400 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {experiment !== "circular" && (
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">Gravity (g)</span>
              <span className="text-orange-400 font-mono">{gReal.toFixed(1)} m/s²</span>
            </div>
            <input type="range" min="0.2" max="2.5" step="0.1" value={gravity} onChange={(e) => setGravity(parseFloat(e.target.value))} className="w-full accent-orange-500" />
          </div>
        )}

        {experiment === "projectile" && (
          <>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-emerald-400 flex items-center gap-1"><Target className="w-3 h-3" /> Target Distance (x)</span>
                <span className="text-emerald-400 font-mono font-bold">{targetDistance} m</span>
              </div>
              <input type="range" min="15" max="65" step="1" value={targetDistance} onChange={(e) => setTargetDistance(Number(e.target.value))} className="w-full accent-emerald-500" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Launch Angle (θ)</span>
                <span className="text-cyan-400 font-mono">{launchAngle}°</span>
              </div>
              <input type="range" min="15" max="80" step="1" value={launchAngle} onChange={(e) => setLaunchAngle(Number(e.target.value))} className="w-full accent-cyan-500" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Initial Velocity (v₀)</span>
                <span className="text-cyan-400 font-mono">{launchPower} m/s</span>
              </div>
              <input type="range" min="10" max="28" step="1" value={launchPower} onChange={(e) => setLaunchPower(Number(e.target.value))} className="w-full accent-cyan-500" />
            </div>
            <div className="bg-slate-900/90 border border-slate-800 p-2.5 rounded-xl text-xs flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1"><Calculator className="w-3.5 h-3.5 text-cyan-400" /> Theoretical Range:</span>
              <span className="text-cyan-400 font-mono font-bold">{theoreticalRange} m</span>
            </div>
          </>
        )}

        {(experiment === "atwood" || experiment === "freefall") && (
          <>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-cyan-400">Mass 1 (m₁)</span>
                <span className="text-cyan-400 font-mono">{mass1} kg</span>
              </div>
              <input type="range" min="1" max="10" step="1" value={mass1} onChange={(e) => setMass1(Number(e.target.value))} className="w-full accent-cyan-500" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-orange-400">Mass 2 (m₂)</span>
                <span className="text-orange-400 font-mono">{mass2} kg</span>
              </div>
              <input type="range" min="1" max="10" step="1" value={mass2} onChange={(e) => setMass2(Number(e.target.value))} className="w-full accent-orange-500" />
            </div>
          </>
        )}

        {(experiment === "pendulum" || experiment === "circular") && (
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-cyan-400">{experiment === "pendulum" ? "String Length (L)" : "Orbit Radius (r)"}</span>
              <span className="text-cyan-400 font-mono">{(lengthOrRadius / 100).toFixed(2)} m</span>
            </div>
            <input type="range" min="100" max="240" step="10" value={lengthOrRadius} onChange={(e) => setLengthOrRadius(Number(e.target.value))} className="w-full accent-cyan-500" />
          </div>
        )}

        {experiment === "circular" && (
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-orange-400">Angular Speed (ω)</span>
              <span className="text-orange-400 font-mono">{(angularSpeed * 60).toFixed(1)} rad/s</span>
            </div>
            <input type="range" min="0.01" max="0.12" step="0.01" value={angularSpeed} onChange={(e) => setAngularSpeed(parseFloat(e.target.value))} className="w-full accent-orange-500" />
          </div>
        )}

        {experiment === "friction" && (
          <>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Applied Force (F)</span>
                <span className="text-orange-400 font-mono">{appliedForce} N</span>
              </div>
              <input type="range" min="0" max="60" step="5" value={appliedForce} onChange={(e) => setAppliedForce(Number(e.target.value))} className="w-full accent-orange-500" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Friction Coeff (μ)</span>
                <span className="text-cyan-400 font-mono">{frictionCoeff}</span>
              </div>
              <input type="range" min="0" max="1" step="0.05" value={frictionCoeff} onChange={(e) => setFrictionCoeff(parseFloat(e.target.value))} className="w-full accent-cyan-500" />
            </div>
          </>
        )}

        {experiment === "cradle" && (
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">Elasticity (Restitution)</span>
              <span className="text-cyan-400 font-mono">{(restitution * 100).toFixed(0)}%</span>
            </div>
            <input type="range" min="0.1" max="1" step="0.05" value={restitution} onChange={(e) => setRestitution(parseFloat(e.target.value))} className="w-full accent-cyan-500" />
          </div>
        )}

        <button
          onClick={() => setResetKey((k) => k + 1)}
          className="mt-auto flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-400 text-slate-950 py-2.5 px-4 rounded-xl text-xs font-bold transition"
        >
          <Play className="w-4 h-4" /> Launch / Reset Experiment
        </button>
      </div>

      <div className="lg:col-span-3 flex flex-col gap-4">
        <div className="bg-[#0B0F19] border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
          <div className="bg-[#0F1626] px-4 py-2 border-b border-slate-800 flex justify-between items-center">
            <span className="text-[11px] font-mono text-slate-400">2D RIGID BODY PHYSICS WORKSPACE</span>
            <span className="text-[11px] text-slate-500">Interactive Canvas</span>
          </div>
          <div ref={sceneRef} className="w-full overflow-hidden" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold mb-1.5">
              <BookOpen className="w-4 h-4" />
              <span>{info.title}</span>
            </div>
            <div className="bg-[#0B0F19] border border-slate-800/80 rounded-lg px-3 py-2 font-mono text-xs text-amber-300 my-1">
              {info.formula}
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">{info.desc}</p>
          </div>

          <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center gap-2 text-orange-400 text-xs font-bold mb-2">
              <Gauge className="w-4 h-4" />
              <span>Live Analytical Telemetry</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 my-auto">
              {info.metrics.map((m) => (
                <div key={m.label} className="bg-[#0B0F19] border border-slate-800/80 rounded-xl p-3">
                  <span className="text-[10px] text-slate-400 block mb-1">{m.label}</span>
                  <span className={`text-base sm:text-lg font-mono font-bold ${m.color}`}>{m.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold mb-1.5">
              <Lightbulb className="w-4 h-4" />
              <span>Interactive Lab Objective</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed my-auto">{info.challenge}</p>
            <span className="text-[10px] text-slate-500 mt-2">Adjust parameters on the left & click Launch/Reset</span>
          </div>
        </div>
      </div>
    </div>
  );
}