# ALPENGLOW — six riders, three mountains, one golden hour: a 2D downhill duel where tricks buy boost and shoulders settle scores (12.3 km of track, 18 checkpoints, 5 tricks, 8 priced setup bargains)

[![Competition](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/mumun110795/alpenglow-20261202/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/mumun110795/alpenglow-20261202/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

**Play it:** open `game/index.html` in any browser — no build step, no network, no assets. Or run `node serve.ts` and visit http://localhost:8080.

Downhill Domination's soul, rebuilt as a painted 2D racer. You and five named rivals — Mara 'The Anvil' Voss, Jules 'Feather' Okonkwo, Petra 'Glacier' Lindqvist, Tomas 'Tailwind' Reyes, Koba 'Roost' Tanaka — race three mountains end to end at golden hour: Sonnenkopf (3.2 km, 640 m drop, 5 checkpoints), Kaskade (4.1 km, 890 m, 6 checkpoints, a waterfall Step-Down), Embergrat (5.0 km, 1,150 m, 7 checkpoints, a 19 m Sky Bridge gap). 12.3 km and 2,680 m of descent in total.

- **Tricks buy boost.** Five air tricks (Superman 500, Nac-Nac 450, Tabletop 400, No-Hander 350, Whip 300) bank at ×2 for a clean landing, ×1 sketchy, ×0 for a crash — and the banked score pours straight into your boost tank.
- **Combat is two-way.** Shoulder-check a rival when alongside (E, with a cooldown) — and watch the labels: Voss is coming for your line, and she will shove back.
- **Drafting is a resource.** Sit on a wheel and your boost climbs; Tailwind does the same to you.
- **Every gift is priced.** Between mountains, the Workshop offers one of two setup changes from a deck of 8 — Heavy Tires trade top speed 74 → 69 km/h for rock-garden grip 100% → 122%; Tall Gearing trades acceleration for 80 km/h. Both numbers are computed live from your bike's actual stats, and both are yours.
- **The mountain talks.** Checkpoint splits are computed from real crossing times ("CHECKPOINT 3 — +0.8 S ON GLACIER"), rival plates carry intent, gap and the counter ("0.4 S BACK · SHE WILL SHOVE — HOLD THE OUTSIDE"), and three lives per mountain are all that stand between you and the atlas screen.

**Controls:** ↓ crouch / pump · ↑ tuck · ← → tilt in the air · SPACE trick · SHIFT boost · E shoulder-check · ENTER start · 1 / 2 workshop pick · R ride again.

## Layout

- `main.ts` — the hand-in: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` through the vendored kit helper.
- `serve.ts` — a tiny static server for local play.
- `game/` — the game itself: `index.html` plus small single-job modules under `game/src/` (physics, terrain, tricks, combat, race, setup, particles, layered renderers for sky / forest / terrain / riders, HUD, labels, screens, staged screenshot states).
- `screenshots/` — four real renders of live game states: the cover gap trick, the Kaskade Step-Down, the Workshop, and the championship atlas.
- `vendor/makefun-game.ts` — the kit's dossier helper, vendored unchanged.

Deterministic: fixed-step simulation, seeded terrain and race randomness — the hand-in produces a byte-identical dossier on every run.

---
Submitted to the [make.fun arcade bounty](https://make.fun/bounty/best-arcade-game-20261201-2000) · referral code: vdsf53gd
