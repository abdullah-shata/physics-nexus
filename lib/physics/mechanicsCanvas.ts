export type CanvasPaletteKey = "cyan" | "amber" | "emerald" | "slate";

export function drawForceVectors(ctx: CanvasRenderingContext2D, x: number, y: number, forces: Record<string, { x: number; y: number }>, pixelsPerNewton = 8, maxPixels = 72) {
  const style: Record<string, { color: string; label: string }> = {
    weight: { color: "#F87171", label: "W" }, normal: { color: "#38BDF8", label: "N" },
    staticFriction: { color: "#A78BFA", label: "fs" }, kineticFriction: { color: "#C084FC", label: "fk" },
    tension: { color: "#34D399", label: "T" }, spring: { color: "#FBBF24", label: "Fs" },
  };
  for (const [kind, force] of Object.entries(forces)) {
    const entry = style[kind];
    const magnitude = Math.hypot(force.x, force.y);
    if (!entry || !Number.isFinite(magnitude) || magnitude < 0.05) continue;
    const length = Math.min(maxPixels, magnitude * pixelsPerNewton);
    drawVectorArrow(ctx, x, y, force.x / magnitude * length, force.y / magnitude * length, entry.color, `${entry.label} ${magnitude.toFixed(1)} N`);
  }
}

type PaletteDef = {
  light: string;
  dark: string;
  rim: string;
  glow: string;
  text: string;
};

const PALETTES: Record<CanvasPaletteKey, PaletteDef> = {
  cyan: {
    light: "#38BDF8",
    dark: "#0369A1",
    rim: "#BAE6FD",
    glow: "rgba(56, 189, 248, 0.35)",
    text: "#082F49",
  },
  amber: {
    light: "#FBBF24",
    dark: "#D97706",
    rim: "#FDE68A",
    glow: "rgba(245, 158, 11, 0.38)",
    text: "#451A03",
  },
  emerald: {
    light: "#34D399",
    dark: "#059669",
    rim: "#A7F3D0",
    glow: "rgba(16, 185, 129, 0.35)",
    text: "#022C22",
  },
  slate: {
    light: "#334155",
    dark: "#0F172A",
    rim: "#64748B",
    glow: "rgba(148, 163, 184, 0.18)",
    text: "#E2E8F0",
  },
};

/**
 * Paints the dark-slate background and scientific coordinate grid behind
 * already-rendered Matter.js primitives using `destination-over`.
 */
export function drawScientificGridBehind(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  ctx.save();
  ctx.globalCompositeOperation = "destination-over";

  const step = 40;

  // Grid lines
  ctx.strokeStyle = "rgba(148, 163, 184, 0.07)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = step; x < width; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = step; y < height; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  // Intersection dots
  ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
  for (let x = step; x < width; x += step) {
    for (let y = step; y < height; y += step) {
      ctx.fillRect(x - 1, y - 1, 2, 2);
    }
  }

  // Base dark-slate canvas fill
  ctx.fillStyle = "#0B0F19";
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

export function drawStyledCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  paletteKey: CanvasPaletteKey,
  label?: string,
) {
  const p = PALETTES[paletteKey];
  ctx.save();

  ctx.shadowColor = p.glow;
  ctx.shadowBlur = 12;

  const grad = ctx.createRadialGradient(
    x - radius * 0.3,
    y - radius * 0.3,
    radius * 0.12,
    x,
    y,
    radius,
  );
  grad.addColorStop(0, p.light);
  grad.addColorStop(1, p.dark);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = p.rim;
  ctx.lineWidth = 1.75;
  ctx.stroke();

  // Subtle specular highlight
  ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
  ctx.beginPath();
  ctx.arc(x - radius * 0.28, y - radius * 0.28, Math.max(2, radius * 0.22), 0, Math.PI * 2);
  ctx.fill();

  if (label) {
    ctx.fillStyle = p.text;
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x, y);
  }

  ctx.restore();
}

export function drawStyledBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  angle: number,
  paletteKey: CanvasPaletteKey,
  label?: string,
) {
  const p = PALETTES[paletteKey];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.shadowColor = p.glow;
  ctx.shadowBlur = 10;

  const grad = ctx.createLinearGradient(-width / 2, -height / 2, width / 2, height / 2);
  grad.addColorStop(0, p.light);
  grad.addColorStop(1, p.dark);

  const r = Math.min(6, width * 0.15, height * 0.15);
  const hw = width / 2;
  const hh = height / 2;

  ctx.beginPath();
  ctx.moveTo(-hw + r, -hh);
  ctx.lineTo(hw - r, -hh);
  ctx.quadraticCurveTo(hw, -hh, hw, -hh + r);
  ctx.lineTo(hw, hh - r);
  ctx.quadraticCurveTo(hw, hh, hw - r, hh);
  ctx.lineTo(-hw + r, hh);
  ctx.quadraticCurveTo(-hw, hh, -hw, hh - r);
  ctx.lineTo(-hw, -hh + r);
  ctx.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  ctx.closePath();

  ctx.fillStyle = grad;
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = p.rim;
  ctx.lineWidth = 1.75;
  ctx.stroke();

  if (label) {
    ctx.fillStyle = p.text;
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 0, 0);
  }

  ctx.restore();
}

export function drawStyledGround(
  ctx: CanvasRenderingContext2D,
  width: number,
  topY: number,
  canvasHeight: number,
) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, topY, 0, canvasHeight);
  grad.addColorStop(0, "#1E293B");
  grad.addColorStop(1, "#0F1626");
  ctx.fillStyle = grad;
  ctx.fillRect(0, topY, width, canvasHeight - topY);

  ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, topY);
  ctx.lineTo(width, topY);
  ctx.stroke();
  ctx.restore();
}

export function drawPivotJoint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius = 8,
  accentColor = "#22D3EE",
) {
  ctx.save();
  ctx.fillStyle = "#0F1626";
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(2.5, radius * 0.35), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawTrajectoryTrail(
  ctx: CanvasRenderingContext2D,
  points: { x: number; y: number }[],
  color: string,
) {
  if (points.length < 2) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;

  for (let i = 1; i < points.length; i++) {
    const alpha = (i / points.length) * 0.75;
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.5 + (i / points.length) * 1.5;
    ctx.beginPath();
    ctx.moveTo(points[i - 1].x, points[i - 1].y);
    ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawVectorArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dx: number,
  dy: number,
  color: string,
  label?: string,
) {
  const mag = Math.hypot(dx, dy);
  if (mag < 4) return;

  const endX = x + dx;
  const endY = y + dy;
  const angle = Math.atan2(dy, dx);
  const headLen = Math.min(9, Math.max(5, mag * 0.25));

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.shadowColor = color;
  ctx.shadowBlur = 6;

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(endX, endY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(endX, endY);
  ctx.lineTo(
    endX - headLen * Math.cos(angle - Math.PI / 6),
    endY - headLen * Math.sin(angle - Math.PI / 6),
  );
  ctx.lineTo(
    endX - headLen * Math.cos(angle + Math.PI / 6),
    endY - headLen * Math.sin(angle + Math.PI / 6),
  );
  ctx.closePath();
  ctx.fill();

  if (label) {
    ctx.shadowBlur = 0;
    ctx.font = "bold 10px monospace";
    ctx.fillText(label, endX + 6, endY - 4);
  }
  ctx.restore();
}

export function drawHelicalSpring(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  coils = 10,
  amplitude = 10,
  color = "#F59E0B",
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 10) return;

  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  const lead = 14;
  const coilLen = Math.max(10, len - lead * 2);
  const steps = coils * 2;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.25;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(245, 158, 11, 0.3)";
  ctx.shadowBlur = 6;

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 + ux * lead, y1 + uy * lead);

  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const dist = lead + t * coilLen;
    const side = i % 2 === 1 ? amplitude : -amplitude;
    ctx.lineTo(x1 + ux * dist + nx * side, y1 + uy * dist + ny * side);
  }

  ctx.lineTo(x2 - ux * lead, y2 - uy * lead);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}
