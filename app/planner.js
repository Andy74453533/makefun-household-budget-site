// Halaman Perencana Anggaran Bulanan: pemasukan dan rencana belanja per
// kategori, bisa tambah dan hapus, dengan donat pembagian belanja dan batang
// rencana vs realisasi yang digambar dari data yang sama.

import { CATEGORIES, categoryById } from './data.js';
import { drawDonut, drawPlanBars } from './charts.js';
import { esc, formatRp, parseAmount, uid } from './helpers.js';

export function renderPlanner(state, save, el) {
  const income = state.income.reduce((s, x) => s + x.amount, 0);
  const planned = state.budget.reduce((s, x) => s + x.planned, 0);
  const spent = state.budget.reduce((s, x) => s + x.spent, 0);
  const remaining = income - planned;

  const byCategory = CATEGORIES.map((c) => ({
    label: c.label,
    color: c.color,
    value: state.budget.filter((b) => b.category === c.id).reduce((s, b) => s + b.planned, 0),
  })).filter((s) => s.value > 0);

  el.innerHTML =
    '<h2>Perencana Anggaran Bulanan</h2>' +
    '<p class="lede">Susun rencana belanja ' + esc(state.household.month) + ' untuk ' +
    esc(state.household.name) + '. Tambah pemasukan dan pos belanja, lalu lihat ' +
    'apakah rencana masih muat di dalam penghasilan.</p>' +

    '<div class="cards">' +
    card('Total pemasukan', formatRp(income), state.income.length + ' sumber') +
    card('Total rencana belanja', formatRp(planned), state.budget.length + ' pos belanja') +
    card('Sisa setelah rencana', formatRp(remaining), remaining >= 0 ? 'Aman — masih ada sisa untuk ditabung.' : 'Rencana melebihi pemasukan!', remaining >= 0 ? 'good' : 'bad') +
    card('Sudah terpakai', formatRp(spent), 'dari ' + formatRp(planned) + ' yang direncanakan') +
    '</div>' +

    '<div class="grid2">' +
    '<section class="card block"><h3>Pembagian rencana belanja</h3>' +
    '<canvas id="donut"></canvas><ul class="legend" id="donut-legend"></ul></section>' +
    '<section class="card block"><h3>Rencana vs realisasi</h3>' +
    '<canvas id="plan-bars"></canvas></section>' +
    '</div>' +

    '<section class="card block"><h3>Pemasukan</h3>' +
    '<table><thead><tr><th>Sumber</th><th>Catatan</th><th class="num">Jumlah / bulan</th><th></th></tr></thead><tbody>' +
    state.income.map((x) =>
      '<tr><td>' + esc(x.label) + '</td><td>' + esc(x.note || '') + '</td>' +
      '<td class="num">' + formatRp(x.amount) + '</td>' +
      '<td><button class="danger" data-del-income="' + x.id + '">Hapus</button></td></tr>'
    ).join('') +
    '</tbody></table>' +
    '<form class="inline" id="add-income">' +
    '<label>Sumber pemasukan<input name="label" required placeholder="cth: Gaji tambahan" size="24"></label>' +
    '<label>Jumlah (Rp)<input name="amount" required inputmode="numeric" placeholder="1000000" size="12"></label>' +
    '<label>Catatan<input name="note" placeholder="cth: Masuk tiap 25" size="18"></label>' +
    '<button type="submit">+ Tambah pemasukan</button></form></section>' +

    '<section class="card block"><h3>Pos belanja</h3>' +
    '<table><thead><tr><th>Pos belanja</th><th>Kategori</th><th class="num">Rencana</th><th class="num">Terpakai</th><th></th></tr></thead><tbody>' +
    state.budget.map((b) => {
      const c = categoryById(b.category);
      return '<tr' + (b.spent > b.planned ? ' class="over"' : '') + '><td>' + esc(b.label) + '</td>' +
        '<td><span class="pill" style="background:' + c.color + '">' + esc(c.label) + '</span></td>' +
        '<td class="num">' + formatRp(b.planned) + '</td>' +
        '<td class="num">' + formatRp(b.spent) + '</td>' +
        '<td><button class="danger" data-del-budget="' + b.id + '">Hapus</button></td></tr>';
    }).join('') +
    '</tbody></table>' +
    '<form class="inline" id="add-budget">' +
    '<label>Pos belanja<input name="label" required placeholder="cth: Belanja sayur" size="22"></label>' +
    '<label>Kategori<select name="category">' +
    CATEGORIES.map((c) => '<option value="' + c.id + '">' + esc(c.label) + '</option>').join('') +
    '</select></label>' +
    '<label>Rencana (Rp)<input name="planned" required inputmode="numeric" placeholder="500000" size="11"></label>' +
    '<label>Sudah terpakai (Rp)<input name="spent" inputmode="numeric" placeholder="0" size="11"></label>' +
    '<button type="submit">+ Tambah pos belanja</button></form>' +
    '<p class="tip"><b>Aturan 50/30/20:</b> usahakan kebutuhan pokok (makan, rumah, transport) ' +
    'tidak lebih dari 50% penghasilan, keinginan 30%, dan tabungan 20%. ' +
    'Lihat pembagiannya di <a href="#/panduan">halaman Panduan</a>.</p></section>';

  drawDonut(el.querySelector('#donut'), byCategory, el.querySelector('#donut-legend'));
  drawPlanBars(el.querySelector('#plan-bars'), state.budget);

  el.querySelector('#add-income').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const amount = parseAmount(f.get('amount'));
    if (Number.isNaN(amount) || amount <= 0) { alert('Isi jumlah pemasukan dengan angka rupiah yang benar.'); return; }
    state.income.push({ id: uid('inc-'), label: String(f.get('label')).trim(), amount, note: String(f.get('note') || '').trim() });
    save();
    renderPlanner(state, save, el);
  });

  el.querySelector('#add-budget').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const planned = parseAmount(f.get('planned'));
    const spent = parseAmount(f.get('spent')) || 0;
    if (Number.isNaN(planned) || planned <= 0) { alert('Isi rencana belanja dengan angka rupiah yang benar.'); return; }
    state.budget.push({
      id: uid('b-'), label: String(f.get('label')).trim(),
      category: String(f.get('category')), planned, spent,
    });
    save();
    renderPlanner(state, save, el);
  });

  el.querySelectorAll('[data-del-income]').forEach((btn) => btn.addEventListener('click', () => {
    state.income = state.income.filter((x) => x.id !== btn.dataset.delIncome);
    save();
    renderPlanner(state, save, el);
  }));
  el.querySelectorAll('[data-del-budget]').forEach((btn) => btn.addEventListener('click', () => {
    state.budget = state.budget.filter((x) => x.id !== btn.dataset.delBudget);
    save();
    renderPlanner(state, save, el);
  }));
}

function card(k, v, s, cls) {
  return '<div class="card"><div class="k">' + k + '</div>' +
    '<div class="v' + (cls ? ' ' + cls : '') + '">' + v + '</div>' +
    '<div class="s">' + s + '</div></div>';
}
