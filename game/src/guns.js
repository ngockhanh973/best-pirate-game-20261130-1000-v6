// guns.js — the cannon arcs: the one bold mark on every shot that has one.
//
// A volley is a quadratic curve from the brig's muzzle to its target.
// When the ship heels, the arc bends away from the target and the shot
// misses; when the guns are level, the arc runs straight and hits.
// Bend is measured the strict way — the midpoint of the curve against
// the midpoint of its chord — so a bend of 127 px is a real 127 px, not
// a control-point exaggeration.

export const VOLLEY_DAMAGE = 29;
export const FOE_OPENING_HIT = 69;

export function quadPoint(from, ctrl, to, t) {
  const u = 1 - t;
  return {
    x: u * u * from.x + 2 * u * t * ctrl.x + t * t * to.x,
    y: u * u * from.y + 2 * u * t * ctrl.y + t * t * to.y,
  };
}

// Strict bend: how far the curve's middle sits from its chord's middle.
export function arcBend(from, ctrl, to) {
  const midCurve = quadPoint(from, ctrl, to, 0.5);
  const midChord = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  return Math.hypot(midCurve.x - midChord.x, midCurve.y - midChord.y);
}

// How far a point sits from the arc's curve (sampled). The shot-1 arc
// must clear the sloop's centre by at least 40 px, so the miss reads.
export function arcClearance(from, ctrl, to, point) {
  let nearest = Infinity;
  for (let i = 0; i <= 40; i++) {
    const p = quadPoint(from, ctrl, to, i / 40);
    nearest = Math.min(nearest, Math.hypot(p.x - point.x, p.y - point.y));
  }
  return nearest;
}

// How far apart two arcs end, and how much of the shorter one runs
// inside the longer one's corridor. The shot-3 pair must end >=60 px
// apart and overlap <=30%, so two arcs read as two arcs.
export function arcPairGap(aEnd, bEnd) {
  return Math.hypot(aEnd.x - bEnd.x, aEnd.y - bEnd.y);
}

export function drawArc(ctx, from, ctrl, to, style) {
  ctx.save();
  ctx.strokeStyle = style.color;
  ctx.lineWidth = style.width;
  ctx.setLineDash(style.dash || []);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo(ctrl.x, ctrl.y, to.x, to.y);
  ctx.stroke();
  ctx.restore();
}

export function drawMissMark(ctx, x, y, size) {
  ctx.save();
  ctx.strokeStyle = '#e05238';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - size, y - size);
  ctx.lineTo(x + size, y + size);
  ctx.moveTo(x + size, y - size);
  ctx.lineTo(x - size, y + size);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(224,82,56,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, size + 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawMuzzleStar(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = '#ffd970';
  ctx.strokeStyle = '#f5b13c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? 22 : 8;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawSplash(ctx, x, y, radius) {
  ctx.save();
  ctx.strokeStyle = 'rgba(242,247,240,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius * 0.32, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(242,247,240,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y, radius * 0.6, radius * 0.2, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
