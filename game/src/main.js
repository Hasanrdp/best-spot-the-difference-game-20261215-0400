// Twin Lanterns — boot, input and the heads-up display.
// Mouse and keyboard both hunt; ?shot=<scene>&found=<n> freezes a
// mid-hunt frame so screenshots show the game exactly as it plays.

import { SCENES } from "./scenes.js";
import {
  newHunt, markPoint, spendHint, remainingCount, isComplete,
  elapsedSeconds, starRating, formatClock, HINT_PENALTY,
} from "./hunt-state.js";
import { createPanelRenderer, PANEL_W, PANEL_H } from "./panel-renderer.js";
import {
  chimeFound, thudMiss, shimmerHint, fanfareComplete,
  setSoundEnabled, soundEnabled,
} from "./sound-chimes.js";

const $ = (id) => document.getElementById(id);
const leftCanvas = $("panel-left");
const rightCanvas = $("panel-right");
const renderer = createPanelRenderer(leftCanvas, rightCanvas);

const params = new URLSearchParams(location.search);
const shotMode = params.has("shot");
const FROZEN_NOW = 1_700_000_000_000;
const now = () => (shotMode ? FROZEN_NOW : Date.now());

let sceneIndex = 0;
let hunt = newHunt(SCENES[0]);
const completedScenes = new Set();
let brass = { x: PANEL_W / 2, y: PANEL_H / 2, side: "right" };
let brassVisible = false;

function setMessage(text, kind = "") {
  const el = $("message");
  el.textContent = text;
  el.className = kind;
}

function refreshHud() {
  const total = hunt.scene.diffs.length;
  const found = hunt.found.size;
  const remain = remainingCount(hunt);
  $("scene-name").textContent = `Scene ${sceneIndex + 1} · ${hunt.scene.title}`;
  $("found-count").textContent = `${found} of ${total} found`;
  $("remain-count").textContent = remain === 0
    ? "every difference found!"
    : remain === 1
      ? "1 still hiding"
      : `${remain} still hiding`;
  $("dots").innerHTML = hunt.scene.diffs
    .map((d) => `<i class="${hunt.found.has(d.id) ? "found" : ""}"></i>`)
    .join("");
  $("score").textContent = String(hunt.score);
  $("streak").textContent = `×${Math.max(1, hunt.streak)}`;
  $("misses").textContent = String(hunt.misses);
  $("hints-left").textContent = `(${hunt.hintsLeft})`;
  $("hint-btn").disabled = hunt.hintsLeft === 0 || isComplete(hunt);
  document.querySelectorAll("#scene-tabs .tab").forEach((tab, i) => {
    tab.classList.toggle("active", i === sceneIndex);
    tab.classList.toggle("done", completedScenes.has(i));
  });
}

function showBanner() {
  const stars = starRating(hunt, now());
  const seconds = elapsedSeconds(hunt, now());
  const last = sceneIndex === SCENES.length - 1;
  $("banner-title").textContent = last ? "All three scenes clear!" : "Scene clear!";
  $("banner-text").textContent =
    `${hunt.scene.title} solved in ${formatClock(seconds)} · ` +
    `${hunt.misses} misses · best streak ×${Math.max(1, hunt.bestStreak)} · score ${hunt.score}`;
  $("banner-stars").textContent = "★★★".slice(0, stars) + "☆☆☆".slice(0, 3 - stars);
  $("banner-next").textContent = last ? "Play again from the harbour" : "Next scene →";
  $("banner").hidden = false;
}

function startScene(index, keepMessage = false) {
  sceneIndex = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  hunt = newHunt(SCENES[sceneIndex]);
  renderer.clearEffects();
  $("banner").hidden = true;
  if (!keepMessage) {
    setMessage(
      `${hunt.scene.title}: ${hunt.scene.diffs.length} differences hide in the twin. ` +
      "Click either picture where they disagree.",
    );
  }
  refreshHud();
}

function attemptMark(x, y, side) {
  const result = markPoint(hunt, x, y, now());
  if (result.kind === "found") {
    renderer.celebrate(result.diff, performance.now());
    chimeFound(hunt.streak);
    const remain = remainingCount(hunt);
    setMessage(
      `Found — ${result.diff.label}. +${result.points} points` +
      (remain > 0 ? `, ${remain} to go.` : ". That was the last one!"),
      "good",
    );
    if (isComplete(hunt)) {
      completedScenes.add(sceneIndex);
      fanfareComplete();
      showBanner();
    }
  } else if (result.kind === "already") {
    setMessage(`Already ringed — ${result.diff.label}. ${remainingCount(hunt)} still hiding.`, "");
  } else if (result.kind === "miss") {
    renderer.markMiss(x, y, side, performance.now());
    thudMiss();
    setMessage("Nothing changed there — 25 points and the streak is gone. Look again…", "bad");
  }
  refreshHud();
  return result;
}

function useHint() {
  const diff = spendHint(hunt);
  if (!diff) {
    setMessage("No hints left in this scene — trust your eyes.", "bad");
    return;
  }
  shimmerHint();
  setMessage(`Hint spent (−${HINT_PENALTY}): watch the teal pulse — one difference hides inside it.`, "");
  refreshHud();
}

function panelPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

for (const [canvas, side] of [[leftCanvas, "left"], [rightCanvas, "right"]]) {
  canvas.addEventListener("pointermove", (event) => {
    renderer.setHover(panelPoint(event, canvas));
  });
  canvas.addEventListener("pointerleave", () => renderer.setHover(null));
  canvas.addEventListener("pointerdown", (event) => {
    const point = panelPoint(event, canvas);
    brass = { ...point, side };
    attemptMark(point.x, point.y, side);
  });
  canvas.addEventListener("focus", () => {
    brass.side = side;
    brassVisible = true;
    renderer.setBrassRing(brass);
  });
}

document.addEventListener("keydown", (event) => {
  const key = event.key;
  const step = event.shiftKey ? 34 : 14;
  const moves = {
    ArrowLeft: [-step, 0], ArrowRight: [step, 0],
    ArrowUp: [0, -step], ArrowDown: [0, step],
  };
  if (moves[key]) {
    event.preventDefault();
    brass.x = Math.max(8, Math.min(PANEL_W - 8, brass.x + moves[key][0]));
    brass.y = Math.max(8, Math.min(PANEL_H - 8, brass.y + moves[key][1]));
    brassVisible = true;
    renderer.setBrassRing(brass);
    renderer.setHover({ x: brass.x, y: brass.y });
  } else if (key === "Enter" || key === " ") {
    if (document.activeElement === leftCanvas || document.activeElement === rightCanvas) {
      event.preventDefault();
      attemptMark(brass.x, brass.y, brass.side);
    }
  } else if (key === "h" || key === "H") {
    useHint();
  } else if (key === "r" || key === "R") {
    startScene(sceneIndex);
  } else if (key >= "1" && key <= "3") {
    startScene(Number(key) - 1);
  }
});

$("hint-btn").addEventListener("click", useHint);
$("restart-btn").addEventListener("click", () => startScene(sceneIndex));
$("sound-btn").addEventListener("click", (event) => {
  setSoundEnabled(!soundEnabled());
  event.currentTarget.textContent = soundEnabled() ? "Sound on" : "Sound off";
  event.currentTarget.setAttribute("aria-pressed", String(soundEnabled()));
});
$("banner-next").addEventListener("click", () => startScene(sceneIndex + 1));
document.querySelectorAll("#scene-tabs .tab").forEach((tab) => {
  tab.addEventListener("click", () => startScene(Number(tab.dataset.scene)));
});

// Screenshot staging: ?shot=harbor&found=5 (or market / observatory /
// complete) deals a frozen mid-hunt frame — real game state, real code.
function stageShot() {
  const shot = params.get("shot");
  const index = shot === "complete" ? 2 : SCENES.findIndex((s) => s.id === shot);
  startScene(index < 0 ? 0 : index, true);
  const wanted = shot === "complete"
    ? hunt.scene.diffs.length
    : Math.max(0, Math.min(hunt.scene.diffs.length, Number(params.get("found") || 4)));
  hunt.startedAt = FROZEN_NOW - 96_000;
  hunt.scene.diffs.slice(0, wanted).forEach((diff, i) => {
    hunt.found.add(diff.id);
    hunt.score += 100 + Math.min(60, i * 15);
  });
  hunt.streak = Math.min(wanted, 4);
  hunt.bestStreak = hunt.streak;
  hunt.misses = shot === "complete" ? 2 : 1;
  if (shot === "complete") {
    hunt.finishedAt = FROZEN_NOW;
    completedScenes.add(sceneIndex);
    showBanner();
    setMessage("Every difference ringed and numbered — the observatory twins agree at last.", "good");
  } else {
    setMessage(
      `${hunt.scene.title}: ${wanted} differences ringed, ` +
      `${remainingCount(hunt)} still hiding in the twin. Can you spot the next one?`,
      "good",
    );
  }
  refreshHud();
}

if (shotMode) stageShot();
else startScene(0);

function frame() {
  $("clock").textContent = formatClock(elapsedSeconds(hunt, now()));
  renderer.draw(hunt, shotMode ? 4000 : performance.now());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for automated play-testing in a real browser.
window.__twinLanterns = {
  scenes: SCENES.map((s) => ({ id: s.id, diffs: s.diffs.length })),
  state: () => ({
    scene: hunt.scene.id,
    found: hunt.found.size,
    remaining: remainingCount(hunt),
    score: hunt.score,
    misses: hunt.misses,
    complete: isComplete(hunt),
  }),
  mark: (x, y) => attemptMark(x, y, "right").kind,
  startScene,
  diffs: () => hunt.scene.diffs.map((d) => ({ ...d })),
};
