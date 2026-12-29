# Map data

## Now
`data/world.json` holds nodes (longitude, latitude), edges with road class and a few shape points, rivers and towns. `network.js` projects them around 23.1 N, 90.0 E at 1:8 and smooths them.
- Town positions: GeoNames, CC BY 4.0, some placed by hand.
- River courses: drawn by hand, compared with Natural Earth (public domain).
- Road links and names: public knowledge of the N8, N805 and nearby highways. Shapes are approximate.
- Speed limits: 2024 guideline as reported by The Daily Star, https://images.thedailystar.net/node/3604456
- Padma Bridge tolls: May 2022 rates as reported by The Business Standard, https://www.tbsnews.net/node/421506

This is not a navigation aid.

## Next: OpenStreetMap
1. Allow overpass-api.de (or download.geofabrik.de).
2. Fetch motorway, trunk, primary and secondary ways between the 18 towns.
3. Simplify to about 100 m, keep the present node ids, replace each edge's shape points.
4. Run `node tests/network.mjs`.
5. Add "Map data from OpenStreetMap" with a link to https://www.openstreetmap.org/copyright in Credits. The data is under ODbL, so the derived road file must stay under ODbL.

## Real road shapes, since 0.3.0
`tools/osm/` holds the scripts. Input: an Overpass export (GeoJSON) of motorway, trunk, primary and secondary roads.
1. `g.py` builds a graph from shared points and finds the cheapest route, preferring the wanted road number.
2. `cfg.py` lists the wanted junction positions and the road number for each game road.
3. `fit.py` projects each route at 1:8, eases bends until a bus can take them (62 m on highways, 55 m on district roads, 42 m on rural roads), and writes `data/roads.json`.
The export itself is not shipped. Roads without an entry use the points in `world.json`. Raise `MAP_V` in `career.js` whenever road positions change.
