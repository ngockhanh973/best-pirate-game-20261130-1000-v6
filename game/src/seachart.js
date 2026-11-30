// seachart.js — the mini chart and the tally graphs.
//
// The chart is the same drawing everywhere it appears: six ports on a
// dark sea panel, the sailed route in gold, visited ports as gold dots,
// unvisited ports as foam dots. The title "CHART — 6 PORTS" always gets
// its own clear box, 14 px clear of anything above it.

export const CHART_TITLE = 'CHART — 6 PORTS';

export function paintMiniChart(ctx, x, y, w, h, harbours, routeKeys) {
  ctx.save();
  ctx.fillStyle = '#0c2429';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#f9efce';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  // Chart grid.
  ctx.strokeStyle = 'rgba(242,247,240,0.12)';
  ctx.lineWidth = 1;
  for (let gx = x + 52; gx < x + w; gx += 52) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }
  for (let gy = y + 40; gy < y + h; gy += 40) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }
  // Title, top-left, never covered by anything.
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f5b13c';
  ctx.fillText(CHART_TITLE, x + 10, y + 14);
  // Ports: map the sea layout into the chart box.
  const placed = harbours.map((port) => ({
    ...port,
    cx: x + 28 + (port.x / 1280) * (w - 56),
    cy: y + 42 + (port.y / 800) * (h - 78),
  }));
  // Route line first, then dots, then labels.
  ctx.strokeStyle = '#f5b13c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  routeKeys.forEach((key, i) => {
    const p = placed.find((q) => q.key === key);
    if (!p) return;
    if (i === 0) ctx.moveTo(p.cx, p.cy);
    else ctx.lineTo(p.cx, p.cy);
  });
  ctx.stroke();
  for (const p of placed) {
    const visited = routeKeys.includes(p.key);
    ctx.fillStyle = visited ? '#f5b13c' : '#f2f7f0';
    ctx.beginPath();
    ctx.arc(p.cx, p.cy, visited ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(8,42,48,0.9)';
    const labelY = p.cy - 16;
    ctx.strokeText(p.short, p.cx, labelY);
    ctx.fillStyle = '#f9efce';
    ctx.fillText(p.short, p.cx, labelY);
  }
  ctx.restore();
}

// A small two-point line graph: heel 14 -> 20 -> 9, wind 14 -> 18.
export function paintTrailGraph(ctx, x, y, w, h, label, values, color, unit) {
  ctx.save();
  ctx.fillStyle = '#f9efce';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#0e1f1d';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#0e1f1d';
  ctx.fillText(label, x - 2, y - 8);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const px = (i) => x + 14 + (i * (w - 28)) / (values.length - 1);
  const py = (v) => y + h - 12 - ((v - min) / span) * (h - 30);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  values.forEach((v, i) => {
    if (i === 0) ctx.moveTo(px(i), py(v));
    else ctx.lineTo(px(i), py(v));
  });
  ctx.stroke();
  ctx.font = '700 14px Georgia, serif';
  ctx.fillStyle = color;
  values.forEach((v, i) => {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(v), px(i), py(v) - 12);
  });
  ctx.restore();
}
