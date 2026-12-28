# Implementation status

Version 0.1.0, 28 December 2026. "Verified" means a test or a look at the running game in this container's Chromium. Nothing has been verified on a real phone or a real graphics card by the builder.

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

## 3. Partially implemented
| Feature | State |
|---|---|
| Road geography | Real town positions and links. Shapes between towns are approximations at 1:8 scale |
| Landmarks | Padma Bridge is a simplified likeness. City streets and buildings are invented |
| Pedestrians and passengers | Simple figures. Passengers appear in seats and do not walk aboard |
| Bangla language | Signs, towns and vehicles are bilingual. Menus are in English |
| Damage | Affects engine and value. The body does not deform |

## 4. Blocked by a specific outside dependency
| Item | Blocked by |
|---|---|
| Unreal Engine 5 build and Windows installer | Unreal Engine, an Epic account and a machine with a graphics card |
| Exact road shapes from OpenStreetMap | overpass-api.de and download.geofabrik.de are not allowed on this environment's network |
| Real-device performance report | A real phone and a real computer |

## 5. Not implemented
Multiplayer, ferries, railway crossings, articulated trucks, company management with hired drivers, police vehicles, voice announcements, scanned or film-quality art, app store release.
