// Scene 2 — The Lantern Market, an hour after dark.
// Twelve differences hide among the stalls; the street stays the same.

import {
  PANEL_W, PANEL_H, seededRandom, skyGradient, glowDisc, disc, ellipse,
  roundedRect, polygon, strokeLine, starField, paperLantern, bulbString,
  littlePerson, sittingCat, litWindow, signBoard, shade,
} from "./paint-kit.js";

export const MARKET_DIFFS = [
  { id: "bulb", x: 280, y: 88, r: 34, label: "a bulb on the top string went out" },
  { id: "clock", x: 280, y: 150, r: 34, label: "the market clock jumped an hour" },
  { id: "tea-sign", x: 96, y: 168, r: 42, label: "the tea shop became a cake shop" },
  { id: "window", x: 484, y: 117, r: 32, label: "an upstairs window went dark" },
  { id: "big-lantern", x: 486, y: 216, r: 38, label: "the great lantern changed colour" },
  { id: "awning", x: 110, y: 256, r: 44, rx: 108, label: "the noodle awning changed colour" },
  { id: "steam", x: 140, y: 322, r: 36, label: "the soup pot stopped steaming" },
  { id: "fruit", x: 448, y: 330, r: 42, label: "the oranges became apples" },
  { id: "hat", x: 252, y: 356, r: 34, label: "a shopper lost her hat" },
  { id: "flowers", x: 356, y: 398, r: 36, label: "the flower pot changed colour" },
  { id: "cat", x: 84, y: 426, r: 38, label: "the market cat changed its coat" },
  { id: "banner", x: 500, y: 404, r: 36, label: "the banner flag changed colour" },
];

function building(ctx, x, y, w, h, wall, roofColor, alt, darkWindowHere) {
  roundedRect(ctx, x, y, w, h, 4, wall);
  polygon(ctx, [[x - 8, y + 4], [x + w / 2, y - 34], [x + w + 8, y + 4]], roofColor);
  for (let i = 0; i < 5; i++) {
    strokeLine(ctx, x - 4 + i * (w / 4), y - 2 - Math.abs(i - 2) * -6, x + 6 + i * (w / 4), y + 2, "rgba(0,0,0,0.18)", 3);
  }
  const cols = Math.max(2, Math.floor(w / 44));
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + 14 + c * ((w - 40) / Math.max(1, cols - 1));
      const wy = y + 18 + r * 52;
      const target = darkWindowHere && r === 0 && c === 1;
      const dark = target && alt.has("window");
      litWindow(ctx, wx, wy, 22, 30, target ? !dark : (r + c) % 3 !== 2);
    }
  }
}

function awning(ctx, x, y, w, colorA, colorB) {
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const sx = x + (w / stripes) * i;
    polygon(ctx, [
      [sx, y], [sx + w / stripes, y],
      [sx + w / stripes + 7, y + 34], [sx + 7, y + 34],
    ], i % 2 ? colorB : colorA);
    ellipse(ctx, sx + w / stripes / 2 + 7, y + 34, w / stripes / 2, 6, i % 2 ? colorB : colorA);
  }
  strokeLine(ctx, x, y, x + w, y, "rgba(40,20,20,0.5)", 3);
}

function stallFrame(ctx, x, y, w, h) {
  roundedRect(ctx, x, y + h - 64, w, 64, 4, "#6b4630");
  for (let i = 0; i < 4; i++) {
    strokeLine(ctx, x + 4, y + h - 48 + i * 15, x + w - 4, y + h - 48 + i * 15, "rgba(46,28,18,0.6)", 2.2);
  }
  roundedRect(ctx, x - 5, y + h - 72, w + 10, 11, 4, "#8a5f3e");
  strokeLine(ctx, x + 8, y + h - 64, x + 8, y, "#4a2f22", 6);
  strokeLine(ctx, x + w - 8, y + h - 64, x + w - 8, y, "#4a2f22", 6);
}

function fruitPile(ctx, x, y, color, leafColor) {
  const rows = [5, 4, 3];
  rows.forEach((count, row) => {
    for (let i = 0; i < count; i++) {
      const fx = x + (i - (count - 1) / 2) * 21;
      const fy = y - row * 16;
      disc(ctx, fx, fy, 11, color);
      disc(ctx, fx - 3.5, fy - 3.5, 3.4, "rgba(255,255,255,0.4)");
      ellipse(ctx, fx + 3, fy - 11, 5, 2.6, leafColor, -0.5);
    }
  });
}

function steamCurls(ctx, x, y) {
  ctx.strokeStyle = "rgba(246,240,230,0.75)";
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  for (const dx of [-16, 0, 16]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y);
    ctx.bezierCurveTo(x + dx - 9, y - 16, x + dx + 9, y - 28, x + dx - 3, y - 46);
    ctx.stroke();
  }
}

export function drawMarket(ctx, alt) {
  skyGradient(ctx, [[0, "#160f30"], [0.5, "#2c1e52"], [1, "#3d2560"]], 300);
  starField(ctx, 2026, 90, 190);
  glowDisc(ctx, 496, 52, 58, "rgba(255,240,200,0.45)", "rgba(255,220,160,0.08)");
  disc(ctx, 496, 52, 21, "#f7ead0");
  disc(ctx, 508, 45, 18, "#1d1438");
  // rooftops behind the street
  polygon(ctx, [[120, 210], [210, 140], [300, 210]], "#241640");
  polygon(ctx, [[260, 210], [360, 128], [460, 210]], "#2c1c4c");
  litWindow(ctx, 196, 176, 16, 22, true);
  litWindow(ctx, 352, 168, 16, 22, true);
  litWindow(ctx, 388, 184, 16, 22, false);
  // clock tower at the end of the street
  roundedRect(ctx, 258, 128, 44, 118, 4, "#4a3566");
  polygon(ctx, [[252, 130], [280, 100], [308, 130]], "#8a3b4a");
  glowDisc(ctx, 280, 150, 40, "rgba(255,226,150,0.5)", "rgba(255,190,100,0.10)");
  disc(ctx, 280, 150, 21, "#f7ead0");
  ctx.strokeStyle = "#4a2c3a";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(280, 150, 21, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    disc(ctx, 280 + Math.sin(a) * 16.5, 150 - Math.cos(a) * 16.5, 1.7, "#4a2c3a");
  }
  const hourAngle = alt.has("clock") ? (9 / 12) * Math.PI * 2 : (8 / 12) * Math.PI * 2;
  strokeLine(ctx, 280, 150, 280 + Math.sin(hourAngle) * 11, 150 - Math.cos(hourAngle) * 11, "#4a2c3a", 3.4);
  strokeLine(ctx, 280, 150, 280, 136, "#4a2c3a", 2.4);
  disc(ctx, 280, 150, 2.6, "#c94f30");
  // side buildings
  building(ctx, 6, 92, 150, 210, "#5d4070", "#33235a", alt, false);
  building(ctx, 404, 84, 150, 218, "#4a3566", "#2c1e52", alt, true);
  signBoard(ctx, 34, 150, 124, 36, alt.has("tea-sign") ? "CAKE" : "TEA", "#7a2e3a", "#ffe9bd");
  signBoard(ctx, 424, 158, 112, 34, "SILK", "#1f5a54", "#d8fff4");
  // street: cobbles running to the clock tower
  polygon(ctx, [[150, 470], [196, 296], [364, 296], [430, 470]], "#4c3566");
  const cobble = seededRandom(777);
  for (let i = 0; i < 130; i++) {
    const t = cobble();
    const y = 300 + t * 166;
    const half = 84 + t * 58;
    const x = 280 + (cobble() * 2 - 1) * half;
    ellipse(ctx, x, y, 7 + t * 10, 3 + t * 4.5, cobble() > 0.5 ? "rgba(140,110,190,0.35)" : "rgba(40,26,70,0.5)");
  }
  ellipse(ctx, 280, 420, 150, 34, "rgba(255,180,100,0.14)");
  // ground under the stalls
  polygon(ctx, [[0, 470], [0, 330], [196, 296], [150, 470]], "#3a2852");
  polygon(ctx, [[560, 470], [560, 330], [364, 296], [430, 470]], "#3a2852");
  // overhead strings of bulbs and lanterns
  bulbString(ctx, 8, 40, 552, 34, 52, 13, ["#ffd97a", "#ff8a5c", "#37c8b4", "#f28bb4"], alt.has("bulb") ? 6 : -1);
  bulbString(ctx, 30, 118, 530, 108, 40, 11, ["#ff8a5c", "#ffd97a", "#f3e3c2", "#37c8b4"]);
  paperLantern(ctx, 120, 96, 21, "#e2543e");
  paperLantern(ctx, 440, 92, 21, "#37c8b4");
  paperLantern(ctx, 280, 196, 17, "#f2a65a");
  // left stall: noodles, soup pot, bowls
  stallFrame(ctx, 18, 238, 188, 168);
  awning(ctx, 8, 232, 208, alt.has("awning") ? "#37c8b4" : "#e2543e", "#f3e3c2");
  signBoard(ctx, 58, 276, 108, 30, "NOODLES", "#5d3423", "#ffe9bd");
  littlePerson(ctx, 66, 344, 58, "#c94f30", "#f2c49b", "#f3e3c2");
  // soup pot
  ellipse(ctx, 140, 342, 34, 10, "#8a8f9a");
  roundedRect(ctx, 106, 340, 68, 30, 8, "#5d6470");
  ellipse(ctx, 140, 340, 34, 10, "#e8a04c");
  ellipse(ctx, 128, 338, 12, 4, "#f7c873");
  if (!alt.has("steam")) steamCurls(ctx, 140, 330);
  for (const bx of [44, 78, 178]) {
    polygon(ctx, [[bx - 15, 356], [bx + 15, 356], [bx + 9, 370], [bx - 9, 370]], "#f3e3c2");
    ellipse(ctx, bx, 356, 15, 4.5, "#e8a04c");
  }
  // jars of pickles on the counter
  for (const [jx, jc] of [[30, "#7ab648"], [196, "#e2543e"]]) {
    roundedRect(ctx, jx - 10, 330, 20, 30, 6, "rgba(200,230,220,0.55)");
    roundedRect(ctx, jx - 8, 342, 16, 16, 4, jc);
    roundedRect(ctx, jx - 11, 326, 22, 7, 3, "#8a5f3e");
  }
  // right stall: fruit, silk bolts, the great lantern
  stallFrame(ctx, 356, 238, 188, 168);
  awning(ctx, 346, 232, 208, "#7a3d63", "#f3e3c2");
  signBoard(ctx, 396, 276, 108, 30, "FRUIT", "#274d2e", "#e4ffd8");
  littlePerson(ctx, 508, 344, 58, "#31517d", "#e8b088", null);
  fruitPile(ctx, 448, 352, alt.has("fruit") ? "#d94f38" : "#f28c28", "#4a7a3a");
  fruitPile(ctx, 392, 360, "#a8c256", "#4a7a3a");
  for (let i = 0; i < 3; i++) {
    roundedRect(ctx, 496 + i * 15, 318, 12, 44, 5, ["#37c8b4", "#f28bb4", "#e8b34b"][i]);
  }
  paperLantern(ctx, 486, 216, 26, alt.has("big-lantern") ? "#37c8b4" : "#e2543e");
  strokeLine(ctx, 486, 186, 486, 164, "#2c1c34", 2.4);
  // shoppers in the street
  littlePerson(ctx, 252, 402, 76, "#7a3d63", "#f2c49b", alt.has("hat") ? null : "#e8b34b");
  roundedRect(ctx, 272, 376, 20, 26, 4, "#b07a45");
  littlePerson(ctx, 318, 388, 68, "#2e6f73", "#e8b088", "#31517d");
  littlePerson(ctx, 222, 372, 60, "#c9852e", "#f2c49b", null);
  disc(ctx, 222, 330, 7, "#e2543e");
  // flower pots flanking the street
  const flowerPot = (x, y, bloom) => {
    polygon(ctx, [[x - 20, y], [x + 20, y], [x + 14, y + 30], [x - 14, y + 30]], "#a55c3e");
    roundedRect(ctx, x - 22, y - 7, 44, 10, 3, "#8a4a34");
    const rand = seededRandom(Math.round(x));
    for (let i = 0; i < 9; i++) {
      const fx = x + (rand() * 2 - 1) * 20;
      const fy = y - 14 - rand() * 20;
      strokeLine(ctx, x, y - 6, fx, fy, "#4a7a3a", 2.4);
      disc(ctx, fx, fy, 6, bloom);
      disc(ctx, fx, fy, 2.4, "#ffe9a8");
    }
    ellipse(ctx, x, y - 12, 24, 12, "rgba(74,122,58,0.75)");
  };
  flowerPot(196, 424, "#f28bb4");
  flowerPot(356, 398, alt.has("flowers") ? "#9a6ae0" : "#e2543e");
  // market cat by the noodle stall, banner by the fruit stall
  sittingCat(ctx, 84, 444, 32, alt.has("cat") ? "#241426" : "#e08a3c", 1);
  strokeLine(ctx, 500, 452, 500, 372, "#4a2f22", 5);
  polygon(ctx, [[502, 374], [544, 386], [502, 402]], alt.has("banner") ? "#37c8b4" : "#e8b34b");
  disc(ctx, 500, 370, 4.5, "#e8b34b");
  // warm pools of light on the ground
  glowDisc(ctx, 110, 428, 110, "rgba(255,170,90,0.20)", "rgba(255,140,70,0.05)");
  glowDisc(ctx, 450, 428, 110, "rgba(255,170,90,0.20)", "rgba(255,140,70,0.05)");
  const vig = ctx.createRadialGradient(280, 225, 240, 280, 235, 430);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(10,6,26,0.38)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
