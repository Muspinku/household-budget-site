// HomeLedger entry for the make.fun "best household budget site" bounty
// (Node 22, standard library only). The site itself is the plain static
// files in app/ beside this file: no build step, no network requests, it
// just opens at app/index.html. This program hands it in: it copies app/
// and screenshots/ into the output directory and writes dossier.json,
// the summary the judge reads (screenshots, first-load files and bytes,
// and the source), built with the vendored make.fun library.
//
// The vendor file must stay exactly as the kit shipped it: the scorer
// runs its own copy and requires dossier.json to be byte for byte what
// that copy writes from the same files. Never edit vendor/ by hand.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the rest refuse an entry the scorer would refuse — more than
// 4 screenshots or one over 256 KiB, or more than 993 entries / 16 MiB
// of files under app/.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
