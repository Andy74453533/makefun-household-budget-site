// AnggaranKita — aplikasi satu halaman dengan rute hash:
// #/ dasbor, #/perencana perencana anggaran, #/transaksi catatan transaksi,
// #/tabungan target tabungan, #/panduan panduan dan harga acuan.
// Data contoh dimuat dari data.js; perubahan pengguna disimpan di
// localStorage (kalau tersedia) dan selebihnya hanya di memori.

import {
  CATEGORIES, HOUSEHOLD, SAMPLE_BUDGET, SAMPLE_GOALS,
  SAMPLE_INCOME, SAMPLE_TRANSACTIONS, categoryById,
} from './data.js';
import { drawDonut, drawWeeklyBars } from './charts.js';
import { esc, formatRp, monthName, parseAmount, uid } from './helpers.js';
import { renderPlanner } from './planner.js';
import { renderGuide, renderSavings } from './savings.js';

const STORAGE_KEY = 'anggarankita-v1';

function freshState() {
  return {
    household: { ...HOUSEHOLD },
    income: SAMPLE_INCOME.map((x) => ({ ...x })),
    budget: SAMPLE_BUDGET.map((x) => ({ ...x })),
    transactions: SAMPLE_TRANSACTIONS.map((x) => ({ ...x })),
    goals: SAMPLE_GOALS.map((x) => ({ ...x })),
  };
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.income) || !Array.isArray(parsed.budget)) return freshState();
    return parsed;
  } catch (e) {
    return freshState();
  }
}

const state = loadState();
let savedNote = '';

function save() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    savedNote = 'Tersimpan di peramban ini.';
  } catch (e) {
    savedNote = 'Peramban ini tidak menyimpan data; perubahan hanya berlaku selama halaman terbuka.';
  }
}

const app = document.getElementById('app');
const navLinks = Array.from(document.querySelectorAll('nav.main a'));

function setActive(route) {
  navLinks.forEach((a) => a.classList.toggle('active', a.dataset.route === route));
}

function render() {
  const hash = window.location.hash || '#/';
  const route = hash.replace(/^#\/?/, '').split('/')[0] || 'dasbor';
  setActive(route);
  if (route === 'perencana') renderPlanner(state, save, app);
  else if (route === 'transaksi') renderTransactions(app);
  else if (route === 'tabungan') renderSavings(state, save, app);
  else if (route === 'panduan') renderGuide(state, app);
  else renderDashboard(app);
  window.scrollTo(0, 0);
}

// ---- Dasbor ----
function renderDashboard(el) {
  const income = state.income.reduce((s, x) => s + x.amount, 0);
  const spent = state.transactions.filter((t) => t.amount < 0).reduce((s, t) => s + -t.amount, 0);
  const earned = state.transactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const balance = earned - spent;
  const planned = state.budget.reduce((s, b) => s + b.planned, 0);
  const budgetSpent = state.budget.reduce((s, b) => s + b.spent, 0);
  const saveRate = income > 0 ? Math.round(((income - planned) / income) * 100) : 0;

  const byCategory = CATEGORIES.map((c) => ({
    label: c.label, color: c.color,
    value: state.transactions.filter((t) => t.category === c.id).reduce((s, t) => s + -t.amount, 0),
  })).filter((s) => s.value > 0);

  const weeks = weeklyTotals();
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const topGoals = [...state.goals].sort((a, b) => (b.saved / b.target) - (a.saved / a.target)).slice(0, 2);

  el.innerHTML =
    '<h2>Dasbor ' + esc(state.household.month) + '</h2>' +
    '<p class="lede">' + esc(state.household.name) + ' · ' + esc(state.household.city) +
    ' · ' + state.household.members + ' anggota keluarga. Semua angka bisa diubah — ' +
    'tambah pemasukan di <a href="#/perencana">Perencana</a>, catat belanja di ' +
    '<a href="#/transaksi">Transaksi</a>.</p>' +
    (savedNote ? '<p class="saved-note">' + esc(savedNote) + '</p>' : '') +

    '<div class="cards">' +
    '<div class="card"><div class="k">Pemasukan bulan ini</div><div class="v good">' + formatRp(earned) + '</div>' +
    '<div class="s">Dari rencana ' + formatRp(income) + '</div></div>' +
    '<div class="card"><div class="k">Pengeluaran tercatat</div><div class="v bad">' + formatRp(spent) + '</div>' +
    '<div class="s">' + state.transactions.filter((t) => t.amount < 0).length + ' transaksi bulan ini</div></div>' +
    '<div class="card"><div class="k">Saldo berjalan</div><div class="v' + (balance >= 0 ? ' good' : ' bad') + '">' + formatRp(balance) + '</div>' +
    '<div class="s">Pemasukan dikurangi pengeluaran</div></div>' +
    '<div class="card"><div class="k">Rencana vs terpakai</div><div class="v">' + formatRp(budgetSpent) + '</div>' +
    '<div class="s">dari rencana ' + formatRp(planned) + ' · sisa rencana ' + formatRp(planned - budgetSpent) + '</div></div>' +
    '</div>' +

    '<div class="grid2">' +
    '<section class="card block"><h3>Belanja per kategori</h3>' +
    '<canvas id="dash-donut"></canvas><ul class="legend" id="dash-legend"></ul></section>' +
    '<section class="card block"><h3>Pemasukan vs pengeluaran per minggu</h3>' +
    '<canvas id="dash-weekly"></canvas>' +
    '<p class="tip"><b>Tabungan bulan ini:</b> rencana menyisihkan ' + saveRate + '% penghasilan (' +
    formatRp(income - planned) + '). ' +
    'Progres tujuan terbesar ada di <a href="#/tabungan">Target Tabungan</a>.</p></section>' +
    '</div>' +

    '<div class="grid2">' +
    '<section class="card block"><h3>Transaksi terakhir</h3>' +
    '<table><tbody>' +
    recent.map((t) => '<tr><td>' + monthName(t.date) + '</td><td>' + esc(t.label) + '</td>' +
      '<td class="num"' + (t.amount < 0 ? ' style="color:#b03a5b"' : ' style="color:#2e7d5b"') + '>' +
      formatRp(t.amount) + '</td></tr>').join('') +
    '</tbody></table><p><a href="#/transaksi">Lihat semua transaksi →</a></p></section>' +
    '<section class="card block"><h3>Target tabungan terdepan</h3>' +
    topGoals.map((g) => {
      const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      return '<p><strong>' + esc(g.label) + '</strong><br><span class="goal-meta">' +
        formatRp(g.saved) + ' dari ' + formatRp(g.target) + ' · ' + pct + '%</span></p>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>';
    }).join('') +
    '<p><a href="#/tabungan">Lihat semua target tabungan →</a></p></section>' +
    '</div>';

  drawDonut(el.querySelector('#dash-donut'), byCategory, el.querySelector('#dash-legend'));
  drawWeeklyBars(el.querySelector('#dash-weekly'), weeks);
}

function weeklyTotals() {
  const weeks = [
    { label: '1–7 Nov', income: 0, expense: 0 },
    { label: '8–14 Nov', income: 0, expense: 0 },
    { label: '15–21 Nov', income: 0, expense: 0 },
    { label: '22–28 Nov', income: 0, expense: 0 },
  ];
  for (const t of state.transactions) {
    const day = Number(String(t.date).slice(8, 10));
    const i = Math.min(3, Math.floor((day - 1) / 7));
    if (t.amount > 0) weeks[i].income += t.amount;
    else weeks[i].expense += -t.amount;
  }
  return weeks;
}

// ---- Transaksi ----
function renderTransactions(el) {
  const earned = state.transactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const spent = state.transactions.filter((t) => t.amount < 0).reduce((s, t) => s + -t.amount, 0);

  el.innerHTML =
    '<h2>Catatan Transaksi</h2>' +
    '<p class="lede">Semua uang masuk dan keluar ' + esc(state.household.month) +
    '. Saring berdasarkan kategori, tambah transaksi baru, atau hapus yang salah catat.</p>' +
    '<div class="cards">' +
    '<div class="card"><div class="k">Total masuk</div><div class="v good">' + formatRp(earned) + '</div></div>' +
    '<div class="card"><div class="k">Total keluar</div><div class="v bad">' + formatRp(spent) + '</div></div>' +
    '<div class="card"><div class="k">Saldo</div><div class="v">' + formatRp(earned - spent) + '</div></div>' +
    '</div>' +
    '<div class="filter-row"><label for="cat-filter">Tampilkan:</label>' +
    '<select id="cat-filter"><option value="">Semua kategori</option>' +
    '<option value="__income">Pemasukan saja</option>' +
    CATEGORIES.map((c) => '<option value="' + c.id + '">' + esc(c.label) + '</option>').join('') +
    '</select><span class="saved-note" id="tx-count"></span></div>' +
    '<section class="card block"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>' +
    '<tbody id="tx-body"></tbody></table></section>' +
    '<section class="card block"><h3>Tambah transaksi</h3>' +
    '<form class="inline" id="add-tx">' +
    '<label>Tanggal<input type="date" name="date" value="2026-11-28" required></label>' +
    '<label>Keterangan<input name="label" required placeholder="cth: Belanja sayur" size="24"></label>' +
    '<label>Kategori<select name="category"><option value="">Pemasukan</option>' +
    CATEGORIES.map((c) => '<option value="' + c.id + '">' + esc(c.label) + '</option>').join('') +
    '</select></label>' +
    '<label>Jumlah (Rp)<input name="amount" required inputmode="numeric" placeholder="50000" size="12"></label>' +
    '<label><span>Jenis</span><select name="kind"><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select></label>' +
    '<button type="submit">+ Tambah transaksi</button></form>' +
    '<p class="tip"><b>Catatan:</b> pilih kategori “Pemasukan” kosong untuk uang masuk, ' +
    'atau isi kategorinya untuk pengeluaran. Jumlah selalu ditulis positif; jenisnya yang menentukan arahnya.</p></section>';

  const body = el.querySelector('#tx-body');
  const count = el.querySelector('#tx-count');
  const filter = el.querySelector('#cat-filter');

  function drawRows() {
    const f = filter.value;
    const rows = [...state.transactions]
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .filter((t) => {
        if (f === '') return true;
        if (f === '__income') return t.amount > 0;
        return t.category === f;
      });
    body.innerHTML = rows.length ? rows.map((t) => {
      const c = t.category ? categoryById(t.category) : null;
      return '<tr><td>' + monthName(t.date) + '</td><td>' + esc(t.label) + '</td>' +
        '<td>' + (c ? '<span class="pill" style="background:' + c.color + '">' + esc(c.label) + '</span>' : '—') + '</td>' +
        '<td class="num"' + (t.amount < 0 ? ' style="color:#b03a5b"' : ' style="color:#2e7d5b"') + '>' +
        formatRp(t.amount) + '</td>' +
        '<td><button class="danger" data-del-tx="' + t.id + '">Hapus</button></td></tr>';
    }).join('') : '<tr><td colspan="5" class="empty">Tidak ada transaksi untuk saringan ini.</td></tr>';
    count.textContent = rows.length + ' transaksi ditampilkan';
    body.querySelectorAll('[data-del-tx]').forEach((btn) => btn.addEventListener('click', () => {
      state.transactions = state.transactions.filter((x) => x.id !== btn.dataset.delTx);
      save();
      renderTransactions(el);
    }));
  }

  filter.addEventListener('change', drawRows);
  drawRows();

  el.querySelector('#add-tx').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const amount = parseAmount(f.get('amount'));
    if (Number.isNaN(amount) || amount <= 0) { alert('Isi jumlah transaksi dengan angka rupiah yang benar.'); return; }
    const kind = String(f.get('kind'));
    state.transactions.push({
      id: uid('t-'), date: String(f.get('date')), label: String(f.get('label')).trim(),
      category: String(f.get('category')) || null,
      amount: kind === 'in' ? amount : -amount,
    });
    save();
    renderTransactions(el);
  });
}

window.addEventListener('hashchange', render);
render();
