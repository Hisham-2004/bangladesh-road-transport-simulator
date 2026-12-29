# Decision log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-28 | Browser build, not Unreal | No engine or graphics card available. Owner agreed |
| 2026-12-28 | 1:8 distances, full-size roads and vehicles | A full-length trip would take hours. Vehicles still feel their real size |
| 2026-12-28 | No build step, plain modules | Any later session can edit and run it at once |
| 2026-12-28 | All art and sound made by code | No licence risk, small download |
| 2026-12-28 | Rules and data kept apart from drawing | Allows a later move to Unreal |
| 2026-12-28 | Low quality is the default on touch devices | Phone speed is unknown |
| 2026-12-28 | Slow vehicles pull aside for queues on narrow roads | Test drives stayed at walking pace behind rickshaws |
| 2026-12-28 | Being hit while stopped is not penalised | Test drives lost pay for other drivers' mistakes |
| 2026-12-28 | The game can turn its own picture | The app or browser may refuse to lock landscape |
| 2026-12-28 | Automatic full screen on touch devices only | On a computer it would take over the screen at the first click. A button is in Settings, Display |
| 2026-12-28 | Reflection camera draws one face at a time | Six at once would cause a hitch |
| 2026-12-28 | Height, roughness and metal packed in one texture | A third of the memory |
- 29 December 2026: road data is kept in its own file, data/roads.json, so that the ODbL covers only that file. City streets of Dhaka and Khulna stay stylised, because real blocks at 1:8 are too small for a bus.
