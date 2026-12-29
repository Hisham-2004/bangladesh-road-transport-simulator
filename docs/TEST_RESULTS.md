# Test results

## Version 0.5.0, 29 December 2026
147 checks passed, 0 failed: network 25, vehicle 19, career 22, traffic 17, browser 64 (6 new: figures, riders, vehicle types, light models on Low, no errors, and the game runs without the figure files). Chromium with software drawing. No real phone or graphics card was used. The 12 long test drives were not repeated, because roads, traffic behaviour and driving did not change.

The check "High: glow, colour pass and a faster probe" failed now and then at first. After a quality change the marker of the old colour pass stayed set, so the check could look too early. The game now clears it; the check itself was not changed, and passed three times in a row.

## Version 0.4.0, 29 December 2026
141 checks passed, 0 failed: network 25, vehicle 19, career 22, traffic 17, browser 58 (3 new: photographs in use, no errors, and the game starts without them). Chromium with software drawing. No real phone or graphics card was used. The 12 long test drives were not repeated, because roads, traffic and vehicle physics did not change.

## Version 0.3.0, 29 December 2026
138 checks passed, 0 failed: network 25, vehicle 19, career 22, traffic 17, browser 55. Chromium with software drawing. No real phone was used.

Automatic driver, final roads. "Limit" is the job's time.

| Drive | Minutes, limit | Contacts |
|---|---|---|
| Dhaka to Mawa, minibus | 6.4, 6.9 | 1 |
| Bhanga to Khulna, truck | 22.6, 26.9 | 1 |
| Gaurnadi to Tungipara, minibus | 15.2, 19.3 | 3 |
| Faridpur to Gopalganj, minibus | 18.8, 20.5 | 0 |
| Faridpur to Bhatiapara, minibus | 13.5, 14.4 | 2 |
| Gaurnadi to Patuakhali, coach | 17.9, 17.6 (late) | 1 |
| Shariatpur to Bhanga, minibus, rain | 12.5, 12.5 | 1 |
| Kotalipara to Gopalganj, truck | 5.6, 8.3 | 0 |
| Padma challenge | 470 s, bronze | 0 |
| Night challenge | 136 s, silver | 0 |
| Village lanes challenge | 898 s, bronze | 1 |
| Heavy load challenge | 656 s, bronze | 1 |

All rows except Gaurnadi to Patuakhali, Shariatpur to Bhanga, Kotalipara to Gopalganj and Padma were driven just before the last two traffic fixes.

Khulna's traffic check is close to its limit (11.7 of 12 vehicles queued too long), much as in 0.2.0.

## Version 0.2.0, 28 December 2026
Node 22 and Chromium with software drawing. 130 checks passed, 0 failed.

Routes driven by the automatic driver (no drawing):

| Route | Result |
|---|---|
| Dhaka to Mawa, minibus, clear | 6.4 of 6.9 min allowed, comfort 92, 2 contacts |
| Bhanga to Khulna, truck, clear | 20.8 of 24.8 min, 88, 4 contacts |
| Gopalganj to Barishal, coach, heavy rain | 23.4 of 21.0 min (late), comfort 96 |
| Khulna to Gopalganj, coach, haze | 10.5 of 11.9 min, 98, none |
| Gournadi to Gopalganj, minibus, clear | 14.1 of 14.8 min, 97, none |
| Challenge Padma, coach | 507 s. 0.1.1 took 477 s. The bronze limit was raised from 480 to 530 s |
| Challenge night, coach | 130 s, silver |
| Challenge lanes, minibus | 1052 s, bronze, 1 contact |
| Challenge load, truck | 562 s, silver, 1 contact |

### network
```
PASS all 35 nodes connected
INFO total road km 70.9 edges 43 canals 29 sites 57 build ms 332
PASS max grade 6.1% at MAW-JAJ@318
PASS min curve radius 197 m at GAU-KOT@959
PASS Dhaka: terminal D0-D1@77 depot D3-D0@165
PASS Keraniganj: terminal D0-KER@698 depot KER-SRN@56
PASS Mawa: terminal SRN-MAW@529 depot SRN-MAW@613
PASS Bhanga: terminal BHA-FAR@57 depot JAJ-BHA@2883
PASS Faridpur: terminal BHA-FAR@3180 depot FAR-FA1@56
PASS Tekerhat: terminal BHA-TEK@2162 depot TEK-GOP@52
PASS Madaripur: terminal SHA-MAD@1506 depot MAD-MOS@56
PASS Shariatpur: terminal JAJ-SHA@2425 depot SHA-MAD@56
PASS Gaurnadi: terminal MOS-GAU@2469 depot GAU-KOT@52
PASS Barishal: terminal BAR-BA3@54 depot BAR-BA1@55
PASS Bakerganj: terminal BA3-BAK@1490 depot BAK-PAT@56
PASS Patuakhali: terminal BAK-PAT@2426 depot PAT-PA1@53
PASS Bhatiapara: terminal BHA-BHT@3875 depot FA2-BHT@4944
PASS Gopalganj: terminal BHT-GOP@3162 depot TUN-GOP@1342
PASS Tungipara: terminal TUN-GOP@58 depot KOT-TUN@1319
PASS Kotalipara: terminal GAU-KOT@2847 depot KOT-TUN@56
PASS Fakirhat: terminal GOP-FAK@3130 depot FAK-KHU@56
PASS Khulna: terminal KH3-KHU@58 depot FAK-KHU@2094
INFO river Padma crossed by MAW-JAJ:798±330 top 9.5
INFO river Buriganga crossed by D0-KER:403±36 top 6.0
INFO river Dhaleshwari crossed by KER-SRN:1079±53 top 6.0
INFO river Arial Khan crossed by JAJ-BHA:1555±50 top 6.0, SHA-MAD:1191±45 top 6.0
INFO river Kumar crossed by BHA-TEK:1260±30 top 4.5, BHA-BHT:1070±32 top 4.5
INFO river Madhumati crossed by GOP-FAK:1523±59 top 6.5
INFO river Sandhya crossed by GAU-BAR:1706±44 top 6.0
INFO river Kirtankhola crossed by BA3-BAK:636±84 top 6.5
INFO river Payra crossed by BAK-PAT:1282±87 top 8.0
INFO river Rupsha crossed by FAK-KHU:1488±54 top 7.0
PASS no road overlaps outside junctions: 0
PASS every water crossing is bridged, terrain below road: 0
ALL PASSED
```

### vehicle
```
PASS minibus load 0: 0-60 18.7s, top 84 km/h (gear 5), 60-0 21.1 m
PASS minibus load 1: 0-60 24.7s, top 83 km/h (gear 5), 60-0 23.9 m
PASS coach load 0: 0-60 15.5s, top 101 km/h (gear 6), 60-0 22.0 m
PASS coach load 1: 0-60 19.6s, top 101 km/h (gear 6), 60-0 24.4 m
PASS truck load 0: 0-60 12.1s, top 84 km/h (gear 6), 60-0 23.0 m
PASS truck load 1: 0-60 31.2s, top 83 km/h (gear 6), 60-0 33.0 m
PASS coachac load 0: 0-60 11.8s, top 107 km/h (gear 6), 60-0 20.2 m
PASS coachac load 1: 0-60 13.9s, top 107 km/h (gear 6), 60-0 21.8 m
PASS truckhd load 0: 0-60 9.4s, top 88 km/h (gear 6), 60-0 21.0 m
PASS truckhd load 1: 0-60 24.9s, top 87 km/h (gear 6), 60-0 31.0 m
PASS wet braking longer: dry 23.1 wet 27.6
PASS coach turning circle 13.0 m (centre of mass)
PASS 80 km/h slalom stays controlled, max slip ratio 0.06
PASS reverse -13.3 km/h
PASS idle creep 2.9 km/h
PASS parking brake holds
PASS pole contact normal pushes vehicle back
PASS impact speed 10.0, after -1.20
PASS engine dies when fuel runs out
ALL PASSED
```

### career
```
PASS no save gives null
PASS save writes
PASS reload returns latest
PASS corrupt save falls back to backup
PASS both corrupt gives null, no crash
PASS version 1 save migrates
PASS newer save version refused
PASS blocked storage handled
PASS 216 jobs valid, pay 800 to 19450 taka
PASS DHA to BAR: 19.7 km via Dhaka city, N8, toll true
PASS DHA to KHU: 21.5 km via Dhaka city, N8, R850, N805, N7, Khulna, toll true
PASS DHA to PAT: 24.3 km via Dhaka city, N8, toll true
PASS FAR to KHU: 15.8 km via N804, N8, R850, N805, N7, Khulna, toll false
PASS SHA to GOP: 8.8 km via Shariatpur link, R860, N8, R850, N805, toll false
PASS BAR to DHA: 19.7 km via N8, Dhaka city, toll true
PASS boarding waits for the door
PASS passengers board: 21
PASS paid once: 6700+800, reputation 5.5, stops 2
PASS cannot buy without cash or reputation
PASS buy once
PASS repair costs 11250
PASS upgrade applies
ALL PASSED
```

### traffic
```
PASS Jatrabari: cars 60, mean 13 km/h, overlap share 0.20% (car/road/0 bus/road/1 D0-KER d=0.2), stuck removed 7, passes 45, longest wait 129s, turning 1285, 0.37 ms/step
PASS Gulistan: cars 60, mean 12 km/h, overlap share 0.19% (rickshaw/road/2 local/road/1 D3-D4 d=0.5), stuck removed 11, passes 41, longest wait 119s, turning 894, 0.25 ms/step
PASS Bhanga: cars 60, mean 18 km/h, overlap share 0.03% (cng/road/1 local/road/0 BHA-TEK d=0.3), stuck removed 10, passes 47, longest wait 145s, turning 806, 0.25 ms/step
PASS Barishal: cars 60, mean 16 km/h, overlap share 0.13% (cng/road/1 local/road/0 BA1-BA2 d=0.4), stuck removed 5, passes 20, longest wait 84s, turning 2564, 0.29 ms/step
PASS Gopalganj: cars 60, mean 16 km/h, overlap share 0.12% (easybike/road/1 local/road/0 TEK-GOP d=0.6), stuck removed 1, passes 22, longest wait 98s, turning 947, 0.19 ms/step
PASS Mostafapur: cars 60, mean 19 km/h, overlap share 0.23% (truck/turn/0 truck/turn/0 MOS-GAU d=2.6), stuck removed 9, passes 6, longest wait 87s, turning 1150, 0.18 ms/step
PASS Kotalipara: cars 60, mean 14 km/h, overlap share 0.59% (rickshaw/road/0 van/road/0 GAU-KOT d=0.3), stuck removed 0, passes 51, longest wait 3s, turning 889, 0.21 ms/step
PASS Khulna: cars 60, mean 15 km/h, overlap share 0.05% (moto/turn/2 rickshaw/turn/2 KH3-KHU d=0.5), stuck removed 9, passes 30, longest wait 97s, turning 1884, 0.22 ms/step
PASS Jajira: cars 60, mean 19 km/h, overlap share 0.07% (car/road/0 bus/road/1 MAW-JAJ d=0.2), stuck removed 8, passes 89, longest wait 117s, turning 898, 0.18 ms/step
PASS local bus stops 0.5 m from the board for 5.6 s and leaves at 23 km/h
PASS car crosses the speed breaker at 28 km/h
PASS driver held up by the player sounds the horn (3 times in 30 s) and stays behind
ALL PASSED
```

### graphics
```
-- graphics
PASS Low: no shadows, glow, light cones or probe
PASS Medium: shadows, light cones and a slow probe, no glow
PASS High: glow, colour pass and a faster probe
PASS distant traffic silhouettes: 14 vehicles
PASS repeated reflections do not pile up textures: 39, 39, 12
PASS wet road takes the local reflections
PASS dry road has none
PASS roadside objects are drawn as instances: lamp 22, post 75, hutTin 6, hutMix 7, hutThatch 8, sign5 1
PASS air and exposure change with hour and weather: clear 7 19.9 1.14; clear 12 19.4 1; clear 17.6 19.4 1.16; clear 22 19.4 1.3; haze 12 30.2 1.03; fog 12 93.7 0.96; heavy 12 40 1.12
PASS no page or shader errors
ALL PASSED
```

### desktop
```
-- desktop
PASS free drive screen opens
PASS driving starts from the menu
PASS E starts the engine, P frees the brake
PASS W accelerates: 37 km/h
PASS D steers right
PASS S brakes to a stop
PASS five camera views: chase, cockpit, front, orbit, cabin
PASS headlights key
PASS wipers key
PASS indicator key
PASS doors key
PASS map opens
PASS pause stops the clock
PASS resume
PASS bridge barrier holds the coach and marks the body: furthest 10.1 m of 11.4 m, body -6.8%
PASS no page errors
ALL PASSED
```

### save
```
-- save
PASS job board has jobs
PASS job starts
PASS Continue is offered after a restart
PASS position, job, money and passengers come back: {"x":5268.652044267595,"z":-7961.324978702074,"to":"SHA","cash":31234,"c":88,"pax":17,"route":true}
PASS damaged save falls back to the backup: brts.settings, brts.save, brts.save.bak
PASS quality levels change view distance, traffic and detail: [["low",430,22,26309],["medium",650,38,41993],["high",900,55,48137]]
PASS resolution setting changes the drawing size: 640 to 320
PASS settings survive a restart
PASS no page errors
ALL PASSED
```

### touch
```
-- touch
PASS upright phone shows the notice in Bangla
PASS when the browser refuses to turn, the game turns its own picture
PASS controls clear of each other in the turned picture
PASS pedal pressure follows the turned picture: 1.00 at the top, 0.45 at the bottom
PASS turning the phone itself returns to the normal layout
PASS Continue Anyway closes the notice and keeps the upright layout
PASS Go pedal drives: 28 km/h, step 3
PASS wheel and pedal work with two fingers: 0.34 and 0.75
PASS letting go releases both
PASS driving lesson can be finished by touch alone: step 9
PASS touch controls clear of each other at 360x640
PASS touch controls clear of each other at 390x844
PASS touch controls clear of each other at 740x340
PASS touch controls clear of each other at 844x390
PASS touch controls clear of each other at 1180x820
PASS no page errors
ALL PASSED
```

### soak
```
-- soak
PASS three laps of 14 km: geometry and textures do not pile up: [[15,277,23],[21,288,23],[21,289,23]]
PASS no page errors
PASS real frame loop runs without errors
ALL PASSED
```

# Earlier results, version 0.1.0 and 0.1.1

28 December 2026, version 0.1.0. Node 22 and Chromium with software drawing in a cloud Linux container. No real phone, graphics card, controller or listener was involved.

## Summary
| Check | Passed | Failed |
|---|---|---|
| network | 23 | 0 |
| vehicle | 19 | 0 |
| career | 22 | 0 |
| traffic | 9 | 0 |
| browser | 38 | 0 |

## Whole routes with an automatic driver
It uses the same pedals and wheel as the player, keeps to the limit and follows guidance. All ten drives reached their destination and were paid or timed.

| Route | Vehicle | Weather | Minutes (allowed) | Comfort | Collisions |
|---|---|---|---|---|---|
| Dhaka to Mawa | coach | clear | 7.6 (6.0) | 93% | 1 |
| Mawa to Shariatpur | minibus | light rain | 7.6 (8.0) | 86% | 0 |
| Khulna to Fakirhat | truck | fog | 3.9 (5.0) | 96% | 0 |
| Barishal to Patuakhali | AC coach | storm | 7.4 (8.5) | 97% | 0 |
| Shariatpur to Madaripur | coach | clear | 5.0 (5.0) | 98% | 0 |
| Bhanga to Faridpur | minibus | heavy rain | 6.1 (6.0) | 93% | 1, and one return to road after being stuck |
| Gopalganj to Tungipara | heavy truck | cloudy | 6.9 (6.1) | 90% | 1 |
| Challenge: Across the Padma | coach | clear | 477 s, bronze | 98% | 0 |
| Challenge: Heavy load to Khulna | truck | fog | 564 s, silver | 100% | 0 |
| Challenge: Village lanes | minibus | cloudy | 1051 s, bronze | 98% | 1 |

The Dhaka night challenge finished in 207 s, 7 s outside bronze, because this driver waited 40 s at the terminal gate. An earlier run took 124 s with one collision. Allowed times were raised by about 50 seconds after these job drives.

## Not tested
Real-device frame rate, sound by ear, game controller, play sessions longer than about 35 game minutes, other browsers.

## Full output
```
PASS all 35 nodes connected
INFO total road km 70.9 edges 43 canals 29 sites 57 build ms 292
PASS max grade 6.1% at MAW-JAJ@318
PASS min curve radius 197 m at GAU-KOT@959
PASS Dhaka: terminal D0-D1@77 depot D3-D0@165
PASS Keraniganj: terminal D0-KER@698 depot KER-SRN@56
PASS Mawa: terminal SRN-MAW@529 depot SRN-MAW@613
PASS Bhanga: terminal BHA-FAR@57 depot JAJ-BHA@2883
PASS Faridpur: terminal BHA-FAR@3180 depot FAR-FA1@56
PASS Tekerhat: terminal BHA-TEK@2162 depot TEK-GOP@52
PASS Madaripur: terminal SHA-MAD@1506 depot MAD-MOS@56
PASS Shariatpur: terminal JAJ-SHA@2425 depot SHA-MAD@56
PASS Gaurnadi: terminal MOS-GAU@2469 depot GAU-KOT@52
PASS Barishal: terminal BAR-BA3@54 depot BAR-BA1@55
PASS Bakerganj: terminal BA3-BAK@1490 depot BAK-PAT@56
PASS Patuakhali: terminal BAK-PAT@2426 depot PAT-PA1@53
PASS Bhatiapara: terminal BHA-BHT@3875 depot FA2-BHT@4944
PASS Gopalganj: terminal BHT-GOP@3162 depot TUN-GOP@1342
PASS Tungipara: terminal TUN-GOP@58 depot KOT-TUN@1319
PASS Kotalipara: terminal GAU-KOT@2847 depot KOT-TUN@56
PASS Fakirhat: terminal GOP-FAK@3130 depot FAK-KHU@56
PASS Khulna: terminal KH3-KHU@58 depot FAK-KHU@2094
INFO river Padma crossed by MAW-JAJ:798±330 top 9.5
INFO river Buriganga crossed by D0-KER:403±36 top 6.0
INFO river Dhaleshwari crossed by KER-SRN:1079±53 top 6.0
INFO river Arial Khan crossed by JAJ-BHA:1555±50 top 6.0, SHA-MAD:1191±45 top 6.0
INFO river Kumar crossed by BHA-TEK:1260±30 top 4.5, BHA-BHT:1070±32 top 4.5
INFO river Madhumati crossed by GOP-FAK:1523±59 top 6.5
INFO river Sandhya crossed by GAU-BAR:1706±44 top 6.0
INFO river Kirtankhola crossed by BA3-BAK:636±84 top 6.5
INFO river Payra crossed by BAK-PAT:1282±87 top 8.0
INFO river Rupsha crossed by FAK-KHU:1488±54 top 7.0
PASS no road overlaps outside junctions: 0
PASS every water crossing is bridged, terrain below road: 0
ALL PASSED

PASS minibus load 0: 0-60 18.7s, top 84 km/h (gear 5), 60-0 21.1 m
PASS minibus load 1: 0-60 24.7s, top 83 km/h (gear 5), 60-0 23.9 m
PASS coach load 0: 0-60 15.5s, top 101 km/h (gear 6), 60-0 22.0 m
PASS coach load 1: 0-60 19.6s, top 101 km/h (gear 6), 60-0 24.4 m
PASS truck load 0: 0-60 12.1s, top 84 km/h (gear 6), 60-0 23.0 m
PASS truck load 1: 0-60 31.2s, top 83 km/h (gear 6), 60-0 33.0 m
PASS coachac load 0: 0-60 11.8s, top 107 km/h (gear 6), 60-0 20.2 m
PASS coachac load 1: 0-60 13.9s, top 107 km/h (gear 6), 60-0 21.8 m
PASS truckhd load 0: 0-60 9.4s, top 88 km/h (gear 6), 60-0 21.0 m
PASS truckhd load 1: 0-60 24.9s, top 87 km/h (gear 6), 60-0 31.0 m
PASS wet braking longer: dry 23.1 wet 27.8
PASS coach turning circle 13.0 m (centre of mass)
PASS 80 km/h slalom stays controlled, max slip ratio 0.06
PASS reverse -13.3 km/h
PASS idle creep 2.9 km/h
PASS parking brake holds
PASS pole contact normal pushes vehicle back
PASS impact speed 10.0, after -1.20
PASS engine dies when fuel runs out
ALL PASSED

PASS no save gives null
PASS save writes
PASS reload returns latest
PASS corrupt save falls back to backup
PASS both corrupt gives null, no crash
PASS version 1 save migrates
PASS newer save version refused
PASS blocked storage handled
PASS 216 jobs valid, pay 800 to 19450 taka
PASS DHA to BAR: 19.7 km via Dhaka city, N8, toll true
PASS DHA to KHU: 21.5 km via Dhaka city, N8, R850, N805, N7, Khulna, toll true
PASS DHA to PAT: 24.3 km via Dhaka city, N8, toll true
PASS FAR to KHU: 15.8 km via N804, N8, R850, N805, N7, Khulna, toll false
PASS SHA to GOP: 8.8 km via Shariatpur link, R860, N8, R850, N805, toll false
PASS BAR to DHA: 19.7 km via N8, Dhaka city, toll true
PASS boarding waits for the door
PASS passengers board: 21
PASS paid once: 6700+800, reputation 5.5, stops 2
PASS cannot buy without cash or reputation
PASS buy once
PASS repair costs 11250
PASS upgrade applies
ALL PASSED

PASS Jatrabari: cars 60, mean 14 km/h, overlap share 0.12% (bus/turn/1 rickshaw/road/2 D3-D0 d=0.2), stuck removed 9, passes 44, longest wait 124s, turning 1234, 0.44 ms/step
PASS Gulistan: cars 60, mean 12 km/h, overlap share 0.08% (micro/road/0 micro/road/1 D3-D0 d=0.2), stuck removed 10, passes 39, longest wait 109s, turning 793, 0.33 ms/step
PASS Bhanga: cars 60, mean 17 km/h, overlap share 0.01% (rickshaw/turn/1 bus/turn/0 BHA-BHT d=1.9), stuck removed 10, passes 29, longest wait 130s, turning 757, 0.23 ms/step
PASS Barishal: cars 60, mean 16 km/h, overlap share 0.03% (moto/turn/2 easybike/turn/2 BAR-BA3 d=0.3), stuck removed 5, passes 4, longest wait 45s, turning 2587, 0.27 ms/step
PASS Gopalganj: cars 60, mean 16 km/h, overlap share 0.04% (car/turn/0 car/turn/0 GOP-FAK d=0.2), stuck removed 1, passes 1, longest wait 108s, turning 1006, 0.22 ms/step
PASS Mostafapur: cars 60, mean 19 km/h, overlap share 0.23% (truck/turn/0 truck/turn/0 MOS-GAU d=2.6), stuck removed 9, passes 6, longest wait 87s, turning 1150, 0.17 ms/step
PASS Kotalipara: cars 60, mean 11 km/h, overlap share 0.70% (easybike/road/0 cng/road/0 GAU-KOT d=0.2), stuck removed 0, passes 29, longest wait 10s, turning 1005, 0.22 ms/step
PASS Khulna: cars 60, mean 15 km/h, overlap share 0.04% (rickshaw/road/2 local/turn/1 KHU-KH1 d=0.2), stuck removed 7, passes 12, longest wait 109s, turning 2007, 0.25 ms/step
PASS Jajira: cars 60, mean 19 km/h, overlap share 0.07% (car/road/0 bus/road/1 MAW-JAJ d=0.2), stuck removed 8, passes 89, longest wait 117s, turning 898, 0.17 ms/step
ALL PASSED
-- desktop
PASS free drive screen opens
PASS driving starts from the menu
PASS E starts the engine, P frees the brake
PASS W accelerates: 37 km/h
PASS D steers right
PASS S brakes to a stop
PASS five camera views: chase, cockpit, front, orbit, cabin
PASS headlights key
PASS wipers key
PASS indicator key
PASS doors key
PASS map opens
PASS pause stops the clock
PASS resume
PASS bridge barrier holds the coach and marks the body: furthest 10.1 m of 11.4 m, body -6.8%
PASS no page errors
ALL PASSED
-- save
PASS job board has jobs
PASS job starts
PASS Continue is offered after a restart
PASS position, job, money and passengers come back: {"x":5268.652044267595,"z":-7961.324978702074,"to":"SHA","cash":31234,"c":88,"pax":17,"route":true}
PASS damaged save falls back to the backup: brts.settings, brts.save, brts.save.bak
PASS quality levels change view distance, traffic and detail: [["low",430,22,31938],["medium",650,38,49676],["high",900,55,59139]]
PASS resolution setting changes the drawing size: 640 to 320
PASS settings survive a restart
PASS no page errors
ALL PASSED
-- touch
PASS Go pedal drives: 28 km/h, step 3
PASS wheel and pedal work with two fingers: 0.34 and 0.75
PASS letting go releases both
PASS driving lesson can be finished by touch alone: step 9
PASS touch controls clear of each other at 360x640
PASS touch controls clear of each other at 390x844
PASS touch controls clear of each other at 740x340
PASS touch controls clear of each other at 844x390
PASS touch controls clear of each other at 1180x820
PASS no page errors
ALL PASSED
-- soak
PASS three laps of 14 km: geometry and textures do not pile up: [[19,274,20],[21,279,20],[21,280,20]]
PASS no page errors
PASS real frame loop runs without errors
ALL PASSED
```
