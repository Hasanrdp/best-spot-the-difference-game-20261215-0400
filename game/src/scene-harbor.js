// Scene 1 — Ember Harbor at Dusk.
// drawHarbor paints the original when `alt` is empty and the twin when it
// holds difference ids; HARBOR_DIFFS says where each change lives.

import {
  PANEL_W, PANEL_H, seededRandom, skyGradient, glowDisc, disc, ellipse,
  roundedRect, polygon, strokeLine, paperLantern, bulbString, littlePerson,
  sittingCat, litWindow, signBoard, shade,
} from "./paint-kit.js";

export const HARBOR_DIFFS = [
  { id: "moon", x: 66, y: 58, r: 34, label: "the moon filled in" },
  { id: "flag", x: 214, y: 128, r: 32, label: "the mast flag changed colour" },
  { id: "gull", x: 306, y: 46, r: 34, label: "a gull slipped away" },
  { id: "lamp", x: 492, y: 118, r: 34, rx: 66, label: "the lighthouse lamp went dark" },
  { id: "window", x: 46, y: 255, r: 30, label: "a cottage window went dark" },
  { id: "sail-patch", x: 232, y: 218, r: 36, label: "the sail patch changed colour" },
  { id: "boat-name", x: 196, y: 322, r: 40, label: "the boat was renamed" },
  { id: "lantern", x: 330, y: 348, r: 34, label: "the pier lantern changed colour" },
  { id: "crate", x: 72, y: 398, r: 40, label: "a crate vanished from the stack" },
  { id: "cat", x: 452, y: 404, r: 38, label: "the harbour cat wandered off" },
];

function gull(ctx, x, y, size, color = "#3c2a4d") {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.quadraticCurveTo(x - size * 0.4, y - size * 0.55, x, y);
  ctx.quadraticCurveTo(x + size * 0.4, y - size * 0.55, x + size, y);
  ctx.stroke();
}

function cloud(ctx, x, y, w, color) {
  ellipse(ctx, x, y, w * 0.5, w * 0.16, color);
  ellipse(ctx, x - w * 0.26, y + 4, w * 0.3, w * 0.12, color);
  ellipse(ctx, x + w * 0.27, y + 5, w * 0.32, w * 0.13, color);
  ellipse(ctx, x + w * 0.02, y - w * 0.1, w * 0.3, w * 0.15, color);
}

function cottage(ctx, x, y, w, h, wall, roof, alt) {
  roundedRect(ctx, x, y, w, h, 3, wall);
  polygon(ctx, [[x - 7, y + 2], [x + w / 2, y - h * 0.52], [x + w + 7, y + 2]], roof);
  roundedRect(ctx, x + w * 0.68, y - h * 0.62, 11, h * 0.4, 2, shade(wall, -30));
  // chimney smoke, three soft rings
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, x + w * 0.68 + 6 + i * 7, y - h * 0.72 - i * 13, 7 + i * 3.5, 5 + i * 2, "rgba(246,234,210,0.4)");
  }
  const darkWindow = alt.has("window") && x < 60;
  litWindow(ctx, x + 12, y + 16, 20, 26, !darkWindow);
  litWindow(ctx, x + w - 32, y + 16, 20, 26, true);
  roundedRect(ctx, x + w / 2 - 11, y + h - 42, 22, 42, 8, "#4a2c3a");
  disc(ctx, x + w / 2 + 6, y + h - 21, 2.4, "#e8b34b");
}

function fishingBoat(ctx, alt) {
  // reflection first, under the hull
  ellipse(ctx, 196, 362, 108, 13, "rgba(255,150,80,0.28)");
  ellipse(ctx, 196, 376, 82, 9, "rgba(120,80,160,0.35)");
  // mast and rigging
  strokeLine(ctx, 196, 318, 196, 122, "#4a2f22", 6);
  strokeLine(ctx, 196, 130, 104, 306, "rgba(40,24,48,0.7)", 1.8);
  strokeLine(ctx, 196, 130, 292, 306, "rgba(40,24,48,0.7)", 1.8);
  // mainsail with a sewn patch
  polygon(ctx, [[204, 140], [204, 300], [282, 300]], "#f3e3c2");
  polygon(ctx, [[204, 140], [204, 300], [238, 300]], "rgba(214,178,128,0.55)");
  ctx.strokeStyle = "rgba(160,120,80,0.6)";
  ctx.lineWidth = 1.6;
  for (const t of [0.3, 0.55, 0.8]) {
    strokeLine(ctx, 204, 140 + 160 * t, 204 + 78 * t, 300, "rgba(160,120,80,0.45)", 1.4);
  }
  roundedRect(ctx, 220, 204, 26, 26, 3, alt.has("sail-patch") ? "#37c8b4" : "#e2543e");
  ctx.strokeStyle = "rgba(70,40,30,0.65)";
  ctx.setLineDash([4, 3]);
  ctx.strokeRect(220, 204, 26, 26);
  ctx.setLineDash([]);
  // foresail
  polygon(ctx, [[188, 152], [188, 300], [122, 300]], "#e8d3ac");
  polygon(ctx, [[188, 152], [188, 300], [160, 300]], "rgba(200,160,110,0.5)");
  // flag at the masthead
  const flag = alt.has("flag") ? "#37c8b4" : "#e2543e";
  polygon(ctx, [[198, 118], [232, 127], [198, 138]], flag);
  disc(ctx, 196, 116, 5, "#e8b34b");
  // hull
  polygon(ctx, [[96, 304], [300, 304], [274, 348], [128, 348]], "#8a4a34");
  polygon(ctx, [[96, 304], [300, 304], [292, 320], [106, 320]], "#a55c3e");
  strokeLine(ctx, 106, 320, 292, 320, "#e8b34b", 4);
  for (let i = 0; i < 4; i++) {
    strokeLine(ctx, 122 + i * 4, 330 + i * 5, 276 - i * 4, 330 + i * 5, "rgba(70,36,24,0.55)", 2);
  }
  signBoard(ctx, 158, 309, 76, 22, alt.has("boat-name") ? "MILO" : "MIRA", "#5d3423", "#ffe9bd");
  // crates and barrels on deck, a coiled rope, a hanging lantern
  roundedRect(ctx, 116, 282, 30, 24, 3, "#b07a45");
  strokeLine(ctx, 116, 282, 146, 306, "#7d5327", 2.5);
  strokeLine(ctx, 146, 282, 116, 306, "#7d5327", 2.5);
  ellipse(ctx, 262, 296, 15, 10, "#7d5327");
  ellipse(ctx, 262, 292, 15, 10, "#96683a");
  ctx.strokeStyle = "#d9b878";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(150, 296, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(150, 296, 6, 0, Math.PI * 2);
  ctx.stroke();
  paperLantern(ctx, 196, 168, 13, "#ff9a3d");
  littlePerson(ctx, 238, 306, 52, "#2e6f73", "#f2c49b", "#e8b34b");
}

function lighthouse(ctx, alt) {
  // rocks
  polygon(ctx, [[438, 322], [472, 292], [516, 288], [548, 322], [540, 344], [450, 344]], "#4c3a5e");
  polygon(ctx, [[462, 322], [492, 298], [524, 322]], "#5d4870");
  // striped tower
  polygon(ctx, [[476, 292], [482, 148], [506, 148], [512, 292]], "#f3e3c2");
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(476, 292); ctx.lineTo(482, 148); ctx.lineTo(506, 148); ctx.lineTo(512, 292);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = "#d94f38";
  ctx.fillRect(470, 176, 48, 26);
  ctx.fillRect(470, 228, 48, 26);
  ctx.fillRect(470, 280, 48, 26);
  ctx.restore();
  litWindow(ctx, 487, 208, 14, 18, true);
  roundedRect(ctx, 486, 262, 17, 30, 7, "#4a2c3a");
  // gallery and lamp room
  roundedRect(ctx, 472, 140, 44, 9, 3, "#33241f");
  for (let i = 0; i < 6; i++) strokeLine(ctx, 476 + i * 7.5, 140, 476 + i * 7.5, 130, "#33241f", 2.4);
  strokeLine(ctx, 472, 130, 516, 130, "#33241f", 2.6);
  const lampLit = !alt.has("lamp");
  if (lampLit) {
    glowDisc(ctx, 494, 118, 74, "rgba(255,226,150,0.85)", "rgba(255,180,80,0.18)");
    polygon(ctx, [[494, 118], [434, 94], [434, 144]], "rgba(255,226,150,0.20)");
  }
  roundedRect(ctx, 480, 104, 28, 27, 3, lampLit ? "#ffe9a8" : "#57456e");
  strokeLine(ctx, 494, 104, 494, 131, "#33241f", 3);
  polygon(ctx, [[474, 106], [494, 84], [514, 106]], "#8a3b4a");
  disc(ctx, 494, 82, 4, "#e8b34b");
}

export function drawHarbor(ctx, alt, time = 0) {
  skyGradient(ctx, [[0, "#2c1e52"], [0.42, "#7a3d63"], [0.68, "#d96a4a"], [0.82, "#f2a65a"]], 330);
  // moon: crescent in the original, full in the twin
  glowDisc(ctx, 66, 58, 52, "rgba(255,240,200,0.5)", "rgba(255,220,160,0.10)");
  disc(ctx, 66, 58, 24, "#f7ead0");
  disc(ctx, 58, 50, 5, "rgba(210,190,150,0.7)");
  disc(ctx, 74, 66, 4, "rgba(210,190,150,0.7)");
  if (!alt.has("moon")) disc(ctx, 82, 50, 21, "#33235a");
  // early stars up top
  const rand = seededRandom(7101);
  for (let i = 0; i < 46; i++) {
    disc(ctx, rand() * PANEL_W, rand() * 130, 0.7 + rand() * 1.3, "rgba(255,244,214,0.75)");
  }
  // setting sun and clouds
  glowDisc(ctx, 392, 292, 120, "rgba(255,190,110,0.8)", "rgba(255,130,70,0.16)");
  disc(ctx, 392, 292, 34, "#ffb84d");
  cloud(ctx, 150, 84, 150, "rgba(90,52,96,0.75)");
  cloud(ctx, 420, 64, 170, "rgba(76,44,92,0.8)");
  cloud(ctx, 300, 128, 120, "rgba(150,80,96,0.55)");
  cloud(ctx, 84, 158, 110, "rgba(170,92,100,0.5)");
  // gulls
  gull(ctx, 252, 84, 14);
  if (!alt.has("gull")) gull(ctx, 306, 46, 15, "#1e1430");
  gull(ctx, 362, 70, 11);
  gull(ctx, 128, 196, 10, "rgba(60,42,77,0.8)");
  // far hills
  polygon(ctx, [[0, 302], [90, 252], [190, 288], [300, 246], [420, 292], [560, 258], [560, 330], [0, 330]], "#5d3a63");
  polygon(ctx, [[0, 316], [140, 278], [300, 308], [450, 280], [560, 306], [560, 336], [0, 336]], "#4a2e57");
  // cottages along the shore
  cottage(ctx, 24, 226, 96, 82, "#e8c9a0", "#8a3b4a", alt);
  cottage(ctx, 330, 240, 82, 68, "#d9b8d0", "#5d3a63", alt);
  // sea
  const sea = ctx.createLinearGradient(0, 306, 0, 430);
  sea.addColorStop(0, "#8a4a63");
  sea.addColorStop(0.35, "#5d3a6e");
  sea.addColorStop(1, "#33235a");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 306, PANEL_W, PANEL_H - 306);
  const sparkle = seededRandom(4242);
  for (let i = 0; i < 90; i++) {
    const x = sparkle() * PANEL_W;
    const y = 312 + sparkle() * 96;
    const w = 6 + sparkle() * 22 * (0.4 + (y - 306) / 120);
    const warm = Math.abs(x - 392) < 70;
    strokeLine(ctx, x, y, x + w, y, warm ? "rgba(255,190,110,0.55)" : "rgba(190,170,230,0.32)", 2);
  }
  lighthouse(ctx, alt);
  // small rowboat, right of the big boat
  ellipse(ctx, 386, 352, 46, 8, "rgba(255,170,100,0.25)");
  polygon(ctx, [[344, 336], [428, 336], [412, 354], [360, 354]], "#2e6f73");
  strokeLine(ctx, 344, 336, 428, 336, "#e8b34b", 3.5);
  littlePerson(ctx, 386, 338, 44, "#c94f30", "#e8b088", null);
  strokeLine(ctx, 398, 322, 434, 348, "#7d5327", 3.5);
  fishingBoat(ctx, alt);
  // bunting from mast to pier post
  bulbString(ctx, 196, 132, 330, 318, 34, 9, ["#ffd97a", "#ff8a5c", "#37c8b4", "#f3e3c2"]);
  // pier in the foreground
  polygon(ctx, [[0, 470], [0, 408], [560, 392], [560, 470]], "#6b4630");
  for (let i = 0; i < 9; i++) {
    const y = 404 + i * 8.5;
    strokeLine(ctx, 0, y, PANEL_W, y - 14, "rgba(46,28,18,0.65)", 2.2);
  }
  const plank = seededRandom(99);
  for (let i = 0; i < 26; i++) {
    const x = plank() * PANEL_W;
    strokeLine(ctx, x, 470, x + 26, 398 + plank() * 30, "rgba(46,28,18,0.4)", 1.8);
  }
  strokeLine(ctx, 0, 408, PANEL_W, 392, "#8a5f3e", 5);
  // pier posts into the water
  for (const x of [40, 180, 330, 470]) {
    roundedRect(ctx, x, 372, 13, 44, 4, "#4a2f22");
    ellipse(ctx, x + 6, 416, 17, 4.5, "rgba(190,170,230,0.35)");
  }
  // lantern post the bunting ties to
  strokeLine(ctx, 330, 402, 330, 322, "#33241f", 6);
  paperLantern(ctx, 330, 348, 17, alt.has("lantern") ? "#9a6ae0" : "#ff9a3d");
  // crate stack, barrels, rope, fish basket
  const crate = (x, y, s) => {
    roundedRect(ctx, x, y, s, s * 0.82, 3, "#b07a45");
    ctx.strokeStyle = "#7d5327";
    ctx.lineWidth = 2.6;
    ctx.strokeRect(x + 2, y + 2, s - 4, s * 0.82 - 4);
    strokeLine(ctx, x, y, x + s, y + s * 0.82, "#7d5327", 2.4);
    strokeLine(ctx, x + s, y, x, y + s * 0.82, "#7d5327", 2.4);
  };
  crate(28, 416, 52);
  crate(84, 424, 44);
  if (!alt.has("crate")) crate(44, 374, 46);
  for (const [x, y] of [[150, 428], [182, 434]]) {
    ellipse(ctx, x, y - 26, 17, 7, "#96683a");
    roundedRect(ctx, x - 17, y - 26, 34, 30, 6, "#7d5327");
    strokeLine(ctx, x - 17, y - 14, x + 17, y - 14, "#4a2f22", 3);
    strokeLine(ctx, x - 17, y - 2, x + 17, y - 2, "#4a2f22", 3);
  }
  ctx.strokeStyle = "#d9b878";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(258, 440, 30, 11, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(258, 440, 18, 6.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  // fisherfolk on the pier
  littlePerson(ctx, 396, 442, 66, "#31517d", "#f2c49b", "#c94f30");
  strokeLine(ctx, 408, 408, 452, 372, "#7d5327", 3);
  strokeLine(ctx, 452, 372, 452, 404, "rgba(246,234,210,0.7)", 1.4);
  disc(ctx, 452, 406, 3, "#e2543e");
  littlePerson(ctx, 500, 436, 58, "#7a3d63", "#e8b088", null);
  if (!alt.has("cat")) sittingCat(ctx, 452, 424, 30, "#33241f", -1);
  // foreground vignette
  const vig = ctx.createRadialGradient(280, 225, 240, 280, 235, 430);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(16,8,32,0.34)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
