// THERMAL THIEF v3 — entrypoint (Node 22, standard library only).
// The game is game/ (plain static files, offline, no dependencies): a
// no-engine glider over Vardane Vale where altitude is currency you cannot
// mint — climb in named thermals or steal lift from rival gliders' wakes.
// This program copies game/ and screenshots/ beside it to the output
// directory (MAKEFUN_OUTPUT_DIR, else /output) and writes dossier.json
// there with the vendored make.fun library, then exits.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  // Verify what the judge will read actually landed: a non-empty dossier and
  // the screenshot set beside it. Fail loudly here rather than ship a shell.
  const dossierBytes = statSync(join(out, "dossier.json")).size;
  const shots = readdirSync(join(out, "screenshots")).filter((n) => !n.startsWith("."));
  if (dossierBytes === 0 || shots.length < 3 || shots.length > 4) {
    throw new Error("dossier " + dossierBytes + " bytes, " + shots.length + " screenshots — refusing to call this done");
  }
  console.log(
    "thermal-thief-v3: dossier.json " + dossierBytes + " bytes, " +
    shots.length + " screenshots (" + shots.sort().join(", ") + ") -> " + out,
  );
} catch (err) {
  console.error("thermal-thief-v3: no dossier.json written: " + (err as Error).message);
  process.exitCode = 1;
}
