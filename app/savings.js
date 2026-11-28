// Halaman Target Tabungan: daftar tujuan menabung dengan progres, tambah
// dana, dan perkiraan bulan tercapai. Halaman Panduan: kalkulator 50/30/20,
// harga acuan, dan langkah menata anggaran rumah tangga.

import { PRICE_GUIDE } from './data.js';
import { esc, formatRp, parseAmount, uid } from './helpers.js';

export function renderSavings(state, save, el) {
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const pctAll = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;

  el.innerHTML =
    '<h2>Target Tabungan</h2>' +
    '<p class="lede">Empat tujuan menabung ' + esc(state.household.name) + ' — dana darurat, ' +
    'liburan, dan biaya sekolah. Tambah dana kapan pun ada sisa, dan lihat ' +
    'perkiraan bulan tercapainya.</p>' +
    '<div class="cards">' +
    '<div class="card"><div class="k">Total target</div><div class="v">' + formatRp(totalTarget) + '</div>' +
    '<div class="s">' + state.goals.length + ' tujuan menabung</div></div>' +
    '<div class="card"><div class="k">Sudah terkumpul</div><div class="v good">' + formatRp(totalSaved) + '</div>' +
    '<div class="s">' + pctAll + '% dari semua target</div></div>' +
    '<div class="card"><div class="k">Masih kurang</div><div class="v">' + formatRp(totalTarget - totalSaved) + '</div>' +
    '<div class="s">Setoran rutin ' + formatRp(state.goals.reduce((s, g) => s + g.monthly, 0)) + ' / bulan</div></div>' +
    '</div>' +
    state.goals.map((g) => goalCard(g)).join('') +
    '<section class="card block"><h3>Tambah tujuan baru</h3>' +
    '<form class="inline" id="add-goal">' +
    '<label>Nama tujuan<input name="label" required placeholder="cth: Dana renovasi dapur" size="26"></label>' +
    '<label>Target (Rp)<input name="target" required inputmode="numeric" placeholder="5000000" size="12"></label>' +
    '<label>Sudah terkumpul (Rp)<input name="saved" inputmode="numeric" placeholder="0" size="12"></label>' +
    '<label>Setoran / bulan (Rp)<input name="monthly" inputmode="numeric" placeholder="500000" size="12"></label>' +
    '<button type="submit">+ Tambah tujuan</button></form></section>';

  el.querySelectorAll('[data-add-funds]').forEach((btn) => btn.addEventListener('click', () => {
    const g = state.goals.find((x) => x.id === btn.dataset.addFunds);
    const input = el.querySelector('#funds-' + g.id);
    const amount = parseAmount(input.value);
    if (Number.isNaN(amount) || amount <= 0) { alert('Isi jumlah dana dengan angka rupiah yang benar.'); return; }
    g.saved = Math.min(g.target, g.saved + amount);
    save();
    renderSavings(state, save, el);
  }));
  el.querySelectorAll('[data-del-goal]').forEach((btn) => btn.addEventListener('click', () => {
    state.goals = state.goals.filter((x) => x.id !== btn.dataset.delGoal);
    save();
    renderSavings(state, save, el);
  }));
  el.querySelector('#add-goal').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const target = parseAmount(f.get('target'));
    if (Number.isNaN(target) || target <= 0) { alert('Isi target tabungan dengan angka rupiah yang benar.'); return; }
    state.goals.push({
      id: uid('g-'), label: String(f.get('label')).trim(), target,
      saved: parseAmount(f.get('saved')) || 0,
      monthly: parseAmount(f.get('monthly')) || 0,
      note: '',
    });
    save();
    renderSavings(state, save, el);
  });
}

function goalCard(g) {
  const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
  const left = g.target - g.saved;
  const months = left <= 0 ? 0 : (g.monthly > 0 ? Math.ceil(left / g.monthly) : null);
  const when = left <= 0
    ? '<strong style="color:#2e7d5b">Tercapai!</strong>'
    : months === null
      ? 'Atur setoran bulanan untuk melihat perkiraan tercapainya.'
      : 'Tercapai dalam <strong>' + months + ' bulan</strong> dengan setoran ' + formatRp(g.monthly) + ' / bulan.';
  return '<section class="card block"><div class="goal-head"><h3>' + esc(g.label) + '</h3>' +
    '<button class="danger" data-del-goal="' + g.id + '">Hapus tujuan</button></div>' +
    '<p class="goal-meta">' + formatRp(g.saved) + ' dari ' + formatRp(g.target) +
    (g.note ? ' — ' + esc(g.note) : '') + '</p>' +
    '<div class="progress-row"><div class="bar"><i style="width:' + pct + '%"' +
    (pct >= 100 ? ' class="full"' : '') + '></i></div><span class="pct">' + pct + '%</span></div>' +
    '<p class="goal-meta">' + when + ' Masih kurang ' + formatRp(left) + '.</p>' +
    '<form class="inline" onsubmit="return false">' +
    '<label>Tambah dana (Rp)<input id="funds-' + g.id + '" inputmode="numeric" placeholder="100000" size="12"></label>' +
    '<button type="button" data-add-funds="' + g.id + '">+ Tambah dana</button></form></section>';
}

export function renderGuide(state, el) {
  const income = state.income.reduce((s, x) => s + x.amount, 0);
  const need = Math.round(income * 0.5);
  const want = Math.round(income * 0.3);
  const save = income - need - want;

  el.innerHTML =
    '<h2>Panduan &amp; Harga Acuan</h2>' +
    '<p class="lede">Cara menata anggaran rumah tangga dengan aturan 50/30/20, ' +
    'harga kebutuhan pokok yang dipakai sebagai acuan, dan langkah pertama ' +
    'untuk keluarga yang baru mulai mencatat keuangan.</p>' +

    '<section class="card block"><h3>Kalkulator 50/30/20</h3>' +
    '<p>Berdasarkan total pemasukan keluarga ini (' + formatRp(income) + ' / bulan), ' +
    'pembagian yang disarankan:</p>' +
    '<table><thead><tr><th>Kelompok</th><th>Bagian</th><th class="num">Jumlah / bulan</th><th>Contoh isi</th></tr></thead><tbody>' +
    '<tr><td><span class="pill" style="background:#2e7d5b">Kebutuhan</span></td><td>50%</td><td class="num">' + formatRp(need) + '</td><td>Makan, rumah, listrik, transport, sekolah, BPJS</td></tr>' +
    '<tr><td><span class="pill" style="background:#b7791f">Keinginan</span></td><td>30%</td><td class="num">' + formatRp(want) + '</td><td>Makan luar, nonton, pulsa, langganan streaming</td></tr>' +
    '<tr><td><span class="pill" style="background:#1f6f8b">Tabungan</span></td><td>20%</td><td class="num">' + formatRp(save) + '</td><td>Dana darurat, target tabungan, investasi</td></tr>' +
    '</tbody></table>' +
    '<form class="inline" id="calc-503020">' +
    '<label>Coba dengan penghasilan lain (Rp)<input name="income" inputmode="numeric" value="' + income + '" size="14"></label>' +
    '<button type="submit">Hitung pembagian</button></form>' +
    '<div id="calc-result"></div>' +
    '<p class="tip"><b>Utamakan dana darurat dulu.</b> Sebelum menabung untuk liburan atau ' +
    'barang baru, siapkan dana darurat sebesar 3–6 bulan pengeluaran. Dana darurat ' +
    'keluarga ini ditargetkan ' + formatRp(15000000) + ' — lihat progresnya di ' +
    '<a href="#/tabungan">Target Tabungan</a>.</p></section>' +

    '<section class="card block"><h3>Harga acuan kebutuhan pokok</h3>' +
    '<p>Harga di Jabodetabek akhir 2026, dipakai sebagai patokan saat menyusun ' +
    'pos belanja di <a href="#/perencana">Perencana Anggaran</a>.</p>' +
    '<table><thead><tr><th>Barang / jasa</th><th>Harga</th><th>Keterangan</th></tr></thead><tbody>' +
    PRICE_GUIDE.map((p) => '<tr><td>' + esc(p.item) + '</td><td class="num">' + esc(p.price) + '</td><td>' + esc(p.note) + '</td></tr>').join('') +
    '</tbody></table></section>' +

    '<section class="card block"><h3>Lima langkah memulai</h3>' +
    '<ol class="steps">' +
    '<li><strong>Catat semua pemasukan.</strong> Gaji, usaha sampingan, dan pemasukan lain — tulis semuanya di <a href="#/perencana">Perencana Anggaran</a>.</li>' +
    '<li><strong>Tulis pengeluaran tetap dulu.</strong> Cicilan, SPP, BPJS, listrik — pos yang besarnya hampir sama tiap bulan.</li>' +
    '<li><strong>Catat belanja harian selama satu bulan.</strong> Pakai <a href="#/transaksi">Catatan Transaksi</a>; angka aslinya sering mengejutkan.</li>' +
    '<li><strong>Bandingkan dengan 50/30/20.</strong> Kalau kebutuhan sudah di atas 50%, potong keinginan dulu, bukan tabungan.</li>' +
    '<li><strong>Tabung di awal bulan, bukan dari sisa.</strong> Pindahkan setoran tabungan begitu gajian masuk — lihat <a href="#/tabungan">Target Tabungan</a>.</li>' +
    '</ol></section>';

  el.querySelector('#calc-503020').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const inc = parseAmount(f.get('income'));
    const out = el.querySelector('#calc-result');
    if (Number.isNaN(inc) || inc <= 0) { out.innerHTML = '<p class="empty">Isi penghasilan dengan angka rupiah yang benar.</p>'; return; }
    out.innerHTML = '<table><thead><tr><th>Kelompok</th><th>Bagian</th><th class="num">Jumlah / bulan</th></tr></thead><tbody>' +
      '<tr><td>Kebutuhan</td><td>50%</td><td class="num">' + formatRp(Math.round(inc * 0.5)) + '</td></tr>' +
      '<tr><td>Keinginan</td><td>30%</td><td class="num">' + formatRp(Math.round(inc * 0.3)) + '</td></tr>' +
      '<tr><td>Tabungan</td><td>20%</td><td class="num">' + formatRp(Math.round(inc * 0.2)) + '</td></tr>' +
      '</tbody></table>';
  });
}
