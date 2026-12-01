// Lantern Reef hand-in program for make.fun program/v1.
// It copies the static browser game and its screenshots into the grader output
// directory, then writes the dossier with the vendored make.fun library.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameOut = join(outputDir, 'game');
const screenshotsOut = join(outputDir, 'screenshots');

mkdirSync(outputDir, { recursive: true });
rmSync(gameOut, { recursive: true, force: true });
rmSync(screenshotsOut, { recursive: true, force: true });
cpSync(join(repoRoot, 'game'), gameOut, { recursive: true });
mkdirSync(screenshotsOut, { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), screenshotsOut, { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`main.ts: dossier refused: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
