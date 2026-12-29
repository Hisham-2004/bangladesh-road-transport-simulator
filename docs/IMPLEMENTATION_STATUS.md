# Implementation status

Version 0.5.0, 29 December 2026: eight realistic figures, twelve rebuilt traffic vehicles with riders. Verified in Chromium with software drawing; needs a real device for frame rate.

Version 0.4.0, 29 December 2026: photographic surfaces, leaves and clouds, contact shade, balconies, road dust. Verified in Chromium with software drawing; needs a real device for frame rate.

Version 0.3.0, 29 December 2026 (real road shapes added: 71.6 of 80.1 km, verified by the road checks and test drives). "Verified" means a test or a look at the running game in this container's Chromium. Nothing has been verified on a real phone or a real graphics card by the builder.

## 1. Implemented and verified
| Feature | Evidence |
|---|---|
| Launch, menus, start and quit a drive | browser desktop check |
| 18 towns joined by 70.9 km of road, 43 roads, every water crossing bridged | network check |
| Vehicle physics for 5 vehicles | vehicle check |
| Collisions with buildings, barriers and traffic, with damage | browser desktop check, route drives |
| Five cameras for buses, four for trucks | browser check, screenshots |
| Traffic, signals, junctions at 9 busy places | traffic check |
| Guidance and arrival over whole routes | route drives |
| Passenger and cargo jobs, pay, fuel, repair, upgrades, vehicle purchase | career check |
| Career mission start to pay-out | route drives |
| Save, restart, resume mid-job, damaged-save recovery | browser save check |
| Quality presets and resolution change real rendering | browser save check |
| Touch wheel and pedals, lesson finished by touch only | browser touch check |
| Phone layouts, five screen sizes | browser touch check |
| Upright-phone notice, turned picture, Continue Anyway, pedals in the turned picture | browser touch check |
| Low, Medium and High switch shadows, glow, light cones and reflections | browser graphics check |
| Instanced roadside objects, far vehicle silhouettes | browser graphics check |
| Local reflections on the vehicle always, on the road only when wet | browser graphics check, screenshots |
| Fog density and exposure change with hour and weather | browser graphics check |
| Speed breaker slowing, bus stops, horn from a held-up driver | traffic check |
| World streaming without memory growth over three long laps | browser soak check |

## 2. Implemented but not fully verified
| Feature | What is missing |
|---|---|
| Frame rate | Only game logic time is measured. No real phone or graphics card test |
| Sound (engine, horn, air brakes, rain, ambience) | Code runs without errors. Nobody has listened to it |
| Game controller | Coded, never tried with a real controller |
| Manual gearbox with clutch | Works in the physics check, not driven by hand |
| Weather and day and night | All kinds seen in screenshots, not judged over long play |
| Accessibility: HUD size, camera shake, steering help, captions, key remapping | Seen in the menus, not tested with users |
| Difficulty and economy balance | Tuned with an automatic driver, not people |

| Full screen and orientation lock | The calls are made on the first touch and at every drive start. The test browser cannot show what a real phone does |
| Safe margins around camera cut-outs | Tried with made-up margins, not on a phone with a cut-out |
| Surface maps, colour grading, light cones | Judged from screenshots with software drawing |
| Horn, anti-lock and mute sounds | Not listened to |

## 3. Partially implemented
| Feature | State |
|---|---|
| Road geography | Real town positions and links. Shapes between towns are approximations at 1:8 scale |
| Landmarks | Padma Bridge is a simplified likeness. City streets and buildings are invented |
| Building instancing | Village huts and tea stalls are instances. Town buildings are one mesh for each cell |
| Light cones | Fade along their length, with a sharp edge at the ground |
| Toll and check zones | Toll plaza only |
| Pedestrians and passengers | Eight textured figures that walk, sit and pedal. No facial movement. Passengers of the player's bus appear in seats and do not walk aboard |
| Bangla language | Signs, towns and vehicles are bilingual. Menus are in English |
| Damage | Affects engine and value. The body does not deform |

## 4. Blocked by a specific outside dependency
| Item | Blocked by |
|---|---|
| Unreal Engine 5 build and Windows installer | Unreal Engine, an Epic account and a machine with a graphics card |
| Exact road shapes from OpenStreetMap | overpass-api.de and download.geofabrik.de are allowed since 28 December, but connections were still being reset |
| Real-device performance report | A real phone and a real computer |

## 5. Not implemented
Multiplayer, ferries, railway crossings, articulated trucks, company management with hired drivers, police vehicles, voice announcements, scanned or film-quality art, app store release.
