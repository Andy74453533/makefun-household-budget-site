// AnggaranKita — entrypoint program/v1 (Node 22, pustaka standar saja).
//
// Menyerahkan situs anggaran rumah tangga: menyalin app/ dan screenshots/
// dari samping berkas ini ke /output (atau ke MAKEFUN_OUTPUT_DIR di luar
// grader), lalu menulis /output/dossier.json dengan pustaka make.fun yang
// sudah di-vendor. Berkas vendor/makefun-frontend.ts dibiarkan apa adanya:
// scorer membangun ulang dossier dengan salinan pustakanya sendiri dan
// membandingkan byte demi byte.
//
// Deterministis: dua kali jalan menghasilkan byte yang sama — penyalinan
// berkas tidak mengubah isi, dan buildDossier mengurutkan entri dengan
// caranya sendiri. Tidak ada jaringan, tidak ada jam, tidak ada acak.
//
// Menjalankan di luar grader:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Gagal cepat dengan pesan yang jelas kalau situsnya belum lengkap,
// daripada menulis dossier dari app/ yang kosong atau setengah jadi.
if (!existsSync(join(repoRoot, 'app', 'index.html'))) {
  throw new Error('app/index.html tidak ditemukan di ' + repoRoot);
}

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Batas yang sama dengan yang dipakai scorer (lihat RULES.txt): paling banyak
// 4 tangkapan layar @ 256 KiB, app/ paling banyak 993 entri dan 16 MiB,
// teks dossier paling banyak 160 KiB.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
