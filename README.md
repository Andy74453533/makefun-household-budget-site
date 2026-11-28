# AnggaranKita — Anggaran Rumah Tangga

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Andy74453533/makefun-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Andy74453533/makefun-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Situs anggaran rumah tangga berbahasa Indonesia yang berjalan luring dari
berkas statisnya sendiri — tanpa akun, tanpa server, tanpa jaringan.
Dibangun untuk lomba [make.fun "Make the best household budget site"](https://make.fun/bounty/best-household-budget-site-20261126-1457).

## Isinya

Lima halaman yang dijangkau lewat tautan di navigasi atas (rute hash):

- **Dasbor** — ringkasan bulan: pemasukan, pengeluaran tercatat, saldo
  berjalan, rencana vs terpakai, donat belanja per kategori, dan grafik
  pemasukan vs pengeluaran per minggu.
- **Perencana Anggaran** — tambah dan hapus pemasukan serta pos belanja;
  donat pembagian rencana dan batang rencana vs realisasi ikut berubah.
- **Catatan Transaksi** — 26 transaksi contoh bulan November 2026, bisa
  disaring per kategori, ditambah, dan dihapus; total dan saldo dihitung ulang.
- **Target Tabungan** — empat tujuan (dana darurat, liburan, laptop, biaya
  masuk SMP) dengan bilah progres, tambah dana, dan perkiraan bulan tercapai.
- **Panduan & Harga Acuan** — kalkulator 50/30/20, harga kebutuhan pokok
  Jabodetabek akhir 2026 (beras, LPG, Pertalite, listrik, BPJS, dan lain-lain),
  dan lima langkah memulai pencatatan keuangan.

Data contohnya adalah satu keluarga fiktif di Jakarta Timur — Andi, Sari, dan
dua anak — dengan penghasilan Rp 12.500.000/bulan. Semua angka bisa diubah
lewat formulir di situs dan tersimpan di `localStorage` peramban pengguna
sendiri; tidak ada data yang dikirim ke mana pun.

## Menjalankan

Buka `app/index.html` langsung di peramban, atau layani `app/` dengan server
statis apa pun:

```
cd app && python3 -m http.server 8130
```

Lalu buka http://localhost:8130/ — di desktop maupun di ponsel.

## Struktur

- `app/index.html` — kerangka halaman dan navigasi
- `app/style.css` — seluruh gaya situs
- `app/data.js` — data contoh keluarga, transaksi, target, dan harga acuan
- `app/charts.js` — grafik kanvas yang digambar sendiri (donat dan batang)
- `app/helpers.js` — format rupiah, escape HTML, dan id unik
- `app/app.js` — status, rute hash, dasbor, dan catatan transaksi
- `app/planner.js` — halaman perencana anggaran
- `app/savings.js` — halaman target tabungan dan panduan
- `main.ts` — entrypoint program/v1: menyalin `app/` dan `screenshots/` ke
  `/output` (atau `MAKEFUN_OUTPUT_DIR`) dan menulis `dossier.json`
- `screenshots/` — 4 tangkapan layar situs yang sedang berjalan, diambil
  dengan headless Chromium (dasbor, perencana, tabungan, dan dasbor ponsel)

## Lisensi

MIT — lihat `LICENSE`.
