// Shared brushes for the three hand-drawn scenes.
// Every helper is deterministic: the same seed paints the same picture,
// so the original and its twin differ only where a difference says so.

export const PANEL_W = 560;
export const PANEL_H = 470;

export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function skyGradient(ctx, stops, height = PANEL_H) {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_W, height);
}

export function glowDisc(ctx, x, y, radius, core, halo) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
  grad.addColorStop(0, core);
  grad.addColorStop(0.35, halo);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function disc(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

export function roundedRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function strokeLine(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function starField(ctx, seed, count, maxY, color = "rgba(255,244,214,0.85)") {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * PANEL_W;
    const y = rand() * maxY;
    const r = 0.7 + rand() * 1.5;
    disc(ctx, x, y, r, color);
    if (rand() > 0.86) {
      strokeLine(ctx, x - r * 3, y, x + r * 3, y, "rgba(255,244,214,0.35)", 1);
      strokeLine(ctx, x, y - r * 3, x, y + r * 3, "rgba(255,244,214,0.35)", 1);
    }
  }
}

// A paper lantern: ribbed oval, warm core, little tassel.
export function paperLantern(ctx, x, y, radius, hue, lit = true) {
  if (lit) glowDisc(ctx, x, y, radius * 2.6, "rgba(255,214,130,0.5)", "rgba(255,150,60,0.12)");
  const grad = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.35, radius * 0.15, x, y, radius * 1.15);
  grad.addColorStop(0, lit ? "#fff0bc" : "#d8c9a8");
  grad.addColorStop(0.55, hue);
  grad.addColorStop(1, shade(hue, -38));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(x, y, radius * 0.86, radius, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(90,40,16,0.4)";
  ctx.lineWidth = 1.2;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(1.5, radius * 0.86 * Math.cos(f * 1.35)), radius, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  roundedRect(ctx, x - radius * 0.34, y - radius - 4, radius * 0.68, 6, 2, "#5d3a1a");
  roundedRect(ctx, x - radius * 0.34, y + radius - 2, radius * 0.68, 6, 2, "#5d3a1a");
  strokeLine(ctx, x, y + radius + 4, x, y + radius + 13, "#c94f30", 2.5);
  disc(ctx, x, y + radius + 15, 3, "#e8b34b");
}

// A string of small round bulbs sagging between two points.
export function bulbString(ctx, x1, y1, x2, y2, sag, count, colors, missingAt = -1) {
  ctx.strokeStyle = "rgba(30,18,40,0.75)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    if (i === missingAt) continue;
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    const color = colors[i % colors.length];
    glowDisc(ctx, x, y + 7, 17, "rgba(255,220,150,0.55)", "rgba(255,180,80,0.10)");
    strokeLine(ctx, x, y, x, y + 4, "#2c1c34", 2);
    disc(ctx, x, y + 8, 4.6, color);
    disc(ctx, x - 1.4, y + 6.4, 1.5, "rgba(255,255,255,0.85)");
  }
}

// A tiny storybook person: round head, trapezoid coat, simple legs.
export function littlePerson(ctx, x, y, height, coat, skin = "#f2c49b", hat = null) {
  const headR = height * 0.16;
  const shoulderY = y - height + headR * 2.1;
  strokeLine(ctx, x - height * 0.09, y - height * 0.3, x - height * 0.13, y, "#33241f", height * 0.09);
  strokeLine(ctx, x + height * 0.09, y - height * 0.3, x + height * 0.14, y, "#33241f", height * 0.09);
  polygon(ctx, [
    [x - height * 0.2, y - height * 0.26],
    [x - height * 0.15, shoulderY],
    [x + height * 0.15, shoulderY],
    [x + height * 0.2, y - height * 0.26],
  ], coat);
  strokeLine(ctx, x - height * 0.15, shoulderY + 3, x - height * 0.27, y - height * 0.42, coat, height * 0.1);
  strokeLine(ctx, x + height * 0.15, shoulderY + 3, x + height * 0.27, y - height * 0.42, coat, height * 0.1);
  disc(ctx, x, y - height + headR, headR, skin);
  ctx.fillStyle = "#4a2c20";
  ctx.beginPath();
  ctx.arc(x, y - height + headR * 0.82, headR, Math.PI * 1.02, Math.PI * 1.98);
  ctx.fill();
  if (hat) {
    ellipse(ctx, x, y - height + headR * 0.55, headR * 1.55, headR * 0.42, hat);
    roundedRect(ctx, x - headR * 0.85, y - height - headR * 0.55, headR * 1.7, headR * 1.05, 3, hat);
  }
}

// A cat sitting in profile, tail curled. flip mirrors it.
export function sittingCat(ctx, x, y, size, fur, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ellipse(ctx, 0, -size * 0.32, size * 0.52, size * 0.4, fur);
  disc(ctx, size * 0.34, -size * 0.82, size * 0.3, fur);
  polygon(ctx, [[size * 0.14, -size * 1.02], [size * 0.2, -size * 1.3], [size * 0.36, -size * 1.06]], fur);
  polygon(ctx, [[size * 0.4, -size * 1.06], [size * 0.56, -size * 1.28], [size * 0.58, -size * 0.98]], fur);
  ctx.strokeStyle = fur;
  ctx.lineWidth = size * 0.16;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-size * 0.42, -size * 0.12);
  ctx.quadraticCurveTo(-size * 0.95, -size * 0.2, -size * 0.8, -size * 0.72);
  ctx.stroke();
  disc(ctx, size * 0.44, -size * 0.86, size * 0.045, "#241426");
  ctx.restore();
}

export function pineTree(ctx, x, y, height, greens) {
  roundedRect(ctx, x - height * 0.035, y - height * 0.16, height * 0.07, height * 0.16, 2, "#4a2f22");
  for (let tier = 0; tier < 3; tier++) {
    const w = height * (0.52 - tier * 0.13);
    const baseY = y - height * (0.12 + tier * 0.26);
    const tipY = baseY - height * 0.42;
    polygon(ctx, [[x - w / 2, baseY], [x, tipY], [x + w / 2, baseY]], greens[tier % greens.length]);
  }
}

export function litWindow(ctx, x, y, w, h, lit, frame = "#3a2748") {
  roundedRect(ctx, x - 2, y - 2, w + 4, h + 4, 3, frame);
  roundedRect(ctx, x, y, w, h, 2, lit ? "#ffd97a" : "#4c3a63");
  if (lit) {
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillRect(x + 2, y + 2, w * 0.32, h - 4);
  }
  strokeLine(ctx, x + w / 2, y, x + w / 2, y + h, frame, 2);
  strokeLine(ctx, x, y + h / 2, x + w, y + h / 2, frame, 2);
}

export function signBoard(ctx, x, y, w, h, text, board = "#5d3a1a", ink = "#ffe9bd") {
  roundedRect(ctx, x, y, w, h, 5, board);
  ctx.strokeStyle = "rgba(255,233,189,0.55)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x + 3.5, y + 3.5, w - 7, h - 7, 4);
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = `700 ${Math.round(h * 0.52)}px Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  ctx.textBaseline = "alphabetic";
}

export function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amount);
  const g = clamp(((n >> 8) & 0xff) + amount);
  const b = clamp((n & 0xff) + amount);
  return `rgb(${r},${g},${b})`;
}
