// tiller.js — the helm: keyboard and buttons, one live game underneath
// the staged shots. The same state machine the shots paint is the one
// the player drives: helm with A/D, fire with Space, dump with C, buy
// with 1/2/3, move between phases with Enter.

import {
  enterPort, buyPickedCacao, enterBattle, dumpCargo, fireVolley,
  enterTally, statusLine,
} from './voyage.js';

export function wireTiller(voyage, repaint, announce) {
  function say() {
    if (announce) announce(statusLine(voyage));
  }

  function act(action) {
    if (action === 'helm-port' && voyage.phase === 'sail') {
      enterPort(voyage);
    } else if (action === 'helm-buy' && voyage.phase === 'port') {
      buyPickedCacao(voyage);
    } else if (action === 'helm-fire' && voyage.phase === 'battle') {
      fireVolley(voyage);
    } else if (action === 'helm-dump' && voyage.phase === 'battle') {
      dumpCargo(voyage);
    } else if (action === 'helm-sail-on' && voyage.phase === 'port') {
      enterBattle(voyage);
    } else if (action === 'helm-tally' && voyage.phase === 'battle' && voyage.kills > 0) {
      enterTally(voyage);
    }
    repaint();
    say();
    return voyage.phase;
  }

  function onKey(event) {
    const key = event.key.toLowerCase();
    if (key === 'a' || key === 'arrowleft') {
      voyage.heel = Math.max(4, voyage.heel - 2);
      repaint();
      say();
    } else if (key === 'd' || key === 'arrowright') {
      voyage.heel = Math.min(24, voyage.heel + 2);
      repaint();
      say();
    } else if (key === ' ') {
      event.preventDefault();
      act('helm-fire');
    } else if (key === 'c') {
      act('helm-dump');
    } else if (key === 'enter') {
      if (voyage.phase === 'sail') act('helm-port');
      else if (voyage.phase === 'port') act('helm-sail-on');
      else if (voyage.phase === 'battle') act('helm-tally');
    } else if (key === '1' && voyage.phase === 'port') {
      act('helm-buy');
    }
  }

  window.addEventListener('keydown', onKey);
  document.querySelectorAll('#helm button').forEach((button) => {
    button.addEventListener('click', () => act(button.dataset.act));
  });

  return { act, onKey };
}
