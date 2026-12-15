// The rules of the hunt: finding, missing, streaks, hints and stars.
// Pure state and arithmetic — no DOM, no canvas — so it can be tested.

export const POINTS_PER_FIND = 100;
export const MISS_PENALTY = 25;
export const HINT_PENALTY = 50;
export const HINTS_PER_SCENE = 3;

export function newHunt(scene) {
  return {
    scene,
    found: new Set(),
    misses: 0,
    streak: 0,
    bestStreak: 0,
    score: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintId: null,
    startedAt: null,
    finishedAt: null,
    lastFindAt: null,
  };
}

export function remainingCount(hunt) {
  return hunt.scene.diffs.length - hunt.found.size;
}

export function isComplete(hunt) {
  return remainingCount(hunt) === 0;
}

// Which unfound difference, if any, covers this point? The nearest
// centre wins when two rings overlap, so a click never feels stolen.
export function differenceAt(hunt, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const diff of hunt.scene.diffs) {
    if (hunt.found.has(diff.id)) continue;
    // Wide or tall changes (an awning, a light beam) carry rx / ry so
    // clicking anywhere on the changed thing counts, not just its centre.
    const rx = diff.rx || diff.r;
    const ry = diff.ry || diff.r;
    const distance = Math.hypot((x - diff.x) / rx, (y - diff.y) / ry);
    if (distance <= 1 && distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  return best;
}

// Mark a point. Returns {kind: "found"|"miss"|"already"|"done", diff?, points}.
export function markPoint(hunt, x, y, now) {
  if (isComplete(hunt)) return { kind: "done", points: 0 };
  // Clicking a ring that is already found is never punished.
  for (const diff of hunt.scene.diffs) {
    if (!hunt.found.has(diff.id)) continue;
    const rx = diff.rx || diff.r;
    const ry = diff.ry || diff.r;
    if (Math.hypot((x - diff.x) / rx, (y - diff.y) / ry) <= 1) {
      return { kind: "already", diff, points: 0 };
    }
  }
  if (hunt.startedAt === null) hunt.startedAt = now;
  const diff = differenceAt(hunt, x, y);
  if (!diff) {
    hunt.misses += 1;
    hunt.streak = 0;
    hunt.score = Math.max(0, hunt.score - MISS_PENALTY);
    return { kind: "miss", points: -MISS_PENALTY };
  }
  hunt.found.add(diff.id);
  hunt.streak += 1;
  hunt.bestStreak = Math.max(hunt.bestStreak, hunt.streak);
  hunt.lastFindAt = now;
  if (hunt.hintId === diff.id) hunt.hintId = null;
  const streakBonus = Math.min(60, (hunt.streak - 1) * 15);
  const points = POINTS_PER_FIND + streakBonus;
  hunt.score += points;
  if (isComplete(hunt)) hunt.finishedAt = now;
  return { kind: "found", diff, points };
}

// Spend a hint: reveal the quadrant of one unfound difference.
// Returns the difference, or null when no hints remain.
export function spendHint(hunt) {
  if (hunt.hintsLeft <= 0 || isComplete(hunt)) return null;
  const unfound = hunt.scene.diffs.filter((d) => !hunt.found.has(d.id));
  // Hint the difference the player is least likely to stumble on:
  // the one farthest from every already-found marker.
  let pick = unfound[0];
  let pickScore = -Infinity;
  for (const diff of unfound) {
    let nearest = 560;
    for (const other of hunt.scene.diffs) {
      if (!hunt.found.has(other.id)) continue;
      nearest = Math.min(nearest, Math.hypot(diff.x - other.x, diff.y - other.y));
    }
    if (nearest > pickScore) {
      pickScore = nearest;
      pick = diff;
    }
  }
  hunt.hintsLeft -= 1;
  hunt.hintId = pick.id;
  hunt.score = Math.max(0, hunt.score - HINT_PENALTY);
  return pick;
}

export function elapsedSeconds(hunt, now) {
  if (hunt.startedAt === null) return 0;
  const end = hunt.finishedAt === null ? now : hunt.finishedAt;
  return Math.max(0, Math.floor((end - hunt.startedAt) / 1000));
}

// One to three stars: finish under par with few misses for three.
export function starRating(hunt, now) {
  if (!isComplete(hunt)) return 0;
  const seconds = elapsedSeconds(hunt, now);
  const par = hunt.scene.parSeconds;
  if (seconds <= par && hunt.misses <= 3 && hunt.hintsLeft >= 2) return 3;
  if (seconds <= par * 1.8 && hunt.misses <= 8) return 2;
  return 1;
}

export function formatClock(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
