// Painting the two panels and everything drawn over them: found rings
// with numbers, the hint pulse, miss crosses, sparkles, the mirrored
// hover ring and the keyboard player's brass ring.

import { PANEL_W, PANEL_H } from "./paint-kit.js";

export function createPanelRenderer(leftCanvas, rightCanvas) {
  const left = leftCanvas.getContext("2d");
  const right = rightCanvas.getContext("2d");
  const sparkles = [];
  const misses = [];
  let hover = null; // {x, y} in panel coordinates, mirrored on both
  let brassRing = null; // keyboard cursor {x, y, side}
  let lastFoundId = null;
  let lastFoundAt = 0;

  function foundRing(ctx, diff, index, now) {
    const fresh = diff.id === lastFoundId;
    const age = fresh ? (now - lastFoundAt) / 1000 : 9;
    const pop = age < 0.45 ? 1 + Math.sin((age / 0.45) * Math.PI) * 0.35 : 1;
    const radius = Math.max(17, diff.r * 0.72) * pop;
    ctx.save();
    ctx.strokeStyle = "rgba(20,12,36,0.55)";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#ffd97a";
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, radius - 4.5, now / 900, now / 900 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // numbered badge at the ring's shoulder
    const bx = diff.x + radius * 0.72;
    const by = diff.y - radius * 0.72;
    ctx.fillStyle = "#e2543e";
    ctx.beginPath();
    ctx.arc(bx, by, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffe9bd";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#fff6e0";
    ctx.font = "700 12px Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(index + 1), bx, by + 0.5);
    ctx.restore();
  }

  function hintPulse(ctx, diff, now) {
    const phase = (now % 1600) / 1600;
    const radius = 26 + phase * 64;
    ctx.save();
    ctx.strokeStyle = `rgba(55,200,180,${0.85 * (1 - phase)})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(55,200,180,0.9)";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, 30, -now / 700, -now / 700 + Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function missCross(ctx, miss, now) {
    const age = (now - miss.at) / 1000;
    if (age > 0.9) return;
    const alpha = 1 - age / 0.9;
    const size = 13 + age * 8;
    ctx.save();
    ctx.strokeStyle = `rgba(255,90,70,${alpha})`;
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(miss.x - size, miss.y - size);
    ctx.lineTo(miss.x + size, miss.y + size);
    ctx.moveTo(miss.x + size, miss.y - size);
    ctx.lineTo(miss.x - size, miss.y + size);
    ctx.stroke();
    ctx.restore();
  }

  function drawSparkles(ctx, now) {
    for (const spark of sparkles) {
      const age = (now - spark.at) / 1000;
      if (age > 0.8) continue;
      const t = age / 0.8;
      const x = spark.x + spark.vx * age;
      const y = spark.y + spark.vy * age + 60 * age * age;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.fillStyle = spark.color;
      ctx.beginPath();
      ctx.arc(x, y, 3.2 * (1 - t) + 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function hoverRing(ctx) {
    if (!hover) return;
    ctx.save();
    ctx.strokeStyle = "rgba(255,233,189,0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hover.x, hover.y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,233,189,0.55)";
    for (const [dx, dy] of [[0, -24], [0, 24], [-24, 0], [24, 0]]) {
      ctx.beginPath();
      ctx.moveTo(hover.x + dx * 0.72, hover.y + dy * 0.72);
      ctx.lineTo(hover.x + dx, hover.y + dy);
      ctx.stroke();
    }
    ctx.restore();
  }

  function brassCursor(ctx, side) {
    if (!brassRing || brassRing.side !== side) return;
    ctx.save();
    ctx.strokeStyle = "#e8b34b";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(brassRing.x, brassRing.y, 21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#e8b34b";
    ctx.beginPath();
    ctx.arc(brassRing.x, brassRing.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return {
    setHover(point) {
      hover = point;
    },
    setBrassRing(ring) {
      brassRing = ring;
    },
    celebrate(diff, now) {
      lastFoundId = diff.id;
      lastFoundAt = now;
      const colors = ["#ffd97a", "#ff8a5c", "#37c8b4", "#fff6e0"];
      for (let i = 0; i < 26; i++) {
        const angle = (i / 26) * Math.PI * 2;
        const speed = 55 + (i % 5) * 22;
        sparkles.push({
          x: diff.x, y: diff.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 34,
          at: now,
          color: colors[i % colors.length],
        });
      }
    },
    markMiss(x, y, side, now) {
      misses.push({ x, y, side, at: now });
    },
    clearEffects() {
      sparkles.length = 0;
      misses.length = 0;
      lastFoundId = null;
    },
    draw(hunt, now) {
      const allIds = new Set(hunt.scene.diffs.map((d) => d.id));
      hunt.scene.draw(left, new Set(), now);
      hunt.scene.draw(right, allIds, now);
      const foundInOrder = hunt.scene.diffs.filter((d) => hunt.found.has(d.id));
      for (const ctx of [left, right]) {
        foundInOrder.forEach((diff, i) => foundRing(ctx, diff, i, now));
        if (hunt.hintId) {
          const hinted = hunt.scene.diffs.find((d) => d.id === hunt.hintId);
          if (hinted) hintPulse(ctx, hinted, now);
        }
        drawSparkles(ctx, now);
        hoverRing(ctx);
      }
      for (const miss of misses) {
        missCross(miss.side === "left" ? left : right, miss, now);
      }
      brassCursor(left, "left");
      brassCursor(right, "right");
      // prune finished effects so long sessions stay light
      for (let i = misses.length - 1; i >= 0; i--) {
        if (now - misses[i].at > 1000) misses.splice(i, 1);
      }
      for (let i = sparkles.length - 1; i >= 0; i--) {
        if (now - sparkles[i].at > 900) sparkles.splice(i, 1);
      }
    },
  };
}

export { PANEL_W, PANEL_H };
