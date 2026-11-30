// raider.js — the Crimson Sloop: the enemy, drawn to be told apart at a
// glance. One mast, one black-and-red lateen sail, a low black hull —
// against the brig's two masts and amber square sails there is no
// mistaking which ship is which, even at 300 px.

export function createRaider() {
  return {
    name: 'CRIMSON SLOOP',
    x: 890,
    y: 300,
    hull: 100,
    sailBlack: '#1a1214',
    sailRed: '#a02c1e',
    hullBlack: '#241a16',
  };
}

export function raiderCentre(raider) {
  return { x: raider.x, y: raider.y - 20 };
}

export function raiderTakesHits(raider, volleys) {
  raider.hull = Math.max(0, raider.hull - volleys * 29);
  return raider.hull;
}
