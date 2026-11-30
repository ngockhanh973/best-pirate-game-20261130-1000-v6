// hulls.js — the two ships, drawn so their silhouettes never confuse.
//
// The brig Brine Meridian: two masts, amber square sails, a long dark
// hull with a red bow and lit stern windows. The sloop: one mast, one
// black-and-red lateen sail, a low hull. Both heel with the voyage's
// heel angle, and both leave a wake that bends when the helm answers.

export function paintBrig(ctx, x, y, heelDeg) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((heelDeg * Math.PI) / 180);
  // Wake: two curved strokes trailing astern, bending with the heel.
  ctx.strokeStyle = 'rgba(242,247,240,0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-150, 26);
  ctx.quadraticCurveTo(-110, 44, -58, 30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-150, 38);
  ctx.quadraticCurveTo(-105, 56, -52, 40);
  ctx.stroke();
  // Hull: long, dark, red bow.
  ctx.fillStyle = '#2a1a12';
  ctx.beginPath();
  ctx.moveTo(-150, 6);
  ctx.lineTo(130, 6);
  ctx.lineTo(108, 34);
  ctx.lineTo(-128, 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a02c1e';
  ctx.beginPath();
  ctx.moveTo(-150, 6);
  ctx.lineTo(-128, 6);
  ctx.lineTo(-128, 34);
  ctx.lineTo(-146, 22);
  ctx.closePath();
  ctx.fill();
  // Gunports: seven amber dots along the hull.
  ctx.fillStyle = '#f5b13c';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(-104 + i * 34, 20, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stern windows, lit warm (depth: a lit cabin at dusk).
  ctx.fillStyle = '#ffd970';
  ctx.fillRect(96, 10, 10, 10);
  ctx.fillRect(112, 10, 10, 10);
  // Two masts with amber square sails.
  paintMast(ctx, -58, -108);
  paintMast(ctx, 52, -96);
  ctx.restore();
}

function paintMast(ctx, mx, topY) {
  ctx.strokeStyle = '#1d120b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(mx, 8);
  ctx.lineTo(mx, topY);
  ctx.stroke();
  ctx.fillStyle = '#f5b13c';
  ctx.strokeStyle = '#8a6b3a';
  ctx.lineWidth = 2;
  const sailW = 74;
  const sailH = 62;
  ctx.beginPath();
  ctx.moveTo(mx - sailW / 2, topY + 6);
  ctx.lineTo(mx + sailW / 2, topY + 6);
  ctx.lineTo(mx + sailW / 2 - 8, topY + 6 + sailH);
  ctx.lineTo(mx - sailW / 2 + 8, topY + 6 + sailH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Sail seams.
  ctx.strokeStyle = 'rgba(138,107,58,0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(mx - sailW / 2 + 4, topY + 26);
  ctx.lineTo(mx + sailW / 2 - 4, topY + 26);
  ctx.moveTo(mx - sailW / 2 + 6, topY + 46);
  ctx.lineTo(mx + sailW / 2 - 6, topY + 46);
  ctx.stroke();
}

export function paintSloop(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Low black hull.
  ctx.fillStyle = '#241a16';
  ctx.beginPath();
  ctx.moveTo(-78, 0);
  ctx.lineTo(72, 0);
  ctx.lineTo(56, 22);
  ctx.lineTo(-62, 22);
  ctx.closePath();
  ctx.fill();
  // One mast, one lateen sail: black with a red panel.
  ctx.strokeStyle = '#1d120b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -104);
  ctx.stroke();
  ctx.fillStyle = '#1a1214';
  ctx.beginPath();
  ctx.moveTo(0, -104);
  ctx.lineTo(58, -6);
  ctx.lineTo(0, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a02c1e';
  ctx.beginPath();
  ctx.moveTo(0, -104);
  ctx.lineTo(58, -6);
  ctx.lineTo(26, -6);
  ctx.lineTo(0, -52);
  ctx.closePath();
  ctx.fill();
  // A small red pennant at the masthead.
  ctx.fillStyle = '#c23a22';
  ctx.beginPath();
  ctx.moveTo(0, -104);
  ctx.lineTo(22, -99);
  ctx.lineTo(0, -93);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function paintCrate(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12);
  ctx.fillStyle = '#8a6b3a';
  ctx.fillRect(-13, -13, 26, 26);
  ctx.strokeStyle = '#5d4526';
  ctx.lineWidth = 2;
  ctx.strokeRect(-13, -13, 26, 26);
  ctx.beginPath();
  ctx.moveTo(-13, -13);
  ctx.lineTo(13, 13);
  ctx.moveTo(13, -13);
  ctx.lineTo(-13, 13);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(242,247,240,0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 18, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
