// placards.js — parchment panels, dark pills, gauges and banners.
//
// One rule runs through all of them: every label sets its own fillStyle
// before it draws (the v5 "SAIL ON" bug was a label that trusted the
// fillStyle a panel had left behind). Text on the sea always gets a dark
// outline first, so it reads at 300 px.

export function setDisplay(ctx, size, weight) {
  ctx.font = `${weight || 700} ${size}px Georgia, serif`;
}

export function setBody(ctx, size, weight) {
  ctx.font = `${weight || 400} ${size}px system-ui, sans-serif`;
}

export function outlinedText(ctx, text, x, y, fill, size, weight, align) {
  ctx.save();
  setDisplay(ctx, size, weight);
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(8,42,48,0.92)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function parchment(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#f9efce';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#0e1f1d';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
  ctx.strokeStyle = 'rgba(14,31,29,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
  ctx.restore();
}

export function darkPill(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.fillStyle = fill || 'rgba(12,32,36,0.85)';
  const r = h / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + r, r, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function pillText(ctx, text, cx, y, size, fill) {
  ctx.save();
  setBody(ctx, size, 700);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill || '#f2f7f0';
  ctx.fillText(text, cx, y);
  ctx.restore();
}

// Hull bar: green while the hull holds, ember red once it is shot up.
// pct is a 0..1 fraction — the fill is (w-4)*pct, never divided twice.
export function hullBar(ctx, x, y, w, h, pct) {
  ctx.save();
  ctx.fillStyle = '#e9d6a4';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#0e1f1d';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = pct >= 0.5 ? '#2e8567' : '#c23a22';
  ctx.fillRect(x + 2, y + 2, (w - 4) * pct, h - 4);
  ctx.restore();
}

// Ballast gauge: a parchment strip with a gold fill and an ink label.
export function ballastGauge(ctx, x, y, w, h, label, fillPct) {
  parchment(ctx, x, y, w, h);
  ctx.save();
  setDisplay(ctx, 22, 700);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0e1f1d';
  ctx.fillText(label, x + 16, y + h / 2);
  const barX = x + w - 210;
  ctx.fillStyle = '#e9d6a4';
  ctx.fillRect(barX, y + 10, 190, h - 20);
  ctx.strokeStyle = '#0e1f1d';
  ctx.lineWidth = 2;
  ctx.strokeRect(barX, y + 10, 190, h - 20);
  ctx.fillStyle = '#f5b13c';
  ctx.fillRect(barX + 2, y + 12, 186 * fillPct, h - 24);
  ctx.restore();
}

// A full-width banner: ember red with a cream headline.
export function banner(ctx, x, y, w, h, text, size) {
  ctx.save();
  ctx.fillStyle = '#c23a22';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#f9efce';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  setDisplay(ctx, size, 700);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(14,31,29,0.9)';
  ctx.strokeText(text, x + w / 2, y + h / 2 + 1);
  ctx.fillStyle = '#f9efce';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}
