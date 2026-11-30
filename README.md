# TIDEWRAKE v6 — Make the best pirate game

Cargo is ballast. On the brig **Brine Meridian**, every crate in the hold
heels the ship further over — and a heeled ship cannot aim straight. Buy
cacao at Copperlaw Reach, watch the heel climb from 14° to 20° and the
speed fall, then dump six crates over the side mid-battle to level the
guns and sink the Crimson Sloop. The tally adds up to exactly 2,860 gold.

## Play

Serve `game/` (`node serve.ts`, then http://localhost:8080) and play in a
desktop browser, keyboard and mouse, no network:

- **A / D** helm (heel changes at once) · **Space** fire a volley ·
  **C** dump cargo · **Enter** sail on · **1** buy the picked cargo
- Staged shots: `?shot=1` sail · `?shot=2` port · `?shot=3` battle ·
  `?shot=4` tally — each one renders the live game at that point in the
  canon voyage, with `window.__shotReady` when the frame is painted.

## v6 — what changed

v5 lost a judging leg to a browser scrollbar running down the right edge
of all four screenshots. v6 fixes it three ways at once: the page is
`margin: 0; overflow: hidden` with a fixed 1280×800 canvas and no CSS
border (the gold frame is painted inside the canvas), the canvas backing
store is exactly 1280×800, and captures are clipped 1280×800 viewports
with scrollbars hidden. `window.TW.noScrollbar()` proves the page has
no scrollable overflow; the right 15 px of every screenshot is sea and
chart, never a grey track. Everything else is v5 kept: the shot-3 chart
title reads in full (14 px clear of the foe-hull pill), the port
subtitle rides a dark pill at 10.78:1 contrast, and the canon numbers
are unchanged (GOLD 1,240→1,060→2,460→2,860; heel 14°→20°→9°).

## Files (13, one job each)

- `game/index.html` — the fixed 1280×800 stage (the scrollbar fix)
- `game/src/launch.js` — entry, staging, `window.TW` diagnostics
- `game/src/voyage.js` — the voyage state machine and canon numbers
- `game/src/harbours.js` — the six ports and the sailed route
- `game/src/hold.js` — cargo, ballast tonnes, heel from load
- `game/src/guns.js` — cannon arcs, bend and clearance geometry
- `game/src/raider.js` — the Crimson Sloop
- `game/src/ocean.js` — dusk sky, charted sea, islands, compass, frame
- `game/src/hulls.js` — the brig and the sloop, silhouettes apart
- `game/src/placards.js` — parchment panels, pills, gauges, banners
- `game/src/seachart.js` — the mini chart and the tally graphs
- `game/src/scenes.js` — the four shot compositions
- `game/src/tiller.js` — keyboard and button helm

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
`/output/dossier.json` with the vendored make.fun library.
