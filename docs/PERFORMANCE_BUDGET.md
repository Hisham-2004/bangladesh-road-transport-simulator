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
