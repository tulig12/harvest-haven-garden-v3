// main.ts — menyerahkan game: menyalin game/ dan screenshots/ ke direktori
// output lalu menulis dossier.json dengan buildDossier dari vendor/makefun-game.ts.
// Node 22, tanpa dependensi. Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output.
import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function assertNoSymlinks(dir: string): void {
  // Pintu gerbang menolak symlink di game/: gagal di sini, dengan pesan yang
  // jelas, lebih baik daripada gagal saat penilaian.
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (lstatSync(p).isSymbolicLink()) throw new Error(`main.ts: symlink tidak diizinkan: ${p}`);
    if (entry.isDirectory()) assertNoSymlinks(p);
  }
}

function copyTree(src: string, dst: string): void {
  if (!existsSync(src)) throw new Error(`main.ts: tidak ada ${src}`);
  assertNoSymlinks(src);
  mkdirSync(dst, { recursive: true });
  cpSync(src, dst, { recursive: true, dereference: false });
}

// Jangan pernah menghapus direktori output itu sendiri; hanya isi yang kami tulis.
mkdirSync(outDir, { recursive: true });
for (const sub of ['game', 'screenshots']) {
  const dst = join(outDir, sub);
  if (existsSync(dst)) rmSync(dst, { recursive: true, force: true });
}
copyTree(join(repoRoot, 'game'), join(outDir, 'game'));
copyTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`dossier.json ditulis (${dossier.length} byte) ke ${outDir}`);
