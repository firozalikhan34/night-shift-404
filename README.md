# Night Shift 404 — Containment Breach

**Version 2.0 development — first visual and progression milestone (not a release candidate)**

A free, original HTML5 / Canvas top-down horror game. Blackwell Research has suffered a containment breach. Collect three green power cells, survive roaming infected, defeat the Warden boss, and escape through the blue lift before the four-minute life-support timer runs out.

## Play online

https://firozalikhan34.github.io/night-shift-404/

If GitHub Pages is enabled, updates on the `main` branch publish to this URL once deployment succeeds. Hard-refresh after updates.

## Features

- 34 × 24 room-and-corridor laboratory map, tile collision and camera following
- Seven sector-specific environmental palettes and corridor arrangements, one for each night
- Reachability checks for power cells and evacuation lift in every night layout
- Richer procedural floors, wall details, equipment surfaces and environmental stains
- Animated vector characters with moving arms and legs, variant silhouettes and illustrated weapons
- Drifting atmospheric fog and light pulses, with a **much brighter default view** and adjustable LIGHT: BRIGHT / NORMAL / DARK control (saved locally)
- Directional objective marker pointing toward the next cell, boss or exit
- Night 1 has a 300-second time limit; later nights keep the normal 240-second time limit
- Movement, aiming, shooting, reload, ammunition, health and medical pickups
- Dynamic flashlight visibility, mini-map, particle hits, screen shake and synthesized audio
- Compact centered objectives, so the left-side starting player and playfield are not obscured
- Visible power-cell progress pips and floating score/reward notifications
- Threat proximity warnings, reactive combat sounds and movement feedback
- Corridor-aware guidance ribbon that follows walkable paths toward objectives
- Pulsing collectible markers, brighter evacuation beacon and improved boss hit detection
- End-of-level star ratings, time bonuses, accuracy statistics and kill count
- Small-iframe responsive layout refinements for CrazyGames audiences (including 907 × 510 and 800 × 450)
- Pauses when tab is hidden and can resume audio after supported mobile interruptions
- Original procedural horror sound engine: low ominous drones, distant creaks, heartbeat pulses, infected growls, gunshots, hurt sounds and pickup cues
- Three infected variants: **walkers** (standard), **runners** (fast), **brutes** (slow, durable)
- **The Warden:** large boss that appears after collecting all three power cells; defeat it to unlock the lift
- Four electrically charged floor vents that pulse on and off
- **Dash:** speed burst with a cooldown and stamina recovery
- **Kill combo:** score multiplier for defeating infected rapidly
- Seven increasingly difficult nights with measured enemy-speed, spawn count, hazard and objective progression, plus local high-score / night progress saves
- Five new original transparent SVG top-down character sprites (guard, walker, runner, brute, Warden boss) with procedural fallback if an image cannot load
- Rebuilt procedural industrial scenery: detailed wall panels, electronic consoles, stained floors, conduit marks, extraction-light bars and enhanced pickups
- Longer muzzle flashes, projectile tracers and stronger hit readability
- Between-night **choose one upgrade**: +18 health, +9 weapon damage or +12 movement speed (stackable to five levels each). Run upgrades persist locally until Restart from Night 1.
- Optional blue **security records** appear in the laboratory: collect them automatically to discover Blackwell incident lore and earn a +100-point reward; these are never required to finish a level.
- Restart from Night 1 buttons in the menu, pause screen and results screen. This starts a fresh run without erasing unlocked nights.
- Automatic cell collection on **every** night, with a short damage-protection window after collecting
- Browser-only game: no external assets, network requests, or paid dependencies

## Controls

| Action | Desktop | Touch devices |
| --- | --- | --- |
| Move | WASD / arrow keys | Virtual joystick |
| Aim | Mouse | Auto-aim at nearest infected |
| Fire | Click or Space | FIRE |
| Reload | R | RELOAD |
| Interact (power cell / lift) | E | USE |
| Dash | Shift | DASH |
| Pause | Escape or PAUSE | PAUSE |

## Game objective

1. **Nights 1–2:** follow the green navigation marker, collect **2 nearby power cells automatically** simply by approaching, and walk into the closer exit. Slow walkers, no electrical floor traps and no boss. Night 2 has a modest increase from Night 1, not a sudden difficulty spike.
2. **Night 3 onward:** collect three cells automatically by approaching them. Night 3 introduces a longer route and one electrical hazard, but still no boss. Warden boss appears only on Nights 4–7.
3. Collect supplies, survive infected and avoid electrified floor vents on later nights.
4. Defeat the Warden boss after collecting the third cell on Nights 4–7. Ordinary enemies are temporarily cleared during the boss battle, which also grants 30 bonus health.
5. Reach the blue evacuation lift to escape automatically when the objectives are complete (E / USE remains available).
6. Advance through seven nights with increasing difficulty.

## Implementation

- `index.html`: presentation, instructions and browser controls
- `game.js`: gameplay loop, rendering, collision, pathfinding, combat and progression
- `audio.js`: original Web Audio horror ambience and event sounds; automatically stops on pause/menu and respects sound mute
- `tests/smoke.js`: zero-dependency Node.js regression tests for seven nights and gameplay progression
- `.github/workflows/game-smoke.yml`: GitHub Actions syntax and progression tests, then a standalone ZIP artifact for CrazyGames Basic Launch
- Web Audio API: generated procedural game sounds
- `localStorage`: save progress and best score

No build process is required: open `index.html` or host these two files as a static website.

## Roadmap / platform readiness

**Prototype, not a certified platform build.** Simulated Canvas runtime tests completed across all seven nights. A targeted automated progression test confirmed Night 1 contains two cells, zero hazards and one initial zombie, allows automatic collection/escape, saves Night 2 as unlocked, and starts Night 2 with three cells and the boss requirement. Version 0.6 also passed a simulated HUD initialization, audio-script syntax, transition, reward and mute-control smoke test. Real browser/mobile usability and performance testing remain necessary.

Future development: sprite art and animation polish beyond procedural drawings, original ambient audio assets, jump-scare sequences, narrative events, accessibility settings, real cross-device gameplay QA, difficulty balancing, performance profiling, and dedicated builds using the current YouTube Playables and CrazyGames SDKs. Platform submission is subject to each provider's requirements and approvals.


## CrazyGames Basic Launch candidate

The game is being prepared for **CrazyGames Basic Launch**, not yet approved or published there. The SDK is optional at this stage and is not included. The runtime build contains `index.html`, `game.js`, `audio.js`, and five `assets/*.svg` files using relative links with no external network dependencies. After successful main-branch GitHub Actions execution, download the artifact named `night-shift-404-crazygames-basic` from **Actions → Game smoke tests and Basic Launch package**. Extract the outer artifact ZIP if necessary; upload the inner `night-shift-404-crazygames-basic.zip` in the CrazyGames developer portal.

A developer must still manually test the portal preview in Chrome, Edge, mobile devices and iframe sizes, validate full boss battles and presentation, and provide game cover images/videos. Passing smoke tests alone does not guarantee CrazyGames acceptance.


## 0.8 QA

GitHub Actions tests confirmed all seven night completions, automatic pickups, first-night restart without lost save progress, and routes to every mission cell and exit across seven map variations. These are automated runtime checks, not a substitute for real browser/mobile playtesting.


## CrazyGames rejection and 2.0 status

CrazyGames rejected the first submitted build, citing **overall quality below their expectations**. The 2.0 work in this repository is a substantial-improvement track, **not yet a new submission**. The current milestone improves five original SVG character illustrations, combat feedback, industrial scenery, optional discoverable story records, and choose-one upgrades after successful shifts. It still requires actual gameplay QA in supported browsers, more distinct missions and environments, player retention testing, and visual quality review before attempting a new application. Passing the automated smoke suite does **not** imply CrazyGames certification.

After each successful shift, choose one upgrade before starting the next shift. Restart from Night 1 resets run upgrades but preserves the highest unlocked night.
