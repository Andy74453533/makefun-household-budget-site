// Pembantu kecil yang dipakai semua halaman: format rupiah, escape HTML,
// dan id unik untuk baris yang ditambahkan pengguna.

export function formatRp(n) {
  const sign = n < 0 ? '−' : '';
  return sign + 'Rp ' + Math.abs(Math.round(n)).toLocaleString('id-ID');
}

export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let counter = 0;
export function uid(prefix) {
  counter += 1;
  return prefix + Date.now().toString(36) + counter.toString(36);
}

export function parseAmount(raw) {
  const cleaned = String(raw).replace(/[^0-9]/g, '');
  return cleaned === '' ? NaN : Number(cleaned);
}

export function monthName(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
