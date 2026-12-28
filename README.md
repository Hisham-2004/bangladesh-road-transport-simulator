# Bangladesh Road Transport Simulator (BRTS)

Created by Abrar. © 2026 Abrar. All rights reserved. See COPYRIGHT.txt.

A 3D bus and truck driving game set on a 1:8 scale approximation of the roads between Dhaka and Barishal, Patuakhali, Khulna, Gopalganj, Faridpur, Madaripur and Shariatpur. It runs in a web browser. There is no build step.

## Start it
- Published version: open the artifact link.
- From these files: run `python3 -m http.server 8000` in this folder, then open http://localhost:8000. Opening index.html by double-click does not work, because browsers block modules and data files on file://.

## Controls
| Action | Keyboard | Touch | Controller |
|---|---|---|---|
| Accelerate, brake | W, S or up, down | Go, Brake (press higher for more) | Right, left trigger |
| Steer | A, D or left, right | Turn the wheel | Left stick |
| Start engine | E | Power button | |
| Parking brake | P | P | |
| Reverse or drive | X | R, N, D | |
| Gears (manual) | [ ] and Left Shift for clutch | | A, X |
| Camera, look around | C, drag | Camera button, drag | Y, right stick |
| Horn | H | Horn button | B |
| Indicators, hazard | Q, R, F | Arrows, triangle | |
| Lights, cabin light, wipers, doors | L, K, I, O | Buttons (no cabin light button) | |
| Map, pause | M, Escape | Top buttons | |
| Return to road | G | Round arrow | |

Keys can be changed in Settings, Controls. First drive: start the engine, release P, then Go.

## Project layout
`data/` roads, towns and vehicle figures (JSON). `js/` game code. `tests/` checks. `docs/` project documents; start with IMPLEMENTATION_STATUS.md. `vendor/` three.js. `fonts/` Hind Siliguri.

## Checks
`node tests/network.mjs`, `vehicle.mjs`, `traffic.mjs`, `career.mjs` need only Node 22. `tests/browser.mjs [desktop|save|touch|soak]` and `tests/route.mjs FROM TO VEHICLE WEATHER` need Playwright with Chromium (set PLAYWRIGHT to the folder that holds it).
