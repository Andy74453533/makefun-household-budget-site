// Grafik kanvas sederhana yang digambar sendiri (tanpa pustaka luar):
// donat pembagian belanja per kategori dan batang rencana vs realisasi.

function setupCanvas(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 320;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

function moneyShort(n) {
  if (n >= 1000000) return 'Rp ' + (n / 1000000).toFixed(1).replace('.', ',') + ' jt';
  if (n >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return 'Rp ' + n;
}

// Donat: slices = [{label, value, color}], dengan legenda di bawah kanvas.
export function drawDonut(canvas, slices, legendEl) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const { ctx, width, height } = setupCanvas(canvas, 210);
  const cx = width / 2;
  const cy = 105;
  const rOuter = 82;
  const rInner = 52;
  ctx.clearRect(0, 0, width, height);
  if (total <= 0) {
    ctx.fillStyle = '#718096';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Belum ada data belanja', cx, cy);
    if (legendEl) legendEl.innerHTML = '';
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rOuter, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, rInner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1a202c';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(moneyShort(total), cx, cy - 2);
  ctx.fillStyle = '#718096';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('total belanja', cx, cy + 16);
  if (legendEl) {
    legendEl.innerHTML = slices
      .map((s) => {
        const pct = Math.round((s.value / total) * 100);
        return '<li><span class="dot" style="background:' + s.color + '"></span>' +
          s.label + ' <strong>' + moneyShort(s.value) + '</strong> · ' + pct + '%</li>';
      })
      .join('');
  }
}

// Batang mendatar: rencana vs realisasi per baris anggaran.
export function drawPlanBars(canvas, rows) {
  const { ctx, width, height } = setupCanvas(canvas, Math.max(120, rows.length * 46 + 30));
  ctx.clearRect(0, 0, width, height);
  const labelW = 140;
  const valueW = 155;
  const barW = width - labelW - valueW;
  const max = Math.max(1, ...rows.map((r) => Math.max(r.planned, r.spent)));
  ctx.font = '12px system-ui, sans-serif';
  rows.forEach((r, i) => {
    const y = 14 + i * 46;
    ctx.fillStyle = '#1a202c';
    ctx.textAlign = 'left';
    const label = r.label.length > 22 ? r.label.slice(0, 21) + '…' : r.label;
    ctx.fillText(label, 0, y + 10);
    const planW = Math.max(2, (r.planned / max) * barW);
    const spentW = Math.max(2, (r.spent / max) * barW);
    ctx.fillStyle = '#cbd5e0';
    ctx.fillRect(labelW, y, planW, 10);
    ctx.fillStyle = r.spent > r.planned ? '#b03a5b' : '#2e7d5b';
    ctx.fillRect(labelW, y + 13, spentW, 10);
    ctx.fillStyle = '#4a5568';
    ctx.fillText(moneyShort(r.spent) + ' / ' + moneyShort(r.planned), labelW + barW + 8, y + 17);  });
  ctx.fillStyle = '#718096';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('■ rencana (abu-abu)   ■ realisasi (hijau; merah bila melebihi rencana)', 0, height - 6);
}

// Batang tegak: pemasukan vs pengeluaran per minggu (dari transaksi).
export function drawWeeklyBars(canvas, weeks) {
  const { ctx, width, height } = setupCanvas(canvas, 190);
  ctx.clearRect(0, 0, width, height);
  const max = Math.max(1, ...weeks.flatMap((w) => [w.income, w.expense]));
  const slot = width / Math.max(1, weeks.length);
  const barW = Math.min(26, slot / 3);
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  weeks.forEach((w, i) => {
    const x = slot * i + slot / 2;
    const inH = (w.income / max) * 130;
    const outH = (w.expense / max) * 130;
    ctx.fillStyle = '#2e7d5b';
    ctx.fillRect(x - barW - 2, 150 - inH, barW, inH);
    ctx.fillStyle = '#b03a5b';
    ctx.fillRect(x + 2, 150 - outH, barW, outH);
    ctx.fillStyle = '#4a5568';
    ctx.fillText(w.label, x, 168);
  });
  ctx.fillStyle = '#718096';
  ctx.textAlign = 'left';
  ctx.fillText('■ pemasukan (hijau)   ■ pengeluaran (merah)', 0, 12);
}
