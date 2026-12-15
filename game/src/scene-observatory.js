// Scene 3 — The Star Observatory, the hardest hunt.
// Aurora, a dome, a cabin and a deer; twelve quiet changes.

import {
  PANEL_W, PANEL_H, seededRandom, skyGradient, glowDisc, disc, ellipse,
  roundedRect, polygon, strokeLine, starField, paperLantern, littlePerson,
  pineTree, litWindow, signBoard, shade,
} from "./paint-kit.js";

export const OBSERVATORY_DIFFS = [
  { id: "comet", x: 128, y: 66, r: 40, label: "the comet faded away" },
  { id: "constellation", x: 452, y: 74, r: 38, label: "a star left the little dipper" },
  { id: "moon", x: 64, y: 150, r: 34, label: "the moon turned its face" },
  { id: "vane", x: 368, y: 164, r: 30, label: "the weather vane swung round" },
  { id: "telescope", x: 386, y: 206, r: 48, label: "the telescope tilted lower" },
  { id: "cabin-window", x: 88, y: 305, r: 30, label: "the cabin window went dark" },
  { id: "sign", x: 196, y: 352, r: 44, label: "the hill was renamed" },
  { id: "owl", x: 58, y: 356, r: 36, label: "the owl flew off its branch" },
  { id: "path-lantern", x: 288, y: 392, r: 34, label: "a path lantern changed colour" },
  { id: "deer", x: 494, y: 360, r: 52, label: "the deer lost an antler" },
  { id: "scarf", x: 150, y: 414, r: 36, label: "the snowman changed his scarf" },
  { id: "pine-snow", x: 522, y: 284, r: 38, ry: 60, label: "snow slid off the tall pine" },
];

function auroraRibbon(ctx, baseY, amp, color, phase) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-10, baseY);
  for (let x = -10; x <= PANEL_W + 10; x += 14) {
    ctx.lineTo(x, baseY + Math.sin(x / 95 + phase) * amp);
  }
  for (let x = PANEL_W + 10; x >= -10; x -= 14) {
    ctx.lineTo(x, baseY + 44 + Math.sin(x / 80 + phase + 0.7) * amp);
  }
  ctx.closePath();
  ctx.fill();
}

function deer(ctx, x, y, alt) {
  const fur = "#9a6a4a";
  const dark = "#7a5138";
  // legs
  for (const dx of [-26, -14, 18, 30]) {
    strokeLine(ctx, x + dx, y - 34, x + dx + (dx < 0 ? -3 : 3), y, dark, 6);
  }
  ellipse(ctx, x, y - 48, 42, 24, fur);
  ellipse(ctx, x - 6, y - 42, 30, 16, shade("#9a6a4a", 16));
  for (const [dx, dy] of [[-24, -56], [-6, -62], [12, -54], [24, -64]]) {
    disc(ctx, x + dx, y + dy, 4, "rgba(246,234,210,0.75)");
  }
  // neck and head, turned toward the viewer
  polygon(ctx, [[x + 28, y - 62], [x + 48, y - 96], [x + 62, y - 90], [x + 42, y - 52]], fur);
  ellipse(ctx, x + 58, y - 96, 17, 12, fur, -0.35);
  ellipse(ctx, x + 70, y - 90, 8, 6, "#c9a27a", -0.35);
  disc(ctx, x + 76, y - 92, 3.4, "#33241f");
  disc(ctx, x + 56, y - 100, 3, "#241426");
  ellipse(ctx, x + 44, y - 104, 9, 4.5, dark, -0.7);
  // antlers: both in the original, one in the twin
  const antler = (bx, by, flip) => {
    ctx.strokeStyle = "#d9c9a8";
    ctx.lineWidth = 3.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + 6 * flip, by - 22, bx + 16 * flip, by - 34);
    ctx.stroke();
    strokeLine(ctx, bx + 5 * flip, by - 16, bx + 16 * flip, by - 24, "#d9c9a8", 3);
    strokeLine(ctx, bx + 10 * flip, by - 26, bx + 22 * flip, by - 30, "#d9c9a8", 2.6);
  };
  antler(x + 48, y - 106, -1);
  if (!alt.has("deer")) antler(x + 60, y - 108, 1);
  // tail
  polygon(ctx, [[x - 40, y - 62], [x - 52, y - 44], [x - 36, y - 40]], "#f3e3c2");
}

function owl(ctx, x, y) {
  ellipse(ctx, x, y, 15, 19, "#7a5a44");
  ellipse(ctx, x, y + 6, 10, 12, "#c9a27a");
  disc(ctx, x - 6, y - 8, 6.4, "#f7ead0");
  disc(ctx, x + 6, y - 8, 6.4, "#f7ead0");
  disc(ctx, x - 6, y - 8, 3, "#241426");
  disc(ctx, x + 6, y - 8, 3, "#241426");
  polygon(ctx, [[x - 3, y - 2], [x + 3, y - 2], [x, y + 3]], "#e8b34b");
  polygon(ctx, [[x - 13, y - 16], [x - 8, y - 26], [x - 3, y - 17]], "#7a5a44");
  polygon(ctx, [[x + 13, y - 16], [x + 8, y - 26], [x + 3, y - 17]], "#7a5a44");
  strokeLine(ctx, x - 6, y + 19, x - 6, y + 24, "#e8b34b", 2.6);
  strokeLine(ctx, x + 6, y + 19, x + 6, y + 24, "#e8b34b", 2.6);
}

export function drawObservatory(ctx, alt) {
  skyGradient(ctx, [[0, "#0c1230"], [0.55, "#1a2450"], [1, "#2c2a5e"]], 330);
  starField(ctx, 31415, 150, 250);
  // aurora curtains
  auroraRibbon(ctx, 26, 20, "rgba(55,200,180,0.20)", 0.4);
  auroraRibbon(ctx, 58, 24, "rgba(90,230,190,0.15)", 1.6);
  auroraRibbon(ctx, 92, 18, "rgba(150,110,230,0.14)", 3.1);
  // comet with a long tail
  if (!alt.has("comet")) {
    const grad = ctx.createLinearGradient(150, 56, 52, 96);
    grad.addColorStop(0, "rgba(255,244,214,0.9)");
    grad.addColorStop(1, "rgba(140,200,255,0)");
    ctx.fillStyle = grad;
    polygon(ctx, [[146, 50], [158, 66], [46, 102]], "rgba(0,0,0,0)");
    ctx.beginPath();
    ctx.moveTo(146, 50);
    ctx.lineTo(160, 68);
    ctx.lineTo(44, 104);
    ctx.closePath();
    ctx.fill();
    glowDisc(ctx, 150, 58, 34, "rgba(255,244,214,0.9)", "rgba(160,210,255,0.25)");
    disc(ctx, 150, 58, 7, "#fff8e2");
  }
  // the little dipper, top right
  const dipper = [[416, 52], [438, 62], [456, 56], [470, 72], [486, 66], [492, 86], [474, 92]];
  ctx.strokeStyle = "rgba(200,220,255,0.45)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  dipper.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  dipper.forEach(([x, y], i) => {
    if (alt.has("constellation") && i === 3) return;
    glowDisc(ctx, x, y, 13, "rgba(230,240,255,0.8)", "rgba(170,200,255,0.15)");
    disc(ctx, x, y, 3.2, "#ffffff");
  });
  // moon low over the ridge
  glowDisc(ctx, 64, 150, 56, "rgba(255,240,200,0.45)", "rgba(255,220,160,0.08)");
  disc(ctx, 64, 150, 25, "#f7ead0");
  disc(ctx, 56, 142, 5, "rgba(210,190,150,0.7)");
  disc(ctx, 72, 158, 4, "rgba(210,190,150,0.7)");
  disc(ctx, alt.has("moon") ? 48 : 80, 142, 21, "#1a2450");
  // mountain ridges with snow caps
  polygon(ctx, [[0, 300], [90, 206], [170, 268], [260, 196], [360, 272], [460, 214], [560, 282], [560, 340], [0, 340]], "#2c2a5e");
  for (const [x, y] of [[90, 206], [260, 196], [460, 214]]) {
    polygon(ctx, [[x - 22, y + 24], [x, y], [x + 22, y + 24], [x + 8, y + 16], [x, y + 26], [x - 9, y + 15]], "#e8ecf7");
  }
  polygon(ctx, [[0, 330], [120, 272], [280, 318], [430, 278], [560, 322], [560, 380], [0, 380]], "#23204e");
  // the hill itself, snow-dusted
  polygon(ctx, [[0, 470], [0, 372], [150, 330], [380, 322], [560, 366], [560, 470]], "#2e3a5e");
  const snow = seededRandom(606);
  for (let i = 0; i < 40; i++) {
    const x = snow() * PANEL_W;
    const y = 336 + snow() * 126;
    ellipse(ctx, x, y, 14 + snow() * 30, 4 + snow() * 6, "rgba(232,236,247,0.20)");
  }
  // pine forest edges
  const greens = ["#1f4a44", "#276356", "#2e7264"];
  pineTree(ctx, 24, 352, 118, greens);
  pineTree(ctx, 522, 366, 150, greens);
  if (!alt.has("pine-snow")) {
    polygon(ctx, [[500, 282], [522, 232], [544, 282], [532, 272], [522, 284], [512, 272]], "#e8ecf7");
    ellipse(ctx, 522, 322, 34, 8, "rgba(232,236,247,0.85)");
  }
  pineTree(ctx, 486, 350, 96, greens);
  pineTree(ctx, 300, 344, 72, greens);
  // observatory: stone drum, dome, slit, telescope
  roundedRect(ctx, 306, 252, 128, 92, 6, "#5d5470");
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      roundedRect(ctx, 312 + c * 31 + (r % 2) * 12, 260 + r * 21, 26, 16, 3, "rgba(255,255,255,0.07)");
    }
  }
  litWindow(ctx, 326, 282, 20, 27, true);
  litWindow(ctx, 392, 282, 20, 27, true);
  roundedRect(ctx, 358, 300, 26, 44, 10, "#3a2c4a");
  disc(ctx, 378, 322, 2.6, "#e8b34b");
  // dome
  ctx.fillStyle = "#8a94b8";
  ctx.beginPath();
  ctx.arc(370, 254, 70, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.beginPath();
  ctx.arc(344, 230, 46, Math.PI * 1.05, Math.PI * 1.62);
  ctx.lineTo(344, 230);
  ctx.fill();
  ctx.strokeStyle = "rgba(40,44,80,0.5)";
  ctx.lineWidth = 2;
  for (const f of [-0.62, -0.32, 0.32, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(370, 254, Math.abs(f) * 70 + 8, 70, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  roundedRect(ctx, 296, 248, 148, 12, 5, "#6a7498");
  // open slit and the telescope poking out
  polygon(ctx, [[356, 254], [360, 188], [384, 188], [386, 254]], "#141a38");
  const tilt = alt.has("telescope") ? 0.62 : 0.34;
  const tx = 371 + Math.sin(tilt) * 62;
  const ty = 222 - Math.cos(tilt) * 62;
  ctx.strokeStyle = "#d9c9a8";
  ctx.lineWidth = 15;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(366, 238);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  ctx.strokeStyle = "#8a6a3a";
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(tx - Math.sin(tilt) * 10, ty + Math.cos(tilt) * 10);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  disc(ctx, tx, ty, 6, "#bfe8ff");
  // weather vane on the dome crown
  strokeLine(ctx, 368, 186, 368, 158, "#d9c9a8", 3);
  const vaneDir = alt.has("vane") ? -1 : 1;
  strokeLine(ctx, 368 - 20 * vaneDir, 164, 368 + 22 * vaneDir, 164, "#e8b34b", 3.4);
  polygon(ctx, [
    [368 + 22 * vaneDir, 164],
    [368 + 10 * vaneDir, 157],
    [368 + 10 * vaneDir, 171],
  ], "#e8b34b");
  polygon(ctx, [
    [368 - 20 * vaneDir, 164],
    [368 - 10 * vaneDir, 156],
    [368 - 10 * vaneDir, 172],
  ], "#c94f30");
  disc(ctx, 368, 156, 4, "#e8b34b");
  // astronomer's cabin
  roundedRect(ctx, 58, 272, 108, 72, 4, "#6b4630");
  for (let i = 0; i < 4; i++) {
    strokeLine(ctx, 60, 288 + i * 16, 164, 288 + i * 16, "rgba(46,28,18,0.55)", 2.4);
  }
  polygon(ctx, [[48, 276], [112, 232], [176, 276]], "#4a2c3a");
  polygon(ctx, [[64, 262], [112, 232], [160, 262], [140, 254], [112, 244], [84, 254]], "#e8ecf7");
  roundedRect(ctx, 140, 240, 13, 26, 2, "#5d5470");
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 147 + i * 8, 230 - i * 14, 7 + i * 3.5, 5 + i * 2, "rgba(232,236,247,0.45)");
  }
  litWindow(ctx, 76, 290, 24, 30, !alt.has("cabin-window"));
  litWindow(ctx, 124, 290, 24, 30, true);
  roundedRect(ctx, 100, 308, 24, 36, 9, "#3a2c4a");
  // wood pile and sled by the cabin
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4 - r; c++) {
      disc(ctx, 182 + c * 15 + r * 7, 336 - r * 13, 7.5, "#b07a45");
      disc(ctx, 182 + c * 15 + r * 7, 336 - r * 13, 3.4, "#d9b878");
    }
  }
  // winding path with lanterns from cabin to dome
  ctx.strokeStyle = "rgba(232,220,190,0.4)";
  ctx.lineWidth = 17;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(112, 348);
  ctx.bezierCurveTo(190, 386, 268, 368, 330, 352);
  ctx.bezierCurveTo(360, 344, 366, 348, 370, 352);
  ctx.stroke();
  const pathLantern = (x, y, color) => {
    strokeLine(ctx, x, y + 26, x, y - 6, "#33241f", 4.5);
    paperLantern(ctx, x, y - 14, 12, color);
  };
  pathLantern(196, 382, "#ff9a3d");
  pathLantern(288, 406, alt.has("path-lantern") ? "#37c8b4" : "#ff9a3d");
  // signpost where the path bends
  strokeLine(ctx, 196, 386, 196, 330, "#4a2f22", 6);
  signBoard(ctx, 140, 336, 112, 30, alt.has("sign") ? "MOON HILL" : "STAR HILL", "#5d3a1a", "#ffe9bd");
  // bare tree with the owl, front left
  ctx.strokeStyle = "#2c1c34";
  ctx.lineCap = "round";
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(34, 470);
  ctx.quadraticCurveTo(44, 404, 56, 362);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(52, 384);
  ctx.quadraticCurveTo(84, 372, 104, 350);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(56, 366);
  ctx.quadraticCurveTo(40, 336, 24, 322);
  ctx.stroke();
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(88, 362);
  ctx.quadraticCurveTo(104, 344, 122, 340);
  ctx.stroke();
  if (!alt.has("owl")) owl(ctx, 58, 348);
  // snowman with a scarf
  ellipse(ctx, 150, 448, 30, 10, "rgba(232,236,247,0.5)");
  disc(ctx, 150, 430, 24, "#eef1fa");
  disc(ctx, 150, 396, 17, "#f4f6fc");
  disc(ctx, 144, 392, 2.6, "#241426");
  disc(ctx, 156, 392, 2.6, "#241426");
  polygon(ctx, [[150, 396], [168, 400], [150, 402]], "#f28c28");
  const scarf = alt.has("scarf") ? "#37c8b4" : "#e2543e";
  roundedRect(ctx, 134, 406, 32, 10, 5, scarf);
  roundedRect(ctx, 158, 412, 11, 26, 4, scarf);
  strokeLine(ctx, 160, 438, 160, 446, scarf, 2.4);
  strokeLine(ctx, 166, 438, 166, 446, scarf, 2.4);
  disc(ctx, 150, 424, 2.8, "#241426");
  disc(ctx, 150, 436, 2.8, "#241426");
  strokeLine(ctx, 128, 424, 104, 404, "#4a2f22", 3.6);
  strokeLine(ctx, 172, 424, 194, 408, "#4a2f22", 3.6);
  // astronomer with a chart, deer at the treeline
  littlePerson(ctx, 404, 404, 62, "#31517d", "#f2c49b", "#e2543e");
  roundedRect(ctx, 416, 366, 26, 20, 3, "#f3e3c2");
  disc(ctx, 424, 374, 2.2, "#31517d");
  disc(ctx, 433, 380, 2.2, "#31517d");
  strokeLine(ctx, 424, 374, 433, 380, "#31517d", 1.4);
  deer(ctx, 462, 438, alt);
  const vig = ctx.createRadialGradient(280, 225, 240, 280, 235, 430);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(6,8,28,0.4)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
