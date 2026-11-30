// launch.js — entry: a fixed 1280x800 stage, staged shots, live play.
//
// Staging: ?shot=1..4 paints that shot from the real voyage machine —
// the battle shot is reached by actually sailing the canon run through
// it (buy, fight, dump, two volleys), so the numbers on screen are the
// numbers the game computes. Without ?shot the game plays live, and
// the helm (tiller.js) drives the same machine.
//
// The v6 scrollbar fix lives in three places at once:
//   1. index.html: html/body margin 0, overflow hidden, canvas a fixed
//      1280x800 block with no border (the frame is painted in-canvas).
//   2. Here: the canvas backing store is exactly 1280x800, and the
//      stage is re-asserted on resize.
//   3. The screenshot run: viewport 1280x800, a clipped (not full-page)
//      capture, browser scrollbars hidden — TW.noScrollbar() below
//      proves the page itself has no scrollable overflow either way.

import { createVoyage, buyPickedCacao, enterBattle, dumpCargo, fireVolley, enterTally, goldChain, heelTrail, speedTrail, tallyTotal } from './voyage.js';
import { createRaider } from './raider.js';
import { paintShot } from './scenes.js';
import { wireTiller } from './tiller.js';
import { arcBend, arcClearance, arcPairGap, quadPoint } from './guns.js';

const STAGE_W = 1280;
const STAGE_H = 800;

function stageVoyage(shot) {
  const voyage = createVoyage();
  createRaider();
  if (shot === 1) return voyage;
  // Shot 2 is the decision BEFORE the buy: the voyage is still at its
  // sailing state (gold 1,240); the card shows what buying would cost.
  if (shot === 2) return voyage;
  buyPickedCacao(voyage);
  enterBattle(voyage);
  dumpCargo(voyage);
  fireVolley(voyage);
  fireVolley(voyage);
  if (shot === 3) return voyage;
  enterTally(voyage);
  return voyage;
}

function luminance(r, g, b) {
  const f = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrastRatio(rgbA, rgbB) {
  const l1 = luminance(rgbA[0], rgbA[1], rgbA[2]);
  const l2 = luminance(rgbB[0], rgbB[1], rgbB[2]);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

function arcSamples(arc, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push(quadPoint(arc.from, arc.ctrl, arc.to, i / n));
  return pts;
}

function rectHit(px, py, rect, pad) {
  return px >= rect.x - pad && px <= rect.x + rect.w + pad &&
    py >= rect.y - pad && py <= rect.y + rect.h + pad;
}

// Closest approach of sampled points to a rect (0 when a point lands
// inside it): the overlap check every label and chip relies on.
function nearestToRect(points, rect) {
  let nearest = Infinity;
  for (const p of points) {
    const dx = Math.max(rect.x - p.x, 0, p.x - (rect.x + rect.w));
    const dy = Math.max(rect.y - p.y, 0, p.y - (rect.y + rect.h));
    nearest = Math.min(nearest, Math.hypot(dx, dy));
  }
  return nearest;
}

function boot() {
  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const shot = Math.min(4, Math.max(1, Number(params.get('shot')) || 0)) || 1;
  const staged = params.has('shot');
  const voyage = staged ? stageVoyage(shot) : createVoyage();
  const status = document.getElementById('status');

  function paint() {
    const n = staged ? shot : { sail: 1, port: 2, battle: 3, tally: 4 }[voyage.phase];
    paintShot(ctx, n, voyage);
  }

  paint();
  wireTiller(voyage, paint, (text) => { status.textContent = text; });

  // The stage never changes size; say so out loud if it ever does.
  window.addEventListener('resize', () => {
    canvas.width = STAGE_W;
    canvas.height = STAGE_H;
    paint();
  });

  window.TW = {
    shot,
    staged,
    canon: {
      goldChain: goldChain(),
      heelTrail: heelTrail(),
      speedTrail: speedTrail(),
      tallyTotal: tallyTotal(),
    },
    state: () => ({
      gold: voyage.gold, cacao: voyage.cacao, powder: voyage.powder,
      crew: voyage.crew, hull: voyage.hull, heel: voyage.heel,
      speed: voyage.speed, wind: `${voyage.windDir} ${voyage.windKt}`,
      ballastTonnes: voyage.ballastTonnes, foeHull: 100 - voyage.volleysLanded * 29,
      kills: voyage.kills, phase: voyage.phase,
    }),
    measureShot3Overlap() {
      const pill = voyage.boxes.shot3pill;
      const chart = voyage.boxes.shot3chart;
      const title = voyage.boxes.shot3chartTitle;
      if (!pill || !chart) return { measured: false };
      const gap = chart.y - (pill.y + pill.h);
      const overlap = pill.x < chart.x + chart.w && pill.x + pill.w > chart.x &&
        pill.y < chart.y + chart.h && pill.y + pill.h > chart.y;
      const titleInside = title.x >= chart.x && title.y >= chart.y &&
        title.x + title.w <= chart.x + chart.w && title.y + title.h <= chart.y + chart.h;
      return { measured: true, overlap, gap, titleInside, pillBottom: pill.y + pill.h, chartTop: chart.y };
    },
    subtitleContrast() {
      // Only meaningful on the port shot, where the pill exists.
      if (!voyage.boxes.shot2subtitle) return { measured: false };
      // Sample the pill's own background (left margin, no text there)
      // and contrast it against the subtitle's foam text, WCAG-style.
      const data = ctx.getImageData(446, 106, 24, 18).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < data.length; i += 4) { r += data[i]; g += data[i + 1]; b += data[i + 2]; n++; }
      const bg = [r / n, g / n, b / n];
      const ratio = contrastRatio(bg, [242, 247, 240]);
      return { ratio: Math.round(ratio * 100) / 100, passes: ratio >= 4.5, bg: bg.map((v) => Math.round(v)), measured: true };
    },
    shot1Arc() {
      const arc = voyage.boxes.shot1arc;
      if (!arc) return { measured: false };
      return {
        measured: true,
        bend: Math.round(arcBend(arc.from, arc.ctrl, arc.to)),
        clearance: Math.round(arcClearance(arc.from, arc.ctrl, arc.to, { x: 890, y: 280 })),
      };
    },
    shot3Arcs() {
      const before = voyage.boxes.shot3beforeArc;
      const after = voyage.boxes.shot3afterArc;
      if (!before || !after) return { measured: false };
      const gap = Math.round(arcPairGap(before.to, after.to));
      const aPts = arcSamples(after, 40);
      const bPts = arcSamples(before, 40);
      let close = 0;
      for (const p of aPts) {
        if (bPts.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 14)) close++;
      }
      return { measured: true, endpointGap: gap, overlapPct: Math.round((close / aPts.length) * 100) };
    },
    arcChipClearance() {
      // Closest approach of either shot-3 arc to the BEFORE chip rect;
      // negative means an arc point lands inside the chip (expanded 4px).
      const chip = voyage.boxes.shot3beforeChip;
      if (!chip) return { measured: false };
      let nearest = Infinity;
      let inside = false;
      for (const arc of [voyage.boxes.shot3beforeArc, voyage.boxes.shot3afterArc]) {
        if (!arc) continue;
        for (const p of arcSamples(arc, 60)) {
          if (rectHit(p.x, p.y, chip, 4)) inside = true;
          const dx = Math.max(chip.x - p.x, 0, p.x - (chip.x + chip.w));
          const dy = Math.max(chip.y - p.y, 0, p.y - (chip.y + chip.h));
          nearest = Math.min(nearest, Math.hypot(dx, dy));
        }
      }
      return { measured: true, inside, nearestPx: inside ? 0 : Math.round(nearest) };
    },
    shot1LabelGap() {
      // The shot-1 arc past the CRIMSON SLOOP label (rect x 680-880,
      // y 340-364): closest approach of the arc to that rect.
      const arc = voyage.boxes.shot1arc;
      if (!arc) return { measured: false };
      return { measured: true, nearestPx: Math.round(nearestToRect(arcSamples(arc, 60), { x: 680, y: 340, w: 200, h: 24 })) };
    },
    afterArcLabelGap() {
      // Both shot-3 arcs past the foe label (rect x 850-1050, y 333-357,
      // the name right of the sloop): closest approach of either arc.
      const label = voyage.boxes.shot3foeLabel;
      if (!label) return { measured: false };
      let nearest = Infinity;
      for (const arc of [voyage.boxes.shot3beforeArc, voyage.boxes.shot3afterArc]) {
        if (!arc) continue;
        nearest = Math.min(nearest, nearestToRect(arcSamples(arc, 60), label));
      }
      return { measured: true, nearestPx: Math.round(nearest) };
    },
    noScrollbar() {
      const doc = document.documentElement;
      const rect = canvas.getBoundingClientRect();
      return {
        docScrollW: doc.scrollWidth, docClientW: doc.clientWidth,
        docScrollH: doc.scrollHeight, docClientH: doc.clientHeight,
        innerW: window.innerWidth, innerH: window.innerHeight,
        canvasW: Math.round(rect.width), canvasH: Math.round(rect.height),
        canvasRight: Math.round(rect.right), canvasTop: Math.round(rect.top),
        hasVScrollbar: doc.scrollHeight > doc.clientHeight,
        hasHScrollbar: doc.scrollWidth > doc.clientWidth,
      };
    },
  };

  window.__shotReady = true;
}

boot();
