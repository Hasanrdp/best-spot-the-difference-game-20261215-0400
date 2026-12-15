// The three hunts, easiest first. Each scene paints itself and lists
// where its differences hide; this registry only orders them.

import { drawHarbor, HARBOR_DIFFS } from "./scene-harbor.js";
import { drawMarket, MARKET_DIFFS } from "./scene-market.js";
import { drawObservatory, OBSERVATORY_DIFFS } from "./scene-observatory.js";

export const SCENES = [
  {
    id: "harbor",
    title: "Ember Harbor at Dusk",
    tab: "1 · Ember Harbor",
    parSeconds: 150,
    draw: drawHarbor,
    diffs: HARBOR_DIFFS,
  },
  {
    id: "market",
    title: "The Lantern Market",
    tab: "2 · Lantern Market",
    parSeconds: 210,
    draw: drawMarket,
    diffs: MARKET_DIFFS,
  },
  {
    id: "observatory",
    title: "The Star Observatory",
    tab: "3 · Star Observatory",
    parSeconds: 270,
    draw: drawObservatory,
    diffs: OBSERVATORY_DIFFS,
  },
];
