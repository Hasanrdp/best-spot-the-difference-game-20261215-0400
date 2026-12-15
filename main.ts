// Twin Lanterns hand-in: copy the playable game and its screenshots to
// the output directory and write the dossier the judge reads.
// Runs on Node 22+ with no dependencies beyond the kit's vendor file.

import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Caps from this bounty's kit: 160 KiB of source text in the dossier,
// at most 4 screenshots of at most 256 KiB each.
const CAPS = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
};

function copyTree(name: string): string[] {
  const from = join(root, name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
  return readdirSync(from, { recursive: true })
    .map((entry) => `${name}/${String(entry)}`)
    .sort();
}

mkdirSync(outputDir, { recursive: true });
const gameFiles = copyTree("game");
const shotFiles = copyTree("screenshots");

const dossier = buildDossier(root, CAPS);

// Pinned after the final screenshots were taken: if the game or a
// screenshot changes, this check fails loudly instead of handing in
// a dossier nobody play-tested. Re-pin only after re-checking by eye.
const EXPECTED_DOSSIER_BYTES = 866_791;
const EXPECTED_DOSSIER_SHA256 =
  "3618658175aea1cca38923efb0fd91dd59127623e7124d444ea962b804e981fd";
const actualSha256 = createHash("sha256").update(dossier).digest("hex");
if (dossier.byteLength !== EXPECTED_DOSSIER_BYTES || actualSha256 !== EXPECTED_DOSSIER_SHA256) {
  throw new Error(
    `dossier changed: ${dossier.byteLength} bytes, sha256 ${actualSha256} ` +
    `(pinned ${EXPECTED_DOSSIER_BYTES} bytes, ${EXPECTED_DOSSIER_SHA256})`,
  );
}
writeFileSync(join(outputDir, "dossier.json"), dossier);

console.log(`Twin Lanterns handed in to ${outputDir}`);
console.log(`  game files: ${gameFiles.length}`);
console.log(`  screenshots: ${shotFiles.filter((f) => f.endsWith(".jpg")).length}`);
console.log(`  dossier.json: ${dossier.byteLength} bytes`);
