# THERMAL THIEF v3: no engine — steal lift from rival gliders over Vardane Vale, 12 sorties, 24 rivals, 18 refits, 20 feats

[![make.fun competition](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/c/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/kimikuman12/thermal-thief-v3/rank.svg)](https://make.fun/c/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/kimikuman12/thermal-thief-v3/reward.svg)](https://make.fun/c/best-flight-game-20261219-1200)

Altitude is currency you cannot mint. Your glider has no engine, so every metre
of height comes from one of two places: a named thermal over the bright
patchwork of Vardane Vale, or the wake of a rival glider. Tailgate a rival,
sit in the upwash behind their wing, and their climb becomes yours — rivals
are moving fuel stations, and stealing their lift is the whole game.

- **12 sorties** threading rings in order, from the Lowmarket Circuit to the Champion's Vale
- **24 named rivals** with distinct wing colours and skill — Mara Voss, Carmen Vega, Akiko Tanaka…
- **36 named thermals** — Bakery Chimney, Old Quarry Kettle, Anvil Cloud Root…
- **18 refits** with numeric effects (wake scoop vanes, bank servo trim, carbon spar…)
- **20 feats**, landing grades S–D, and a stolen-altitude counter that names your victim
- Real energy flight model: sink polar, bank penalty, altitude/speed trade, wake-steal zone
- Progress (unlocked sorties, refits, feats, grades) saved in localStorage

Your glider is the hot-magenta Kestrel — no rival flies magenta, so you can
always find yourself in the frame.

## Controls

- ←/→ or A/D — bank · ↑/↓ or W/S — pitch (trade altitude for speed)
- SPACE — brake · ENTER — launch / next sortie
- 1 — sortie map · 2 — hangar (click a refit to buy) · 3 — feats

## Play / build

Open `game/index.html` in a desktop browser (offline, no dependencies), or
serve the folder statically. `node main.ts` copies `game/` and `screenshots/`
to `MAKEFUN_OUTPUT_DIR` (else `/output`) and writes `dossier.json` there.

MIT licensed — see LICENSE.
