# NIGHT SHIFT 404 — LAST BARRICADE

**Prototype milestone: 2.5D wave-defense redesign for CrazyGames feedback.**

The previous top-down Blackwell laboratory mode remains available at `classic.html`. The main `index.html` now opens **Last Barricade**, a different and original wave-defense mode influenced by the general quality expectations of modern browser zombie survival games.

## Play

https://firozalikhan34.github.io/night-shift-404/

The live GitHub Pages site loads the current default game once deployment finishes. Hard-refresh if an older version appears.

## What's new — Last Barricade

- Pseudo-3D (2.5D) perspective road, original industrial scenery, procedural shadows, streetlights, sidewalk details and sandbag defense line.
- Five escalating waves (6, 9, 13, 17, and 22 enemies) with walkers, runners, brutes and a final Warden boss.
- A left/right movable security guard with accessible auto-aim and auto-fire; optionally point at an enemy to prioritize targets.
- Responsive mouse, keyboard and touch controls.
- Fast hit markers, glowing shots, tracer effects, animated enemies, credits per kill and clear defense health.
- Between-wave choice of firepower, firing rate or barricade repairs.
- Pause on window focus loss, victory/defeat screens and saved high score.
- Procedurally synthesized sound with a mute control; no external services, accounts, ads or paid runtime tools.
- Original gameplay and graphics implemented with Canvas 2D. This is a simulated depth view, **not an actual 3D engine**.

## Controls

| Action | Desktop | Mobile |
|---|---|---|
| Move | A / D or left/right arrows | Drag finger across the playfield |
| Aim | Move mouse cursor to prioritize a target | Auto-aim |
| Fire | Automatic while zombies are present; click or Space for an additional shot | Automatic; FIRE button for an additional shot |
| Pause | Esc or PAUSE | PAUSE |
| Sound | SOUND ON/OFF | SOUND ON/OFF |

## Main game files

- `index.html` — Last Barricade game UI and default entry point
- `siege.js` — 2.5D perspective gameplay, waves, combat, rendering and progression
- `audio.js` — original procedural sound synthesis
- `classic.html` — original laboratory exploration mode
- `game.js` and `assets/*.svg` — original laboratory game and sprites
- `tests/siege-smoke.js` — Last Barricade gameplay regression tests
- `tests/smoke.js` — original laboratory regression tests

## Build and tests

No compilation needed. Open `index.html` in a local browser or serve the directory from a static web server.

Run from the repository root:

```bash
node --check siege.js
node tests/siege-smoke.js
node tests/smoke.js
```

GitHub Actions runs both suites and creates a zipped standalone build with both game modes. Download the newest `night-shift-404-crazygames-basic` artifact from the repository's Actions page. The actual game ZIP is inside the Actions artifact download.

## CrazyGames status

The earlier classic laboratory game was **rejected** because its overall quality did not yet meet CrazyGames expectations. Last Barricade is a substantial direction change, **not an approved or published game**.

Before a new submission, test real desktop/mobile browsers, especially 907×510 and 800×450 viewports, verify combat feel and frame rate on low-end machines, balance actual player playthroughs, and review screenshots of the real in-game graphics. Package tests cannot guarantee approval. **Do not claim the game's cinematic cover represents real in-game 3D rendering.**

This is original wave-defense gameplay; no copyrighted code or art from the games used as visual references is included.
