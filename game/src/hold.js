// hold.js — the hold: cargo, crew, powder, and the heel they cause.
//
// The thesis of the game is here: cargo is ballast. Every crate in the
// hold pushes the ship further over, and a ship heeled over cannot aim
// straight. The numbers are the canon run's: 12 crates sail at 14 deg,
// 24 crates at 20 deg, and dumping 6 crates back to 18 levels the guns
// to 9 deg.

export function createHold(voyage) {
  return {
    voyage,
    // Tonnes per crate, from the canon gauges: 12 crates read 44 t and
    // 24 crates read 60 t, so each crate is 16/12 t on a 28 t bare hull.
    bareTonnes: 28,
    tonnesPerCrate: 16 / 12,
  };
}

export function holdTonnes(hold) {
  const v = hold.voyage;
  return Math.round(hold.bareTonnes + v.cacao * hold.tonnesPerCrate + v.trimWaterTonnes);
}

// Heel from load alone: 14 deg at 12 crates, +6 deg per 12 crates.
// The dump breaks the rule on purpose — the water trim (hold.js note in
// voyage.js) is what levels the ship, and the state machine owns that.
export function heelFromLoad(cacao) {
  return 14 + Math.round(((cacao - 12) / 12) * 6);
}

// What one more volley costs the hold: a keg of powder, and the reload
// the crew can manage at the current heel.
export function reloadFor(heel, crew) {
  const base = 3.6;
  const crewCut = Math.max(0, (crew - 24) / 6);
  const heelPenalty = Math.max(0, heel - 14) * 0.15;
  return Math.max(1.4, base - crewCut + heelPenalty);
}

export function holdSummary(voyage) {
  return `CACAO ${voyage.cacao} crates · POWDER ${voyage.powder} kegs · CREW ${voyage.crew} hands`;
}
