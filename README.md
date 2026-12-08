# Night Shift 404 — Containment Breach

**Version 0.5 — beginner-friendly first night and visibility update**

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
- Three infected variants: **walkers** (standard), **runners** (fast), **brutes** (slow, durable)
- **The Warden:** large boss that appears after collecting all three power cells; defeat it to unlock the lift
- Four electrically charged floor vents that pulse on and off
- **Dash:** speed burst with a cooldown and stamina recovery
- **Kill combo:** score multiplier for defeating infected rapidly
- Seven increasingly difficult nights and local high-score / night progress saves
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

1. **Night 1 tutorial:** follow the green directional marker and collect **2 nearby power cells** automatically by approaching them. No boss or electrical floor hazards; fewer, slower enemies and extra health/ammo. Walk into the nearby exit to complete the level and unlock Night 2.
2. **Night 2 onward:** explore the map and recover all **3 green power cells** (press USE / E near them).
3. Collect supplies, survive infected and avoid electrified floor vents on later nights.
4. Defeat the Warden boss that spawns after collecting the third power cell on Nights 2–7.
5. Reach the blue evacuation lift and press USE / E to finish later nights.
6. Advance through seven nights with increasing difficulty.

## Implementation

- `index.html`: presentation, instructions and browser controls
- `game.js`: gameplay loop, rendering, collision, pathfinding, combat and progression
- Web Audio API: generated procedural game sounds
- `localStorage`: save progress and best score

No build process is required: open `index.html` or host these two files as a static website.

## Roadmap / platform readiness

**Prototype, not a certified platform build.** Simulated Canvas runtime tests completed across all seven nights. A targeted automated progression test confirmed Night 1 contains two cells, zero hazards and one initial zombie, allows automatic collection/escape, saves Night 2 as unlocked, and starts Night 2 with three cells and the boss requirement. Real browser/mobile usability and performance testing remain necessary.

Future development: sprite art and animation polish beyond procedural drawings, original ambient audio assets, jump-scare sequences, narrative events, accessibility settings, real cross-device gameplay QA, difficulty balancing, performance profiling, and dedicated builds using the current YouTube Playables and CrazyGames SDKs. Platform submission is subject to each provider's requirements and approvals.
