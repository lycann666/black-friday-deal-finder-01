// FridayProof — a Black Friday deal finder for make.fun's
// black-friday-deal-finder-01 bounty (Node 22, standard library only).
//
// The site itself is app/: plain static files (HTML, CSS, ES modules) with
// no build step and no network request at all. The deals live in
// app/data.js, checked by the agent at their stores on 27 Nov 2026.
//
// This program hands the entry in. It copies app/ and screenshots/ from
// beside this file into the output directory and writes
// output/dossier.json with the vendored make.fun library, which is the
// summary the judge reads: the screenshots, the first load's files and
// bytes, and the site's source. vendor/makefun-frontend.ts must stay
// exactly as the kit shipped it — the scorer rebuilds the dossier with its
// own copy and compares the two byte for byte.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader's container /output is used instead and must already exist.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });

const shotsDir = join(outputDir, "screenshots");
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), shotsDir, { recursive: true });
}

// The scorer's caps for this bounty: at most 4 screenshots of 256 KiB each,
// app/ at most 993 files and directories and 16 MiB in all, and the dossier
// text at most 160 KiB. The dossier call refuses an entry past those caps.
writeFileSync(
  join(outputDir, "dossier.json"),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
