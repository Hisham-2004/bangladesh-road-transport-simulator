# Technical architecture

Plain JavaScript modules and three.js r180. No bundler.

## Two layers
**Engine-independent (no graphics imports; can be ported to Unreal or Godot):** `network.js` roads, junctions, heights, terrain, sites. `vehicle.js` physics. `traffic.js` traffic, signals, pedestrians. `nav.js` routes and turn guidance. `career.js` jobs, economy, saves, missions, challenges. `data/*.json`.

**Browser layer:** `chunks.js`, `builder.js`, `flora.js`, `textures.js`, `materials.js` world drawing. `playermodel.js`, `actors.js` vehicles and people. `sky.js` sky, weather, glass rain. `audio.js` generated sound. `input.js`, `ui.js`, `map.js`, `main.js`.

## Main choices
- World axes: x east, z south, y up, metres. Left-hand traffic.
- Physics: 120 steps a second. Single-track tyre model with load transfer, torque curve, gearbox, air brakes with fade, suspension. Box collisions, plus analytic barriers on bridges and medians.
- Traffic: car-following model, junction reservation, signals, lane changes, overtaking, slow vehicles that pull onto the verge when holding up a queue.
- World: 256 m cells built over several frames and dropped behind the player.
- Saving: browser storage, versioned, with the previous good save as a backup, and text export and import.

## Moving to Unreal later
Import `world.json` as splines and data tables, port `vehicle.js` figures to Chaos Vehicle settings, and reuse the job and save rules. All art would be remade.
