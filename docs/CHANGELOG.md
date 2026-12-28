# Changelog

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
