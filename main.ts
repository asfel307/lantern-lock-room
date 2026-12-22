// Lantern Lock Room, an entry for make.fun's best escape room game bounty.
// The game is the static game/ folder beside this file: one keeper's
// room, five chained locks (desk drawer, safe keypad, coloured signal
// books, constellation clock, exit door symbol dials), clues hidden in
// plain sight in the harbour painting and the keeper journal, three
// difficulties, a scored medal ending, and an inventory bar.
// This program hands the entry in: it copies game/ and screenshots/ to the
// output directory and writes dossier.json with the vendored make.fun
// library, byte for byte as the kit requires.
//
// Local check, outside the grader:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally by serving game/ with any static file server.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps for this competition: 160 KiB of source text in the
// dossier, at most 4 screenshots of at most 256 KiB, and the game tree
// limits the dossier library enforces.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written to ' + out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
