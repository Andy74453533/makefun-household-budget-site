// Data contoh untuk AnggaranKita: satu rumah tangga Indonesia di Jakarta.
// Semua angka dalam rupiah dan realistis untuk November 2026. Harga acuan
// (beras, listrik, BBM, dsb.) mengikuti harga pasar yang umum di Jabodetabek
// pada akhir 2026; pengguna bebas mengubah semuanya lewat formulir di situs.

export const HOUSEHOLD = {
  name: 'Keluarga Andi & Sari',
  city: 'Jakarta Timur',
  members: 4,
  month: 'November 2026',
  note: 'Dua orang dewasa, dua anak sekolah dasar. Gaji masuk tiap tanggal 25.',
};

// Kategori belanja beserta warna dan ikon (ikon berupa huruf, bukan gambar).
export const CATEGORIES = [
  { id: 'makan', label: 'Makan & Belanja', color: '#2e7d5b', icon: 'M' },
  { id: 'rumah', label: 'Rumah & Listrik', color: '#1f6f8b', icon: 'R' },
  { id: 'transport', label: 'Transportasi', color: '#b7791f', icon: 'T' },
  { id: 'sekolah', label: 'Sekolah Anak', color: '#6d4c9e', icon: 'S' },
  { id: 'kesehatan', label: 'Kesehatan', color: '#b03a5b', icon: 'K' },
  { id: 'hiburan', label: 'Hiburan & Lainnya', color: '#4a5568', icon: 'H' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

// Pemasukan bulanan contoh.
export const SAMPLE_INCOME = [
  { id: 'gaji-andi', label: 'Gaji Andi (karyawan swasta)', amount: 8500000, note: 'Masuk tiap 25' },
  { id: 'gaji-sari', label: 'Gaji Sari (guru honorer)', amount: 3200000, note: 'Masuk tiap 1' },
  { id: 'jualan', label: 'Jualan kue online Sari', amount: 800000, note: 'Rata-rata per bulan' },
];

// Anggaran belanja bulanan contoh (rencana) beserta realisasi sejauh ini.
export const SAMPLE_BUDGET = [
  { id: 'b1', category: 'makan', label: 'Belanja harian & dapur', planned: 2800000, spent: 2145000 },
  { id: 'b2', category: 'rumah', label: 'Listrik token + air PAM', planned: 650000, spent: 512000 },
  { id: 'b3', category: 'rumah', label: 'Cicilan rumah (KPR)', planned: 2500000, spent: 2500000 },
  { id: 'b4', category: 'transport', label: 'Bensin motor & TransJakarta', planned: 900000, spent: 684000 },
  { id: 'b5', category: 'sekolah', label: 'SPP & les anak', planned: 1200000, spent: 1200000 },
  { id: 'b6', category: 'sekolah', label: 'Jajan & bekal anak', planned: 600000, spent: 435000 },
  { id: 'b7', category: 'kesehatan', label: 'BPJS & obat-obatan', planned: 450000, spent: 385000 },
  { id: 'b8', category: 'hiburan', label: 'Nonton, makan luar & pulsa', planned: 700000, spent: 518000 },
];

// Catatan transaksi contoh bulan ini (tanggal, keterangan, kategori, jumlah).
// Jumlah negatif = pengeluaran, positif = pemasukan.
export const SAMPLE_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', label: 'Gaji Sari masuk', category: null, amount: 3200000 },
  { id: 't02', date: '2026-11-02', label: 'Belanja mingguan Pasar Kramat Jati', category: 'makan', amount: -486000 },
  { id: 't03', date: '2026-11-03', label: 'Token listrik 200 kWh', category: 'rumah', amount: -312000 },
  { id: 't04', date: '2026-11-04', label: 'Bensin Pertalite 10 liter', category: 'transport', amount: -100000 },
  { id: 't05', date: '2026-11-05', label: 'SPP anak (2 orang)', category: 'sekolah', amount: -900000 },
  { id: 't06', date: '2026-11-06', label: 'Beras 10 kg + minyak 2 liter', category: 'makan', amount: -214000 },
  { id: 't07', date: '2026-11-08', label: 'Air PAM bulan Oktober', category: 'rumah', amount: -200000 },
  { id: 't08', date: '2026-11-09', label: 'Les matematika anak', category: 'sekolah', amount: -300000 },
  { id: 't09', date: '2026-11-10', label: 'Jualan kue: 12 box brownies', category: null, amount: 420000 },
  { id: 't10', date: '2026-11-11', label: 'Makan luar keluarga (warteg + sate)', category: 'hiburan', amount: -186000 },
  { id: 't11', date: '2026-11-12', label: 'Pulsa & paket data 2 nomor', category: 'hiburan', amount: -150000 },
  { id: 't12', date: '2026-11-13', label: 'Belanja mingguan + sayur & buah', category: 'makan', amount: -512000 },
  { id: 't13', date: '2026-11-14', label: 'Obat flu & vitamin anak', category: 'kesehatan', amount: -127000 },
  { id: 't14', date: '2026-11-15', label: 'Cicilan KPR', category: 'rumah', amount: -2500000 },
  { id: 't15', date: '2026-11-16', label: 'Ongkos TransJakarta & ojek (seminggu)', category: 'transport', amount: -168000 },
  { id: 't16', date: '2026-11-17', label: 'Jajan & bekal anak (seminggu)', category: 'sekolah', amount: -145000 },
  { id: 't17', date: '2026-11-18', label: 'Iuran BPJS Kesehatan keluarga', category: 'kesehatan', amount: -258000 },
  { id: 't18', date: '2026-11-19', label: 'Belanja mingguan + ayam & telur', category: 'makan', amount: -498000 },
  { id: 't19', date: '2026-11-20', label: 'Bensin Pertalite 12 liter', category: 'transport', amount: -120000 },
  { id: 't20', date: '2026-11-21', label: 'Nonton bioskop keluarga', category: 'hiburan', amount: -182000 },
  { id: 't21', date: '2026-11-22', label: 'Belanja mingguan + gas LPG 3 kg', category: 'makan', amount: -535000 },
  { id: 't22', date: '2026-11-23', label: 'Jualan kue: pesanan arisan', category: null, amount: 380000 },
  { id: 't23', date: '2026-11-24', label: 'Jajan & bekal anak (seminggu)', category: 'sekolah', amount: -150000 },
  { id: 't24', date: '2026-11-25', label: 'Gaji Andi masuk', category: null, amount: 8500000 },
  { id: 't25', date: '2026-11-26', label: 'Belanja mingguan + deterjen & sabun', category: 'makan', amount: -400000 },
  { id: 't26', date: '2026-11-27', label: 'Ongkos TransJakarta & ojek (seminggu)', category: 'transport', amount: -176000 },
];

// Target tabungan contoh.
export const SAMPLE_GOALS = [
  { id: 'g1', label: 'Dana darurat 3 bulan', target: 15000000, saved: 9800000, monthly: 1000000, note: 'Untuk jaga-jaga kalau ada yang sakit atau motor rusak.' },
  { id: 'g2', label: 'Liburan keluarga ke Yogyakarta', target: 4500000, saved: 2750000, monthly: 500000, note: 'Berangkat libur sekolah Juni 2027, naik kereta.' },
  { id: 'g3', label: 'Laptop baru untuk Sari', target: 7500000, saved: 2100000, monthly: 750000, note: 'Untuk jualan online dan administrasi sekolah.' },
  { id: 'g4', label: 'Biaya masuk SMP anak sulung', target: 6000000, saved: 1200000, monthly: 600000, note: 'Pendaftaran dibuka April 2027.' },
];

// Harga acuan di Jabodetabek, akhir 2026 — dipakai di halaman Panduan.
export const PRICE_GUIDE = [
  { item: 'Beras medium', price: 'Rp 14.000 / kg', note: 'Harga eceran pasar tradisional' },
  { item: 'Minyak goreng curah', price: 'Rp 17.500 / liter', note: 'Harga eceran tertinggi (HET) sekitar Rp 15.700' },
  { item: 'Telur ayam ras', price: 'Rp 28.000 / kg', note: 'Naik-turun mengikuti musim' },
  { item: 'Ayam potong', price: 'Rp 38.000 / kg', note: 'Pasar tradisional Jabodetabek' },
  { item: 'Gula pasir', price: 'Rp 17.500 / kg', note: 'Kemasan 1 kg di minimarket' },
  { item: 'Gas LPG 3 kg', price: 'Rp 18.000–20.000 / tabung', note: 'Harga pangkalan resmi; di pengecer bisa lebih' },
  { item: 'Pertalite', price: 'Rp 10.000 / liter', note: 'Harga resmi Pertamina' },
  { item: 'Token listrik (R1 1300 VA)', price: 'Rp 1.444,70 / kWh', note: 'Tarif dasar listrik non-subsidi' },
  { item: 'Air PAM DKI (kelompok II)', price: 'Rp 7.500 / m³', note: 'Tarif dasar, belum termasuk beban tetap' },
  { item: 'TransJakarta', price: 'Rp 3.500 / perjalanan', note: 'Tarif reguler; Rp 2.000 di jam tertentu' },
  { item: 'Iuran BPJS Kesehatan kelas 3', price: 'Rp 35.000 / orang / bulan', note: 'Kelas 2 Rp 100.000, kelas 1 Rp 150.000' },
  { item: 'Paket data 20 GB', price: 'Rp 60.000–90.000 / bulan', note: 'Tergantung operator dan masa aktif' },
];
