# Performance budget and report

## Budget
Phone, Low: under 300 draw calls and 200k triangles. Computer, Medium: under 600 draw calls and 700k triangles. Game logic under 4 ms a frame.

## Measured 28 December 2026
Cloud container, 4 CPU cores, no graphics card, Chromium with software drawing, 844x390 screen, coach, 10:00, clear.

| Scene | Low | Medium | High |
|---|---|---|---|
| Dhaka street | 264 calls, 181k tris, 0.6 ms | 502, 515k, 0.7 ms | 552, 743k, 0.9 ms |
| Padma Bridge | 251, 60k, 0.4 ms | 473, 151k, 0.5 ms | 515, 218k, 0.7 ms |
| Bhanga | 271, 96k, 0.4 ms | 497, 234k, 0.7 ms | 528, 303k, 0.9 ms |
| Village road | 270, 77k, 0.4 ms | 503, 166k, 0.5 ms | 531, 222k, 0.5 ms |

The time is median game logic for one frame, drawing excluded. The slowest 5% of frames took up to 6.1 ms, while new scenery was being built.

High triangles in Dhaka (743k) are above the Medium budget; High has no phone target.

**Frame rate on a real phone or computer has not been measured.** No frame rate is claimed. The game lowers its drawing resolution by itself when frames are slow.
Download: about 1.5 MB before compression.
Since 0.4.0 about 6.2 MB, of which 4.7 MB are photographs. Since 0.5.0 about 7.7 MB, with 1.4 MB for people.

## Version 0.5.0 against 0.4.0, same machine, one after the other
| Scene | Low | Medium | High |
|---|---|---|---|
| Dhaka street, 0.4.0 | 300 calls, 221k tris, 196 ms | 559, 618k, 436 ms | 614, 986k, 616 ms |
| Dhaka street, 0.5.0 | 307, 228k, 205 ms | 567, 642k, 418 ms | 633, 1044k, 691 ms |
| Padma Bridge, 0.4.0 | 296, 68k, 179 ms | 538, 165k, 340 ms | 572, 238k, 571 ms |
| Padma Bridge, 0.5.0 | 298, 75k, 213 ms | 547, 205k, 370 ms | 593, 316k, 587 ms |
| Bhanga, 0.4.0 | 309, 96k, 159 ms | 573, 240k, 267 ms | 613, 320k, 461 ms |
| Bhanga, 0.5.0 | 316, 105k, 153 ms | 595, 298k, 298 ms | 640, 400k, 525 ms |
| Village road, 0.4.0 | 294, 73k, 164 ms | 544, 175k, 400 ms | 582, 258k, 603 ms |
| Village road, 0.5.0 | 301, 83k, 174 ms | 556, 214k, 368 ms | 615, 350k, 581 ms |

Times are software drawing and include noise of 10% or more. The difference is between about -8% and +19%. Low is slightly over its budget of 300 calls in some scenes, as it was in 0.4.0. Two more pictures are held in graphics memory: about 11 MB on Low, 45 MB on the others (calculated).

## Version 0.4.0 against 0.3.0, same machine, run side by side
| Scene | Low | Medium | High |
|---|---|---|---|
| Dhaka street, 0.3.0 | 280 calls, 220k tris, 261 ms | 513, 488k, 273 ms | 564, 669k, 480 ms |
| Dhaka street, 0.4.0 | 300, 221k, 270 ms | 559, 618k, 446 ms | 614, 986k, 659 ms |
| Padma Bridge, 0.3.0 | 276, 67k, 165 ms | 498, 164k, 213 ms | 529, 234k, 291 ms |
| Padma Bridge, 0.4.0 | 296, 68k, 205 ms | 538, 165k, 362 ms | 572, 238k, 547 ms |
| Village road, 0.3.0 | 274, 71k, 208 ms | 504, 170k, 243 ms | 539, 250k, 338 ms |
| Village road, 0.4.0 | 294, 73k, 184 ms | 544, 175k, 409 ms | 582, 258k, 579 ms |

Times are software drawing and include noise. In this measure Low costs up to about 30% more, Medium 40 to 70% and High 35 to 90%. A graphics card samples textures far faster than software does, so real numbers will differ. They have not been measured.

## Version 0.2.0 against 0.1.1, same machine and scenes
Whole frame time includes software drawing, so only the difference between versions means anything.

| Scene | Low | Medium | High |
|---|---|---|---|
| Dhaka street, 0.1.1 | 264 calls, 181k tris, 116 ms | 502, 515k, 199 ms | 552, 743k, 283 ms |
| Dhaka street, 0.2.0 | 271, 175k, 146 ms | 512, 473k, 256 ms | 571, 707k, 353 ms |
| Padma Bridge, 0.1.1 | 251, 60k, 103 ms | 473, 151k, 164 ms | 515, 216k, 232 ms |
| Padma Bridge, 0.2.0 | 251, 59k, 122 ms | 478, 150k, 195 ms | 519, 215k, 271 ms |
| Village road, 0.1.1 | 266, 77k, 105 ms | 503, 166k, 189 ms | 531, 224k, 254 ms |
| Village road, 0.2.0 | 270, 73k, 128 ms | 504, 167k, 203 ms | 531, 226k, 269 ms |

Triangles fell in towns. Drawing each frame costs 6 to 29% more in software, mostly from the extra surface maps. Game logic is unchanged at 0.3 to 0.7 ms.

| Preset | Pixel limit | Shadow map | Glow | Light cones | Reflections | Cars |
|---|---|---|---|---|---|---|
| Low | 1 | none | no | no | sky only | 22 |
| Medium | 1.25 | 1024 | no | 48 | 64 px, every 7 s | 38 |
| High | 1.5 | 2048 | yes | 96 | 96 px, every 2.5 s | 55 |
| Ultra | 2 | 4096 | yes | 160 | 160 px, every second | 75 |
