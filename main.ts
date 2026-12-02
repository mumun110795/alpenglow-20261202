// ALPENGLOW — hand-in program for make.fun.
// Copies the playable game and its screenshots into the output directory and
// writes the dossier with the kit's own library, byte for byte as the scorer
// rebuilds it. Node 22, standard library only.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fresh copies of the two payload directories (the output dir itself is a
// mounted volume on the grader: clear its contents, never remove it).
mkdirSync(outDir, { recursive: true });
for (const name of ['game', 'screenshots']) {
  rmSync(join(outDir, name), { recursive: true, force: true });
  cpSync(join(repoRoot, name), join(outDir, name), { recursive: true });
}

writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
}));
