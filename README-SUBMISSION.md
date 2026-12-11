# BORESIA 2027 — The Fragile Republic (Quick Run)

**Political roguelike deckbuilder. One republic. A thousand interests.**

You are President General Vardono of the fictional Republic of Boresia, January 2027.
The republic is fragile: debt, corruption, separatism, and foreign pressure all pull at
it at once. Build a deck of policy cards, spend 5 Political Capital (AP) per quarter,
draw 5 cards, and resolve one crisis after another on a branching room map — until the
final boss, The Dissolution of Boresia.

## How a run works

- **Room map (5 floors):** crisis, event, rest, elite, and boss nodes, Slay-the-Spire
  style. After each node you choose the next room. The run ends at the boss.
- **Deckbuilder:** 38 policy cards from the Master Game Design Document (starter deck
  of 10: Foreign Investment, Foreign Loan, Fuel Subsidies, Tax Reform, Food Import,
  Rural Development, Cabinet Reshuffle, Political Coalition, Independent Diplomacy,
  National Dialogue). Win a crisis, choose 1 of 3 new policies. Rest rooms let you
  recover, draw emergency funds, or purge a starter card.
- **Combat:** crises are the enemies, with HP ("Pressure") and a visible **next intent**
  (e.g. MEDIA BLACKOUT — Trust -7, Corruption +5). Cards deal Pressure damage, shift
  the 8 national stats (Economy, Public Trust, National Unity, Sovereignty, Welfare,
  Corruption, Debt, Institutions), and cost or gain budget from the 240B BOR treasury.
  Some cards are stronger against matching crisis affinities.
- **Lose** if Economy, Public Trust, or National Unity hits 0, or Debt hits 100.
  **Win** by defeating the boss, The Dissolution of Boresia.

## Presentation

- Black-and-white 1-bit dither art, World of Horror style. Every card, crisis, and
  portrait is illustrated in the same monochrome style; President Vardono's portrait
  is one consistent military-cap design used everywhere.
- Bilingual interface: Bahasa Indonesia / English (toggle in the top bar).
- Chiptune audio (Game Boy-style, 3 tracks + SFX) with a mute toggle. Sound starts
  off; enable it from the top bar.
- Runs save in localStorage; a run can be continued after closing the browser.
- All characters, nations, and events are fictional. Rowivi, Rowivi Junior, General
  Vardono, and Dr. Tabe Bougendis belong to the world of Boresia and are not copies
  of real public figures.

## Controls

- Mouse: click a card to play it, click a room button to enter it.
- Keyboard: 1–5 play a hand card, E ends the turn.
- Desktop browser, offline, no network requests. Open `game/index.html`.

## Contents of this submission

- `main.ts` — hand-in program (Node 22), copies `game/` + `screenshots/` and writes
  `dossier.json` via the vendored make.fun library.
- `vendor/makefun-game.ts` — copied unchanged from the make.fun kit.
- `game/` — the playable game as static files (82 files, ~1.7 MB).
- `screenshots/` — 4 real 1280×720 renders of this build: title, combat (deck, hand,
  AP counter, enemy with intent, room map), room-map path choice, and reward.
- `README-SUBMISSION.md` — this file. `SUBMISSION-CHECKLIST.md` — owner steps.
  `TRANSCRIPTS.md` — AI coding-agent transcript notes. `POLISH-REPORT.md` — what was
  fixed and tested in the final polish pass.
