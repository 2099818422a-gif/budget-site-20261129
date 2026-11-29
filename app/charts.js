// HomeLedger charts: small canvas drawings, no libraries.
// The donut shows where the month's money went; the bars show the
// last six months of spending against income.

function fitCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width));
  const h = Math.max(1, Math.round(rect.height));
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

// segments: [{ value, color, label }]. Draws a donut with the total in the middle.
function drawDonut(canvas, segments, centerTop, centerBottom) {
  const { ctx, w, h } = fitCanvas(canvas);
  const total = segments.reduce((s, x) => s + x.value, 0);
  const cx = w / 2;
  const cy = h / 2;
  const outer = Math.min(w, h) / 2 - 6;
  const inner = outer * 0.62;
  let angle = -Math.PI / 2;
  ctx.clearRect(0, 0, w, h);
  for (const seg of segments) {
    if (seg.value <= 0) continue;
    const sweep = (seg.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = seg.color;
    ctx.fill();
    angle += sweep;
  }
  // Punch the hole.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  // Centre labels.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1e2b22';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText(centerTop, cx, cy - 2);
  ctx.fillStyle = '#6b7a6e';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(centerBottom, cx, cy + 18);
}

// rows: [{ label, spent, income }]. Bars for spending, dots for income.
function drawBars(canvas, rows) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const padL = 44, padR = 10, padT = 14, padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxV = Math.max(...rows.map((r) => Math.max(r.spent, r.income))) * 1.1;
  const slot = plotW / rows.length;
  const barW = Math.min(46, slot * 0.52);
  // Gridlines + y labels.
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#8a948c';
  ctx.textAlign = 'right';
  ctx.strokeStyle = '#e5ddcc';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const v = (maxV / 4) * i;
    const y = padT + plotH - (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillText('$' + Math.round(v).toLocaleString('en-US'), padL - 6, y + 4);
  }
  // Bars.
  rows.forEach((r, i) => {
    const x = padL + slot * i + (slot - barW) / 2;
    const bh = (r.spent / maxV) * plotH;
    const y = padT + plotH - bh;
    ctx.fillStyle = '#2e6b4f';
    ctx.beginPath();
    ctx.roundRect(x, y, barW, bh, [4, 4, 0, 0]);
    ctx.fill();
    // Income marker: a gold dot above the bar's income height.
    const iy = padT + plotH - (r.income / maxV) * plotH;
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(x + barW / 2, iy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fffdf8';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Labels.
    ctx.fillStyle = '#1e2b22';
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('$' + Math.round(r.spent).toLocaleString('en-US'), x + barW / 2, y - 6);
    ctx.fillStyle = '#6b7a6e';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(r.label, x + barW / 2, h - 8);
  });
}
