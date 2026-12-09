# Night Shift 404 — Outbreak Survival

**Status: new vertical-slice prototype; not a CrazyGames submission.**

The default game is now **Outbreak Survival**, an original top-down zombie survival and exploration mission built with Canvas and JavaScript. Unlike the previous automatic wave shooter, this mission requires movement, deliberate shooting, keycard discovery, unlocking an access door, restoring emergency power, and extraction. It is a first playable level, not a finished 3D commercial title.

## Play

- New prototype: https://firozalikhan34.github.io/night-shift-404/
- Preserved wave shooter: https://firozalikhan34.github.io/night-shift-404/barricade.html
- Preserved laboratory mode: https://firozalikhan34.github.io/night-shift-404/classic.html

## Mission 1: Security Breach

1. Use WASD/arrows or the on-screen mobile joystick to move.
2. Aim with the mouse and click (or Space) to shoot zombies. Mobile FIRE has optional aim assistance.
3. Eliminate the three entrance zombies. A green security keycard becomes collectible.
4. Collect the keycard, walk to the locked central security door, then press E/USE.
5. Survive the quarantine wing encounter with three differently behaving zombies.
6. Activate the emergency generator after clearing the quarantine wing.
7. Reach the powered blue evacuation marker to complete the mission.

The game has ammo, reloads, health pickups, damage reactions, a dash, temporary invulnerability after hits, bullets that stop at walls, and basic obstacle-aware zombie navigation. There is no forced multi-wave wait.

## Controls

| Action | Desktop | Touch |
|---|---|---|
| Move | WASD or arrow keys | On-screen joystick |
| Aim | Mouse | Auto-target nearest infected when FIRE is used |
| Shoot | Left click or Space | FIRE button |
| Reload | R | RELOAD |
| Interact | E | USE |
| Dash | Shift | DASH |
| Pause | Esc or PAUSE | PAUSE |

## Source

- `index.html`, `outbreak.js`: current vertical slice
- `audio.js`: procedural sound engine
- `assets/*.svg`: original guard/infected sprites
- `barricade.html`, `siege.js`: preserved Last Barricade mode
- `classic.html`, `game.js`: preserved laboratory mode
- `tests/outbreak-smoke.js`: core mission and input regression tests
- `tests/siege-smoke.js`, `tests/smoke.js`: regression tests for preserved games

## Build

Open the game through GitHub Pages or a local static web server. GitHub Actions runs three tests and packages all three modes with their assets in a standalone ZIP. Do not upload this prototype as a new CrazyGames submission without human playtesting and further polish.

## QA and next milestone

The original version was rejected by CrazyGames for overall quality. This new vertical slice addresses the repetitive shooting loop with exploration and interaction. **It remains Canvas-rendered pseudo-3D/top-down, not Three.js or real 3D rendering.** The game still needs polished animation, distinctive enemy behavior, deeper combat balance, responsive phone testing, real-player playtests, and artwork matching the actual game before resubmission. Passing automated checks does not prove that gameplay is fun or that CrazyGames will accept the game.
