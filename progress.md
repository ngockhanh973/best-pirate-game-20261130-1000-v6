# TIDEWRAKE v6 — progress.md

Builder session: `~/agents/agent-24130ae6-784a-4713-b06a-5aac6cb8e32b/sessions/24130ae6-784a-4713-b06a-5aac6cb8e32b.jsonl`
v5 parent: commit `8c0c289`, repo `best-pirate-game-20261130-1000-v5-local`
(verdict vs v4: CHIA LEGS — leg01 v5 +2, leg02 v4 +2, 0,50 < 0,65, KHÔNG nộp).
No v2/v3/v4/v5 code file was opened — only their 4 screenshots each (v4, v5),
`4-shot-design.md`, `progress.md` of v5 and the v6 brief were read. All game
files were written fresh in this session, own organization and names
(13 files, new filenames: launch/voyage/harbours/hold/guns/raider/ocean/
hulls/placards/seachart/scenes/tiller — none matches v5's filenames).

## The v6 fix — the scrollbar (the brief's only required fix)
- **Measured first:** v5's right 15 px strip is IDENTICAL in all 4 shots —
  mean 193.2, only 272 distinct RGB colours: a grey browser-scrollbar
  track, not sea. v4's strip differs per shot (mean ~61–64, sea).
- **Root cause found live:** the v6 page's own `documentElement.scrollHeight`
  read 817 against a 800 viewport — 17 px over — from the `#status` <p>:
  absolutely positioned but with its default 1em top margin, so its box
  sat at y=816..817. Any page with real overflow paints a scrollbar.
- **Fix, three layers:** (1) `index.html`: html/body margin 0 + overflow
  hidden, canvas a fixed 1280×800 block with NO border of its own (the
  gold frame is painted INSIDE the canvas in ocean.js), box-sizing
  border-box everywhere, `#status` at top 0/left 0 with margin 0.
  (2) `launch.js`: canvas backing store exactly 1280×800, re-asserted on
  resize. (3) Captures: viewport 1280×800, clipped (not full-page),
  `--hide-scrollbars`.
- **Verified by machine:** `TW.noScrollbar()` on all 4 shots —
  docScroll 1280×800 = client 1280×800, hasVScrollbar false,
  hasHScrollbar false, canvas rect 1280×800 at (0,0). Right 15 px of the
  final shots: mean ~79–80 (dark sea), 2,672–2,819 distinct RGB colours,
  differing per shot — sea and chart, never a grey track.

## Kept from v5 (all verified again live, TW.*)
- Shot 3 pill vs chart title: `overlap: false`, gap **14 px** (pill bottom
  566 → chart top 580), titleInside true.
- Shot 2 subtitle contrast: **12.93:1** (≥4.5; v5 measured 10.78).
- Shot 1 arc: bend **94 px** (≥60, chord-midpoint), X clear of the sloop
  centre **102 px** (≥40). Shot-1 label clearance 8 px (no overlap).
- Shot 3 twin arcs: endpoint gap **184 px** (≥60), overlap **0%** (≤30);
  BEFORE chip nearest arc approach **54 px**, inside false; foe-label
  clearance **17 px**.
- F1–F10 all kept (compass clear, name clear of course line, shot-2 gold
  1,240 pre-buy, subtitle pill 400 px, SAIL ON ink, AMMO FOR 8 VOLLEYS,
  BEFORE chip clear, CRIMSON SLOOP clear, tally caption textAlign left,
  buyCacao once-per-voyage guard — probe pressed 1 twice: 2nd is a no-op).

## Defects found by viewing the renders (show-me style, fixed directly)
- V1 hull bar read EMPTY (shots 1+3): `(w-4)*pct/100` divided twice
  (call sites already pass a 0..1 fraction) → now `(w-4)*pct`; shot 1
  bar full green, shot 3 bar 31% red.
- V2 shot 4 chart overlapped the ledger: first letters cut (START→TART,
  PORT→ORT, PRIZE→RIZE…) → chart narrowed to 480 px, ledger moved to
  x=650 (45 px clear of the chart's right edge 605).
- V3 shot 4 islands poked out left of the tally panel with labels cut
  ("MAR…", "COPP…") → shot 4 paints sky+sea with no islands.
- V4 "WRECKBELL SOUND" hidden behind the ballast gauge (shots 1+3) →
  Wreckbell moved to y=660 (label 712, gauge top 735).
- V5 keys line "C DUMP" grazed by the gauge → 16 px at x=28.
- V6 shot-1 ARC pill sat on the brig's left sail → pill to (180,300);
  brig to (480,450); arc re-aimed from (610,430); label to (780,352).
- V7 shot-3 BEFORE chip touched the sail top (322=322) → chip to y=282.
- V8 shot-3 "CRIMSON SLOOP" printed over the right sail → label moved
  to (950,345), right of the sloop, clear of both arcs (17 px).
- V9 shot-3 "−29" covered by the STRUCK pill → moved to (620,478).
- V10 shot-2 Saltpire isle cut at the left edge → (75,125)→(110,125).
- V11 shot-1 arc grazed the label's left edge (TW said 0 px) → label to
  (780,352); TW now reads 8 px clear.
- V12 shot-3 2nd splash ring crossed the compass "W" → moved to
  (1060,395). (A chart-label right-align experiment crossed the chart
  frame instead — reverted; the centred label was already clean, verified
  on a 2× crop.)

## Canon numbers — unchanged, computed by one state machine
- GOLD 1,240→1,060→2,460→2,860; heel 14°→20°→9°; wind NW 14→W 18;
  speed 9.2→7.8→8.4; cacao 12→24→18; powder 8→6; crew 24;
  hull 100%→31%; foe hull 100%→42%; tally 1,240−180+1,400+640−240=2,860.
- Machine-verified live (`TW.canon` + `TW.state()` per shot): goldChain
  [1240,1060,2460,2860], heelTrail [14,20,9], speedTrail [9.2,7.8,8.4],
  tallyTotal 2860. Staged shots run the real machine (buy → battle →
  dump → 2 volleys → tally); shot 2 stages the decision BEFORE the buy
  (gold 1,240 — the F3 fix).

## Design identity (frontend-design §2b.1 — KEPT, brief canon)
- Identity: "Salt-chart dusk". Subject vernacular: an inked sea chart at
  sunset, not a generic game UI.
- Tokens (v6, new hexes inside the same dusk family — not v5's):
  deep #082a30 · mid #0d4a44 · light #2e8567 · sun #f5b13c ·
  ember #c23a22 · parch #f9efce · parchDark #e9d6a4 · ink #0e1f1d ·
  foam #f2f7f0 · rope #86683f.
- Type: Georgia serif display + system-ui body. One display family, one
  body family. Layout: 1280×800 fixed stage; parchment panels with a
  double ink rule; dusk gradient sky band; faint chart grid + contour
  lines on the sea. Boldness in ONE place: the cannon arc.
- Anti-default review: not a cream page + terracotta accent; accent is
  sunset gold on deep teal; caps only for ship/port names; port cards are
  the game's decision, not SaaS chrome.

## ui-ux-pro-max design system (§2b.2)
- Ran: `python3 ~/workspace/custom-skills/ui-ux-pro-max/scripts/search.py
  "pirate game nautical adventure" --design-system -p "TIDEWRAKE"`.
- Output pattern: Feature-Rich Showcase; style Retro-Futurism (neon glow,
  CRT scanlines); palette #2563EB/#3B82F6/#F97316 on #F8FAFC; type
  Inter/Inter.
- Judgement: style + palette REJECTED — neon/retro-futurism clashes with
  the salt-chart dusk identity (brief canon: identity KEPT) and the tool
  itself flags high contrast/strain. ADOPTED: bold impactful display type
  (already Georgia bold), warm CTA accent ≈ #F97316 → kept as sun
  #f5b13c, and the pre-delivery checklist (no emoji icons — all marks are
  drawn shapes; visible focus states; 375px + 1280px check via
  check_ui.mjs).

## Verification (this session)
- 4 screenshots 1280×800, 131–196 KiB each, 0 console errors, 0 exceptions
  (CDP capture, viewport 1280×800, clipped, `window.__shotReady` per shot).
- Right-edge PIL proof: v5 strip 272 distinct RGB (grey track) vs v6
  2,672–2,819 distinct RGB (sea/chart), mean ~79–80.
- 300px legibility (PIL): all 4 shots — headlines, key numbers, shot-1
  bend + X, shot-3 two arcs separable, shot-3 pill + chart title both
  readable, shot-4 ledger + tally readable.
- check_ui.mjs 375px + 1280px: 0 console errors, 0 overflow, 0 issues
  except "0 <h1>" (a canvas game by design; the canvas carries an
  aria-label and the page has a <title>); all 4 helm buttons focusable
  with visible focus.
- Live-play probe (CDP keys): D heel 14→16, SPACE in sail = no-op,
  ENTER port (gold 1,240), 1 buy cacao (gold 1,060, heel 22 from 16,
  ballast 60t), 1 again = no-op (guard), ENTER battle (hull 31),
  C dump (heel 9°, speed 8.4, wind W 18), SPACE volleys (foe 71 → 42,
  prize +1,400g, gold 2,460), ENTER tally (final gold 2,860).
- `main.ts` local run: dossier written (927,129 bytes), exit 0.
- `makefun init` anchor `2aefe40c48acc565350d1af334f1372a07097e01`
  round 34412360; root commit holds ONLY `.makefun/freshness.json`
  (LICENSE is the init's second commit).
- Standing auto-approve (user 28/11): exec security flags self-approved,
  build continued, noted here.

## TODO
- [x] All game files written fresh (own organization, never read v2/v3/v4/v5 code)
- [x] main.ts in 2 messages + later edit (fail-fast copy check)
- [x] Served + shot 4 shots with headless Chromium (CDP); viewed each image;
      300px legibility pass (PIL); right-edge PIL proof vs v5
- [x] check_ui.mjs 375px + 1280px; live-play probe (helm/fire/port/dump/buy-guard)
- [x] show-me: defects V1–V12 fixed directly and re-shot; 2× chart crop verified
- [x] Spec-compliance review vs brief + 4-shot-design.md (self, §2b.4)
- [x] pre-submit-check --session <own jsonl> --kit <kit dir> — PASS:
  authored 97.7% (≥30%), unwritten 2.3% (≤40%), main.ts 37 authored
  lines, 15 files from ≥2 messages; beacon root PASS; 4 screenshots PASS
- [x] Commit + push to https://github.com/ngockhanh973/best-pirate-game-20261130-1000-v6
  — commit `e1b541d`, pushed to main (repo created public, MIT).
