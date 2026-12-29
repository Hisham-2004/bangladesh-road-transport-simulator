# Handoff

**Resume prompt**
> Continue the Bangladesh Road Transport Simulator from HANDOFF_NEXT_SESSION.md. First inspect the current repository and status files, preserve all existing work, verify the last checkpoint, then continue the highest-priority unfinished task. Do not repeat completed work.

- Source of record: the project's shared files, folder `bus-sim`. It is not in a GitHub repository.
- Read first: IMPLEMENTATION_STATUS.md, TASK_BACKLOG.md, KNOWN_ISSUES.md.
- Verify the checkpoint: run the four Node checks (each under a minute), then `tests/browser.mjs`.
- Next task: item 1 in the backlog (feedback from a real phone), then item 2 (OpenStreetMap shapes) if access is allowed.
- Useful facts: a -> b traffic has negative `lat`. yaw 0 is north, clockwise positive. `window.game` is the game object. Setting `window.__noloop` before load stops the frame loop so tests can step it with `game.frame(dt)`.
- When publishing, update the same artifact, and keep the storage keys `brts.save`, `brts.save.bak` and `brts.settings`, so players keep their progress.
- Version 0.2.0 state: see CHANGELOG.md for the file list. All page positions must go through `Screen` (`game.scr.w`, `.h`, `.xy(event)`), because the picture may be turned by 90 degrees.
- Repeated roadside objects belong in `props.js`, not in the cell mesh.
- Version 0.5.0: people in js/people.js and assets/people (built by tools/people/make.sh; paths of the source data are at the top of mh.py). Traffic models, their drawn picture and shader are in js/fleet.js; js/actors.js only places them. `st` of a vehicle is brake, indicator, flash, distance; `st` of a figure is phase, pose, personal number. Without the people files the old simple figures are drawn.
- Version 0.4.0: photographs in assets/photo, made by tools/photo/build.py from CC0 pictures (sources in ASSET_REGISTER.md). js/photo.js loads them, js/ao.js adds contact shade.
- Version 0.3.0: real roads in data/roads.json, made with tools/osm (see MAP_DATA_PIPELINE.md). The Overpass export is the user's upload `export.geojson`. The live game must include data/roads.json.
