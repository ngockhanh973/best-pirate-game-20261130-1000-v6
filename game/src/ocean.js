// ocean.js — the charted sea: dusk sky, teal water with a faint chart
// grid and contour lines, sand islands, compass, and the gold frame
// painted INSIDE the canvas (never a CSS border — a border outside the
// canvas is what made the v5 page taller than its viewport).
//
// Palette (v6, "salt-chart dusk" — new hexes inside the same dusk
// family): deep #082a30 · mid #0d4a44 · light #2e8567 · sun #f5b13c ·
// ember #c23a22 · parch #f9efce · parchDark #e9d6a4 · ink #0e1f1d ·
// foam #f2f7f0 · rope #86683f.

export const PALETTE = {
  deep: '#082a30',
  mid: '#0d4a44',
  light: '#2e8567',
  sun: '#f5b13c',
  ember: '#c23a22',
  parch: '#f9efce',
  parchDark: '#e9d6a4',
  ink: '#0e1f1d',
  foam: '#f2f7f0',
  rope: '#86683f',
};

export function paintSky(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 118);
  sky.addColorStop(0, '#2b1a2e');
  sky.addColorStop(0.45, '#7a3423');
  sky.addColorStop(0.8, '#c96a24');
  sky.addColorStop(1, '#f5b13c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 118);
  // Low dusk clouds, darker than the band behind them.
  ctx.fillStyle = 'rgba(43,26,46,0.55)';
  const clouds = [[90, 42, 150, 14], [430, 26, 190, 12], [820, 48, 170, 13], [1080, 30, 150, 12]];
  for (const [x, y, w, h] of clouds) {
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintSun(ctx, x, y, radius) {
  const glow = ctx.createRadialGradient(x, y, radius * 0.4, x, y, radius * 2.1);
  glow.addColorStop(0, 'rgba(245,177,60,0.55)');
  glow.addColorStop(1, 'rgba(245,177,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius * 2.2, y - radius * 2.2, radius * 4.4, radius * 4.4);
  ctx.fillStyle = '#ffd970';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function paintSea(ctx) {
  const sea = ctx.createLinearGradient(0, 118, 0, 800);
  sea.addColorStop(0, '#0d4a44');
  sea.addColorStop(0.5, '#0a3537');
  sea.addColorStop(1, '#082a30');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 118, 1280, 682);
  // Faint chart grid on the water — the sea's own look.
  ctx.strokeStyle = 'rgba(242,247,240,0.07)';
  ctx.lineWidth = 1;
  for (let x = 40; x < 1280; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 118);
    ctx.lineTo(x, 800);
    ctx.stroke();
  }
  for (let y = 180; y < 800; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // Contour rings, wider apart than the grid, like a surveyed chart.
  ctx.strokeStyle = 'rgba(242,247,240,0.10)';
  const rings = [[420, 300, 150, 46], [760, 430, 190, 56], [240, 560, 170, 52], [980, 180, 150, 44]];
  for (const [x, y, rx, ry] of rings) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x, y, rx * 0.7, ry * 0.7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Two-tone wave ticks.
  ctx.strokeStyle = 'rgba(46,133,103,0.8)';
  ctx.lineWidth = 2;
  const ticks = [[180, 470], [330, 620], [560, 380], [720, 560], [1010, 470], [120, 700], [880, 690], [1150, 560]];
  for (const [x, y] of ticks) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 14, y - 7, x + 30, y);
    ctx.stroke();
  }
}

export function paintIsle(ctx, port) {
  ctx.save();
  ctx.translate(port.x, port.y);
  ctx.strokeStyle = 'rgba(249,239,206,0.75)';
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 92, 34, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#d9c48d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 72, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6b3a';
  ctx.beginPath();
  ctx.arc(-16, -2, 4, 0, Math.PI * 2);
  ctx.arc(14, 3, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  seaLabel(ctx, port.name, port.x, port.y + 52);
}

export function seaLabel(ctx, text, x, y) {
  ctx.save();
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(8,42,48,0.9)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = '#f9efce';
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function paintCompass(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#f9efce';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f5b13c';
  ctx.beginPath();
  ctx.moveTo(0, -38);
  ctx.lineTo(9, 6);
  ctx.lineTo(0, 0);
  ctx.lineTo(-9, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f9efce';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', 0, -64);
  ctx.fillText('S', 0, 66);
  ctx.fillText('W', -64, 0);
  ctx.fillText('E', 64, 0);
  ctx.restore();
}

// The gold frame, drawn inside the canvas so the page stays 1280x800.
export function paintFrame(ctx) {
  ctx.save();
  ctx.strokeStyle = '#f5b13c';
  ctx.lineWidth = 3;
  ctx.strokeRect(9, 9, 1262, 782);
  ctx.strokeStyle = 'rgba(245,177,60,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(14, 14, 1252, 772);
  ctx.restore();
}
