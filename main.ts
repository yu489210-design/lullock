// Lullock's handover program (Node 22, standard library only): it copies
// game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, using the vendored
// make.fun library. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for
// /output, so a local run looks like this:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

fs.mkdirSync(out, { recursive: true });
fs.cpSync(path.join(here, 'game'), path.join(out, 'game'), { recursive: true });
fs.mkdirSync(path.join(out, 'screenshots'), { recursive: true });
if (fs.existsSync(path.join(here, 'screenshots'))) {
  fs.cpSync(path.join(here, 'screenshots'), path.join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps, from the kit's reference gate. Only text_max_bytes
// shapes the dossier's bytes; the other limits refuse an entry the scorer
// itself would refuse (more than 4 screenshots or one over 256 KiB; game/
// over 993 files or 48 MiB in all; a path under game/ over 1000 bytes).
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  fs.writeFileSync(path.join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
