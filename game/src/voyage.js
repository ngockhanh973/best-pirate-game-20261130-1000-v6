// voyage.js — the voyage itself: one state machine, one set of true numbers.
//
// Every number a shot paints comes from here, so the four shots can never
// disagree with each other. The canon run:
//   sail  GOLD 1,240 · CACAO 12 · POWDER 8 · CREW 24 · HULL 100% · HEEL 14 deg
//         SPEED 9.2 kn · WIND NW 14 kt · BALLAST 44 t
//   port  buy CACAO +12 crates for 180 g -> GOLD 1,060 · CACAO 24 · HEEL 20 deg
//         SPEED 7.8 kn · BALLAST 60 t
//   fight foe opens fire first, -69 -> HULL 31% · dump 6 crates -> CACAO 18
//         HEEL 9 deg · SPEED 8.4 kn · WIND swings W 18 kt · two volleys land,
//         -29 each -> foe HULL 42% · PRIZE +1,400 g -> GOLD 2,460
//   tally START 1,240 - PORT 180 + PRIZE 1,400 + CARGO SOLD 640 - WAGES 240
//         = FINAL GOLD 2,860.  (1,240-180=1,060; +1,400=2,460; +640=3,100; -240=2,860)

export const PHASES = ['sail', 'port', 'battle', 'tally'];

export function goldChain() {
  return [1240, 1060, 2460, 2860];
}

export function heelTrail() {
  return [14, 20, 9];
}

export function speedTrail() {
  return [9.2, 7.8, 8.4];
}

export function windTrail() {
  return ['NW 14', 'NW 14', 'W 18'];
}

export function tallyLines() {
  return [
    { label: 'START GOLD', amount: 1240, sign: '' },
    { label: 'PORT: CACAO', amount: -180, sign: '' },
    { label: 'PRIZE', amount: 1400, sign: '+' },
    { label: 'CARGO SOLD 18 crates', amount: 640, sign: '+' },
    { label: 'CREW WAGES 24 hands', amount: -240, sign: '' },
  ];
}

export function tallyTotal() {
  return tallyLines().reduce((sum, line) => sum + line.amount, 0);
}

export function createVoyage() {
  const voyage = {
    phase: 'sail',
    gold: 1240,
    cacao: 12,
    powder: 8,
    crew: 24,
    hull: 100,
    heel: 14,
    speed: 9.2,
    windDir: 'NW',
    windKt: 14,
    ballastTonnes: 44,
    trimWaterTonnes: 0,
    foeHull: 100,
    kills: 0,
    portsVisited: 1,
    reloadSeconds: 3.6,
    boughtCacao: false,
    dumped: false,
    volleysLanded: 0,
    // Layout boxes recorded while a shot is painted; launch.js measures
    // overlaps and gaps from these instead of guessing from pixels.
    boxes: {},
  };
  return voyage;
}

// Sail into Copperlaw Reach. Nothing is bought yet: the port shot still
// shows the sailing gold (1,240); the card shows what buying would cost.
export function enterPort(voyage) {
  voyage.phase = 'port';
  return voyage;
}

// Buy the picked cacao, once per voyage. Guarded: a second press is a
// no-op (the v5 live-play probe caught a double-buy: gold 880, heel 29).
export function buyPickedCacao(voyage) {
  if (voyage.boughtCacao) return false;
  if (voyage.gold < 180) return false;
  voyage.boughtCacao = true;
  voyage.gold -= 180;
  voyage.cacao += 12;
  voyage.ballastTonnes += 16;
  voyage.heel = Math.min(voyage.heel + 6, 24);
  voyage.speed = 7.8;
  return true;
}

// Leave port for the fight. The foe opens fire first: -69 hull.
export function enterBattle(voyage) {
  voyage.phase = 'battle';
  voyage.hull = 31;
  voyage.portsVisited = 2;
  voyage.reloadSeconds = 4.1;
  return voyage;
}

// Dump 6 crates over the side. The heel falls because the weight moves:
// 8 t of water ballast is flooded low in the hold to trim the ship, so
// the gauge still reads 60 t while the guns level out.
export function dumpCargo(voyage) {
  if (voyage.dumped) return false;
  voyage.dumped = true;
  voyage.cacao -= 6;
  voyage.trimWaterTonnes = 8;
  voyage.heel = 9;
  voyage.speed = 8.4;
  voyage.windDir = 'W';
  voyage.windKt = 18;
  return true;
}

// One broadside. Each landed volley is -29 on the foe and spends a keg.
export function fireVolley(voyage) {
  if (voyage.phase !== 'battle') return false;
  if (voyage.powder <= 0) return false;
  if (voyage.heel > 12) return 'miss';
  voyage.powder -= 1;
  voyage.foeHull = Math.max(0, voyage.foeHull - 29);
  voyage.volleysLanded += 1;
  if (voyage.foeHull <= 42 && voyage.kills === 0) {
    voyage.kills = 1;
    voyage.gold += 1400;
  }
  return 'hit';
}

// The run is over: the tally adds up to exactly 2,860 gold.
export function enterTally(voyage) {
  voyage.phase = 'tally';
  voyage.gold = tallyTotal();
  return voyage;
}

export function statusLine(voyage) {
  return `Gold ${voyage.gold} — hull ${voyage.hull}% — heel ${voyage.heel} degrees — ` +
    `wind ${voyage.windDir} ${voyage.windKt} knots — phase ${voyage.phase}`;
}
