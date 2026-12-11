# Submission checklist — BORESIA 2027 QuickRun (make.fun roguelike deckbuilder)

Bounty: **Make the best roguelike deckbuilder game** — $101.98 pot (grows with entry
fees), 50 places paid, 1st $20.87 at last check.
Entry fee: **$0.25 USDC, paid once per account** (15% goes to the make.fun fund,
the rest joins the pot).
Opens: **Friday 11 Dec 2026, 23:00 WIB** (16:00 UTC).
Closes: **Saturday 12 Dec 2026, 23:00 WIB** (16:00 UTC).
Last submission before the deadline is the final entry (max 10/day, 20 total).

## What is already done (in this folder)

- [x] Game built, polished, and playtested (full run won by autoplay bot, 0 console errors).
- [x] 38 policy cards, 5 AP, draw 5, deck/hand/AP counter, enemies with intents, room map ending at the boss.
- [x] 4 real 1280×720 screenshots in `screenshots/` (each under 256 KB).
- [x] `main.ts` + `vendor/makefun-game.ts` + `game/` + `screenshots/`; `main.ts` runs clean and writes `dossier.json`.
- [x] README, transcripts note, and this checklist.

## What Wildan must do (Pip cannot do these)

1. **After 23:00 WIB, 11 Dec 2026** — create a **public GitHub repository** on your own
   account (@wildanhabibie) on the GitHub website. Pip cannot create repos via the API
   (403). Name it e.g. `boresia-2027`.
2. Push **the entire contents of this folder** (`submission-quickrun/`) to the repo root,
   so `main.ts` is at the repo root, with `game/`, `screenshots/`, and `vendor/` beside it.
   Add an OSI-approved license (e.g. MIT) — the bounty requires one.
3. Pay the **$0.25 fee from your 0.34 USDC balance** (leaves 0.09 USDC) when submitting.
4. Submit via the make.fun CLI **before 12 Dec 2026, 23:00 WIB**. Submit early if
   possible — the last submission before the deadline counts as final, so an early
   submission secures the entry and a later one can replace it if there are fixes.
5. Do **not** pay or submit for the pinball bounty — Wildan already decided to skip it.

## Verify before submitting

- Open `game/index.html` in desktop Chrome: title → NEW RUN → map, crisis, hand,
  AP 5/5, budget 240B, intent panel, End Turn, reward, next-room choice, boss.
- Screenshots in `screenshots/` are the real renders of this exact build.
