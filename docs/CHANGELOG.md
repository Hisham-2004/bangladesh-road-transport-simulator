# Changelog

## 0.5.0, 29 December 2026
More realistic people and traffic, chosen by Abrar. Backup first: tag `v0.4.0`, branch `people-vehicles-0.5`, copy in `bus-sim-backup-0.4.0`.

| File | What changed |
|---|---|
| assets/people/ (new, 1.7 MB) | Eight figures with three levels of detail, and their picture |
| tools/people/ (new) | Makes those files from the CC0 MakeHuman data |
| js/people.js (new) | Loads and draws the figures; walking, sitting, driving and pedalling in the vertex shader |
| js/fleet.js (new) | Twelve traffic vehicles: smooth bodies, drawn panels, windows, lettering, rust and dust, turning wheels, seats |
| js/actors.js | Places vehicles, riders and walkers; soft shade under them. Old box models removed, simple figures kept as fallback |
| js/materials.js | Materials for both |
| js/main.js | Loads the figures; clears the old colour pass when the quality changes |
| tests/browser.mjs | New group `people` |

## 0.4.0, 29 December 2026
More realistic pictures, at Abrar's request. Backup first: tag `v0.3.0`, branch `realism-0.4`, copy in `bus-sim-backup-0.3.0`.

| File | What changed |
|---|---|
| assets/photo/ (new, 4.7 MB) | Photographs of surfaces, leaves and clouds, CC0 |
| tools/photo/build.py (new) | Makes those files from the source photographs |
| js/photo.js (new) | Loads the photographs; the painted textures are used if they cannot be loaded |
| js/ao.js (new) | `AOPass`: soft shade where surfaces meet, High and Ultra |
| js/materials.js | Photographic ground, road and wall shaders with small bumps; leaves light evenly over the crown |
| js/sky.js | Photographic clouds, tinted for the hour; the painted clouds remain as fallback |
| js/flora.js | Fuller trees with photographed leaves; feather leaves for rain tree and krishnachura |
| js/textures.js | Photographs under the painted walls, tin, thatch and shutters; darker, less cartoon-like shop goods; double-size sign atlas on High and Ultra |
| js/chunks.js | `#relief`: balconies, sunshades, sills, air-conditioners and pipes on Medium and above, drawn near the camera |
| js/playermodel.js | Road dust and rain streaks on paint; engine grille, seams and lamp frames on the coach |
| js/post.js | Slightly less colour boost |

## 0.3.0, 29 December 2026
Real road shapes from the OpenStreetMap export that Abrar supplied. Backup first: tag `v0.2.0`, branch `osm-roads-0.3`, copy in `bus-sim-backup-0.2.0`.

| File | What changed |
|---|---|
| data/roads.json (new) | 28 junction positions and 33 road shapes made from OpenStreetMap, ODbL 1.0 |
| data/world.json | Roads now meet where they really meet: Ghonapara, two Gopalganj bypass junctions, Faridpur by-road, Tekerhat, Barishal centre. Rivers moved to the real bridge positions. Two rivers added (Sugandha, Laukathi). All earlier place ids kept |
| js/network.js | `constructor` and `#edge` use roads.json when it is present and fall back to the hand-placed values |
| js/main.js | Loads roads.json. A position saved on the old map is not reused: the player starts from the last town |
| js/career.js | `MAP_V`. The Padma challenge bronze limit went from 480 to 530 s in 0.2.0 and is unchanged here |
| js/traffic.js | `#curve`, `#cross`, `#clearTo`, `#signals`, turning rule in `step`: vehicles whose paths do not cross use a junction together, the one waiting longest goes first, green goes to an approach where somebody waits, kerb lane may turn left on red, a deadlock between two turning vehicles is gone. Rickshaws, vans and cycles turn back instead of entering the expressway. Fixed a stop of the game that also existed in 0.2.0, when a lone slow vehicle stood on the verge |
| js/ui.js, css/style.css | OpenStreetMap credit on the map and in Credits |
| tests/ | New road checks, 13 traffic places with three seeds each, old-map save check |
| COPYRIGHT.txt | roads.json is outside Abrar's copyright notice and under the ODbL |

## 0.2.0, 28 December 2026
Landscape and realism upgrade. Nothing was removed; version 0.1.1 is kept as a full copy and as git tag `v0.1.1`.

| File | What changed |
|---|---|
| `index.html` | Viewport `viewport-fit=cover`, web app tags, `#rotate-overlay` |
| `css/style.css` | Safe-area margins on every control; size rules are classes set by `screen.js` |
| `js/screen.js` (new) | `Screen`: full screen, orientation lock, notice, turned layout, delayed resize |
| `js/props.js` (new) | `Props`, `KINDS`: 21 kinds of roadside object as instances with colour variation and distance limits |
| `js/probe.js` (new) | `Probe`: cube camera, one face at a time |
| `js/beams.js` (new) | `Beams`: light cones for headlights and street lamps |
| `js/post.js` (new) | Colour grading, in the tone mapping step and as a last pass with vignette |
| `js/chunks.js` | Lamps, poles, wires, posts, railings, signs, stones, huts, tea stalls and bus stops go to `Props`; bridge decks use concrete |
| `js/materials.js` | Three road surfaces, surface maps, wet sheen, `reflect()`, `dispose()` |
| `js/textures.js` | `pack()` surface maps, `rustTex()`, deck and patch painting, bus stop board |
| `js/sky.js` | `FogExp2`, haze weather, morning mist, golden hour tint, exposure |
| `js/main.js` | Presets, probe and beams, glow settings, exposure, mute, held while the notice shows |
| `js/actors.js` | `silhouettes()`: far vehicles on High and Ultra |
| `js/playermodel.js` | `reflect()`, rusty chassis on the minibus and truck |
| `js/vehicle.js` | Grip by road class, rough roads shake the suspension, pulsing anti-lock brakes |
| `js/traffic.js` | Slowing for speed breakers, buses stopping, horns, motorbikes no longer block the give-way rule |
| `js/network.js` | Bus stops and more speed breakers |
| `js/audio.js` | `npcHorn()`, anti-lock chatter |
| `js/ui.js`, `js/input.js` | Mute (N, pause menu, settings), full screen, turn picture, pedals in a turned picture |
| `tests/` | New `graphics` browser check, landscape checks, stop, breaker and horn checks |

Fixed during testing: a white smear over Dhaka from single bad pixels spreading through the glow, a village queue at walking pace behind a motorbike and a rickshaw, shop fronts that turned blank at night, a green median on Padma Bridge.

## 0.1.1, 28 December 2026
Creator name and copyright notice on the loading screen, main menu, pause screen, credits and in every own code file.

## 0.1.0, 28 December 2026
First playable browser build: 18 towns, 5 vehicles, traffic, weather, day and night, career, free drive, challenges, lesson, map, saves, touch controls.

Fixed during testing: traffic gridlock at junctions, wrong height at the Padma approaches, slow village traffic, vehicles facing away from their route at the start, road signs hanging over the carriageway, blame for being hit while parked, comfort scoring that was too harsh, dark nights, blocked view in the truck cab and passenger view, phone controls overlapping.
