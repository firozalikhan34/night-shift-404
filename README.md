# Night Shift 404 — Containment Breach

**Version 0.4 — seven-sector visual and atmosphere update**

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
- Drifting atmospheric fog, light pulses and improved low-light ambience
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

1. Explore the map and recover all 3 green power cells (move close and press USE / E).
2. Collect supplies, survive infected and avoid electrified floor vents.
3. Defeat the Warden boss that spawns after collecting the third power cell.
4. Reach the blue evacuation lift and press USE / E to finish the night.
5. Advance through seven nights with increasing difficulty.

## Implementation

- `index.html`: presentation, instructions and browser controls
- `game.js`: gameplay loop, rendering, collision, pathfinding, combat and progression
- Web Audio API: generated procedural game sounds
- `localStorage`: save progress and best score

No build process is required: open `index.html` or host these two files as a static website.

## Roadmap / platform readiness

**Prototype, not a certified platform build.** A simulated Canvas runtime test completed initialization and multiple update/render cycles across all seven nights without throwing. The test is not equivalent to real desktop/mobile rendering, progression or gameplay QA.

Future development: sprite art and animation polish beyond procedural drawings, original ambient audio assets, jump-scare sequences, narrative events, accessibility settings, real cross-device gameplay QA, difficulty balancing, performance profiling, and dedicated builds using the current YouTube Playables and CrazyGames SDKs. Platform submission is subject to each provider's requirements and approvals.
