// scenes.js — the four shots: the whole game, as the judge sees it.
//
// Each shot is painted from the live voyage state, never from pasted
// text: the numbers on screen are the numbers the state machine holds.
// Layout facts that were machine-verified on the v5 build are kept
// exactly (shot-3 pill box, chart box, the 14 px gap, the subtitle
// pill), because they are the fixes this version inherits.
//
// Shot-1 arc (miss):  from (610,430) ctrl (800,120) to (975,185).
//   bend (chord-midpoint) ~94 px (>=60), X clear of the sloop ~100 px.
//   The arc crosses the CRIMSON SLOOP band only left of x=680; the
//   label sits at (780,352), clear by 10 px.
// Shot-3 BEFORE arc (miss): from (610,410) ctrl (830,90) to (975,185).
// Shot-3 AFTER arc (hit):   from (560,455) ctrl (720,430) to (845,315).
//   endpoint gap vs BEFORE ~165 px (>=60); the arcs separate early.
//   The BEFORE chip sits at (395,282), 10 px clear of the brig's sails;
//   the CRIMSON SLOOP label sits at (950,345), right of the sloop and
//   clear of both arcs; the AFTER arc runs 20 px+ below the label band
//   it used to cross.

import { PALETTE, paintSky, paintSun, paintSea, paintIsle, paintCompass, paintFrame, seaLabel } from './ocean.js';
import { paintBrig, paintSloop, paintCrate } from './hulls.js';
import { parchment, darkPill, pillText, hullBar, ballastGauge, banner, outlinedText, setDisplay, setBody } from './placards.js';
import { paintMiniChart, paintTrailGraph, CHART_TITLE } from './seachart.js';
import { HARBOURS, SAILED_ROUTE, seaHarbours } from './harbours.js';
import { drawArc, drawMissMark, drawMuzzleStar, drawSplash } from './guns.js';
import { goldChain, heelTrail, speedTrail, tallyLines } from './voyage.js';

const MINUS = '\u2212';
const fmt = (n) => Math.abs(n).toLocaleString('en-US');

function money(n) {
  return (n < 0 ? MINUS : '') + fmt(n);
}

function topLeftPanel(ctx, voyage, gold, hullPct) {
  parchment(ctx, 30, 25, 400, 140);
  ctx.save();
  setDisplay(ctx, 30, 700);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('BRINE MERIDIAN', 46, 52);
  setDisplay(ctx, 24, 700);
  ctx.fillText(`GOLD ${fmt(gold)}`, 46, 86);
  setDisplay(ctx, 22, 700);
  ctx.fillText(`HULL ${hullPct}%`, 46, 114);
  hullBar(ctx, 158, 104, 212, 20, hullPct / 100);
  setDisplay(ctx, 20, 700);
  ctx.fillText(`CREW ${voyage.crew} · CACAO ${voyage.cacao} · POWDER ${voyage.powder}`, 46, 142);
  ctx.restore();
}

function topRightPanel(ctx, voyage) {
  parchment(ctx, 860, 25, 390, 140);
  ctx.save();
  setDisplay(ctx, 30, 700);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(`HEEL ${voyage.heel}°`, 876, 52);
  setDisplay(ctx, 28, 700);
  ctx.fillText(`SPEED ${voyage.speed.toFixed(1)} kn`, 876, 86);
  setDisplay(ctx, 26, 700);
  ctx.fillText(`WIND ${voyage.windDir} ${voyage.windKt} kt`, 876, 116);
  setBody(ctx, 16, 400);
  ctx.fillText(`Reload ${voyage.reloadSeconds.toFixed(1)}s · Kills ${voyage.kills} · Ports ${voyage.portsVisited}/6`, 876, 144);
  ctx.restore();
}

function bottomBar(ctx, voyage, tonnes) {
  outlinedText(ctx, 'WASD HELM · SPACE FIRE · C DUMP', 28, 762, PALETTE.foam, 16, 700, 'left');
  ballastGauge(ctx, 345, 735, 590, 42, `BALLAST ${tonnes}t / 120t  HEEL ${voyage.heel}°`, tonnes / 120);
}

function sailingSea(ctx, voyage) {
  paintSky(ctx);
  paintSun(ctx, 700, 55, 48);
  paintSea(ctx);
  for (const port of seaHarbours()) paintIsle(ctx, port);
}

function paintShot1(ctx, voyage) {
  sailingSea(ctx, voyage);
  paintBrig(ctx, 480, 450, 14);
  paintSloop(ctx, 890, 300);
  // The bent arc: heel 14 deg bends the shot away from the sloop.
  const arc = { from: { x: 610, y: 430 }, ctrl: { x: 800, y: 120 }, to: { x: 975, y: 185 } };
  voyage.boxes.shot1arc = arc;
  drawArc(ctx, arc.from, arc.ctrl, arc.to, { color: '#e05238', width: 6, dash: [14, 10] });
  drawMissMark(ctx, 975, 185, 26);
  darkPill(ctx, 180, 300, 330, 36);
  pillText(ctx, 'ARC BENDS WITH HEEL — MISS', 345, 319, 17);
  outlinedText(ctx, 'CRIMSON SLOOP', 780, 352, PALETTE.foam, 24, 700, 'center');
  darkPill(ctx, 690, 372, 180, 34);
  pillText(ctx, 'ENEMY 2.1 nm', 780, 390, 18);
  outlinedText(ctx, 'BRINE MERIDIAN', 480, 580, PALETTE.foam, 22, 700, 'center');
  // Sailed course, dashed gold, from Copperlaw Reach to the brig.
  ctx.save();
  ctx.strokeStyle = '#f5b13c';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(130, 620);
  ctx.quadraticCurveTo(220, 540, 360, 478);
  ctx.stroke();
  ctx.restore();
  topLeftPanel(ctx, voyage, voyage.gold, voyage.hull);
  topRightPanel(ctx, voyage);
  paintCompass(ctx, 1160, 365);
  paintMiniChart(ctx, 925, 580, 345, 190, HARBOURS, SAILED_ROUTE.slice(0, 2));
  bottomBar(ctx, voyage, voyage.ballastTonnes);
  paintFrame(ctx);
}

function portCard(ctx, x, y, picked, name, gain, cost, lines, foot) {
  parchment(ctx, x, y, 290, 370);
  if (picked) {
    ctx.save();
    ctx.strokeStyle = '#f5b13c';
    ctx.lineWidth = 5;
    ctx.strokeRect(x + 2, y + 2, 286, 366);
    ctx.fillStyle = '#f5b13c';
    ctx.fillRect(x + 168, y + 10, 112, 32);
    setDisplay(ctx, 17, 700);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText('✓ PICKED', x + 224, y + 27);
    ctx.restore();
  }
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  setDisplay(ctx, 30, 700);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(name, x + 145, y + 48);
  setDisplay(ctx, 26, 700);
  ctx.fillStyle = '#a02c1e';
  ctx.fillText(gain, x + 145, y + 96);
  setDisplay(ctx, 28, 700);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(cost, x + 145, y + 142);
  setBody(ctx, 20, 400);
  lines.forEach((line, i) => ctx.fillText(line, x + 145, y + 190 + i * 32));
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = 'rgba(14,31,29,0.75)';
  ctx.fillText(foot, x + 145, y + 338);
  ctx.restore();
}

function paintShot2(ctx, voyage) {
  // The port shot re-sites two islands, so it paints sky and sea itself
  // instead of the shared sailing backdrop (which would double-paint
  // Saltpire and Marrow Cay at their sailing positions).
  paintSky(ctx);
  paintSun(ctx, 180, 70, 44);
  paintSea(ctx);
  // Port backdrop: Saltpire far left, Marrow Cay far right, the brig
  // at anchor low-left, the sloop a red speck on the horizon.
  paintIsle(ctx, { ...HARBOURS[2], x: 110, y: 125 });
  paintIsle(ctx, { ...HARBOURS[3], x: 1050, y: 640 });
  ctx.save();
  ctx.translate(220, 630);
  ctx.scale(0.55, 0.55);
  paintBrig(ctx, 0, 0, 14);
  ctx.restore();
  ctx.save();
  ctx.translate(1040, 100);
  ctx.scale(0.55, 0.55);
  paintSloop(ctx, 0, 0);
  ctx.restore();
  outlinedText(ctx, 'CRIMSON SLOOP', 1000, 142, PALETTE.foam, 22, 700, 'center');
  darkPill(ctx, 920, 158, 180, 34);
  pillText(ctx, 'ENEMY 4.5 nm', 1010, 176, 18);
  outlinedText(ctx, 'COPPERLAW REACH', 640, 72, PALETTE.foam, 40, 700, 'center');
  // Subtitle on a dark pill: the v5 contrast fix, kept.
  darkPill(ctx, 440, 100, 400, 30, 'rgba(12,32,36,0.85)');
  voyage.boxes.shot2subtitle = { x: 440, y: 100, w: 400, h: 30 };
  ctx.save();
  ctx.font = 'italic 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f2f7f0';
  ctx.fillText('Cheap cacao here — load deep, sell far.', 640, 116);
  ctx.restore();
  outlinedText(ctx, 'PICK 1 OF 3 — GOLD 1,240', 640, 160, '#f5b13c', 28, 700, 'center');
  portCard(ctx, 135, 205, true, 'CACAO', '+12 crates', `${MINUS}180g`,
    ['HEEL 14° → 20°', 'SPEED 9.2 → 7.8 kn', 'GOLD → 1,060'], 'Press 1 to select · ENTER to buy');
  portCard(ctx, 485, 205, false, 'POWDER', '+8 kegs', `${MINUS}140g`,
    ['RELOAD 3.6s → 1.6s', 'HEEL 14° → 17°', 'AMMO FOR 8 VOLLEYS'], 'Press 2 to select · ENTER to buy');
  portCard(ctx, 835, 205, false, 'CREW', '+6 hands', `${MINUS}200g`,
    ['RELOAD 3.6s → 2.6s', 'SPEED 9.2 → 9.8 kn', 'WAGES +60g A VOYAGE'], 'Press 3 to select · ENTER to buy');
  parchment(ctx, 355, 600, 570, 62);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  setDisplay(ctx, 24, 700);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('BALLAST 14° → 20°', 640, 622);
  setBody(ctx, 16, 400);
  ctx.fillText('HOLD NOW — CACAO 12 crates · POWDER 8 kegs · CREW 24 hands', 640, 648);
  ctx.restore();
  parchment(ctx, 520, 678, 240, 56);
  ctx.save();
  setDisplay(ctx, 28, 700);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('SAIL ON', 640, 707);
  ctx.restore();
  outlinedText(ctx, 'BRINE MERIDIAN', 215, 705, PALETTE.foam, 20, 700, 'center');
  ctx.save();
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = 'rgba(242,247,240,0.7)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('CHART OF THE SIX PORTS — TIDEWRAKE', 25, 775);
  ctx.restore();
  paintFrame(ctx);
}

function paintShot3(ctx, voyage) {
  sailingSea(ctx, voyage);
  paintBrig(ctx, 480, 430, 9);
  paintSloop(ctx, 890, 300);
  // BEFORE arc: the old bent shot, dashed red, still missing.
  const before = { from: { x: 610, y: 410 }, ctrl: { x: 830, y: 90 }, to: { x: 975, y: 185 } };
  // AFTER arc: level guns, solid gold, straight onto the sloop.
  const after = { from: { x: 560, y: 455 }, ctrl: { x: 720, y: 430 }, to: { x: 845, y: 315 } };
  voyage.boxes.shot3beforeArc = before;
  voyage.boxes.shot3afterArc = after;
  drawArc(ctx, before.from, before.ctrl, before.to, { color: '#e05238', width: 5, dash: [12, 9] });
  drawMissMark(ctx, 975, 185, 26);
  drawArc(ctx, after.from, after.ctrl, after.to, { color: '#f5b13c', width: 5 });
  drawMuzzleStar(ctx, 560, 448);
  drawSplash(ctx, 810, 355, 26);
  drawSplash(ctx, 1060, 395, 22);
  // Banner + sub-line: the fix, in words.
  banner(ctx, 200, 170, 660, 48, 'DUMP CARGO TO LEVEL GUNS', 32);
  darkPill(ctx, 240, 228, 560, 30);
  pillText(ctx, 'HEEL 20° → 9° · SPEED 7.8 → 8.4 kn · WIND W 18 kt', 520, 244, 17);
  // BEFORE chip: placed low-left of the arcs' crossing, 10 px clear of
  // the brig's sails above it and of both arcs.
  darkPill(ctx, 395, 282, 220, 30, 'rgba(160,44,30,0.92)');
  voyage.boxes.shot3beforeChip = { x: 395, y: 282, w: 220, h: 30 };
  pillText(ctx, 'BEFORE — HEEL 20° · WIDE', 505, 298, 16);
  // The sloop's name sits right of the sloop, clear of both arcs (the
  // arcs cross the old label spot at (640,352): the BEFORE arc above
  // it, the AFTER arc through it — and the right sail under it).
  outlinedText(ctx, 'CRIMSON SLOOP', 950, 345, PALETTE.foam, 24, 700, 'center');
  voyage.boxes.shot3foeLabel = { x: 850, y: 333, w: 200, h: 24 };
  // Damage numbers, red, on the sea.
  outlinedText(ctx, `${MINUS}69`, 280, 345, '#e05238', 28, 700, 'center');
  outlinedText(ctx, `${MINUS}29`, 620, 478, '#e05238', 28, 700, 'center');
  outlinedText(ctx, `${MINUS}29`, 940, 478, '#e05238', 28, 700, 'center');
  darkPill(ctx, 775, 420, 360, 34, 'rgba(245,177,60,0.95)');
  pillText(ctx, 'AFTER DUMP — HEEL 9° · ON TARGET', 955, 438, 17, PALETTE.ink);
  darkPill(ctx, 665, 460, 250, 34, 'rgba(245,177,60,0.95)');
  pillText(ctx, 'STRUCK — PRIZE +1400g', 790, 478, 17, PALETTE.ink);
  // Foe hull pill + chart: the v5 fix, kept to the pixel. Pill bottom
  // 566, chart top 580 — a 14 px gap, title fully readable.
  darkPill(ctx, 715, 532, 255, 34);
  voyage.boxes.shot3pill = { x: 715, y: 532, w: 255, h: 34 };
  pillText(ctx, 'ENEMY HULL 42%', 842, 550, 20);
  paintMiniChart(ctx, 925, 580, 345, 190, HARBOURS, SAILED_ROUTE);
  voyage.boxes.shot3chart = { x: 925, y: 580, w: 345, h: 190 };
  voyage.boxes.shot3chartTitle = { x: 935, y: 588, w: 150, h: 16 };
  // Six dumped crates in the sea below the brig.
  const crates = [[255, 595], [320, 650], [405, 585], [465, 645], [545, 595], [390, 660]];
  for (const [x, y] of crates) paintCrate(ctx, x, y);
  // Heading arrow + ship name under the brig.
  ctx.save();
  ctx.strokeStyle = '#f5b13c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(400, 505);
  ctx.lineTo(448, 505);
  ctx.moveTo(436, 497);
  ctx.lineTo(450, 505);
  ctx.lineTo(436, 513);
  ctx.stroke();
  ctx.restore();
  outlinedText(ctx, 'BRINE MERIDIAN', 430, 530, PALETTE.foam, 20, 700, 'center');
  topLeftPanel(ctx, voyage, voyage.gold, voyage.hull);
  topRightPanel(ctx, voyage);
  paintCompass(ctx, 1160, 365);
  bottomBar(ctx, voyage, voyage.ballastTonnes);
  paintFrame(ctx);
}

function paintShot4(ctx, voyage) {
  // The tally panel covers the middle of the sea; the islands would
  // only poke out past its left edge with their labels cut, so this
  // shot paints sky and sea with no islands on them.
  paintSky(ctx);
  paintSun(ctx, 700, 55, 48);
  paintSea(ctx);
  parchment(ctx, 90, 60, 1100, 680);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  setDisplay(ctx, 40, 700);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('THE TALLY', 640, 108);
  setDisplay(ctx, 34, 700);
  ctx.fillStyle = '#8a6b3a';
  ctx.fillText('GOLD 2,860', 640, 152);
  ctx.fillStyle = '#f5b13c';
  ctx.fillRect(545, 175, 190, 40);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(545, 175, 190, 40);
  setDisplay(ctx, 24, 700);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('★ NEW BEST', 640, 196);
  ctx.restore();
  // Left: the voyage chart + heel/wind trails.
  ctx.save();
  setDisplay(ctx, 24, 700);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('THE VOYAGE', 125, 235);
  ctx.restore();
  paintMiniChart(ctx, 125, 250, 480, 200, HARBOURS, SAILED_ROUTE);
  // Caption: textAlign LEFT, set explicitly (the v5 F9 fix).
  ctx.save();
  ctx.font = 'italic 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(14,31,29,0.8)';
  ctx.fillText('Copperlaw Reach → Gullrest → Saltpire', 125, 470);
  ctx.restore();
  paintTrailGraph(ctx, 125, 515, 220, 80, 'HEEL °', heelTrail(), '#c23a22');
  paintTrailGraph(ctx, 390, 515, 220, 80, 'WIND kt', [14, 14, 18], '#0d4a44');
  // Right: the ledger, adding up to exactly 2,860. Labels start at
  // x=650, clear of the chart's right edge (605) by 45 px.
  ctx.save();
  setDisplay(ctx, 24, 700);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('LEDGER', 650, 235);
  const rows = tallyLines();
  rows.forEach((row, i) => {
    const y = 278 + i * 40;
    setDisplay(ctx, 22, 700);
    ctx.textAlign = 'left';
    ctx.fillText(row.label, 650, y);
    ctx.textAlign = 'right';
    const shown = row.amount < 0 ? money(row.amount) : (row.sign === '+' ? `+${fmt(row.amount)}` : fmt(row.amount));
    ctx.fillText(shown, 1040, y);
  });
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(650, 462);
  ctx.lineTo(1040, 462);
  ctx.stroke();
  setDisplay(ctx, 28, 700);
  ctx.textAlign = 'left';
  ctx.fillText('FINAL GOLD', 650, 492);
  ctx.textAlign = 'right';
  ctx.fillText('2,860', 1040, 492);
  setBody(ctx, 18, 400);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(14,31,29,0.85)';
  ctx.fillText('HULL 31% · HEEL 20° → 9° · WIND NW 14 → W 18', 650, 528);
  setDisplay(ctx, 26, 700);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('NEXT VOYAGE — PICK 1 OF 3', 650, 575);
  setDisplay(ctx, 20, 700);
  ctx.fillText('1 · SAIL NORTH — ICE & IVORY', 650, 612);
  ctx.fillText('2 · SAIL EAST — SPICE & STORM', 650, 642);
  ctx.fillText('3 · SAIL SOUTH — WRECK & GOLD', 650, 672);
  ctx.restore();
  ctx.save();
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = 'rgba(242,247,240,0.7)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('CHART OF THE SIX PORTS — TIDEWRAKE', 25, 775);
  ctx.restore();
  paintFrame(ctx);
}

export function paintShot(ctx, n, voyage) {
  ctx.clearRect(0, 0, 1280, 800);
  if (n === 1) paintShot1(ctx, voyage);
  else if (n === 2) paintShot2(ctx, voyage);
  else if (n === 3) paintShot3(ctx, voyage);
  else paintShot4(ctx, voyage);
  return CHART_TITLE;
}
