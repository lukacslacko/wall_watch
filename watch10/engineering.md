# Watch 10: calculations and checks

Train, weight, escapement and sun dial are those of [Watch 9](../watch9/engineering.md): 896∶1, 10.02 h per metre, 1.0204 s per pendulum cycle. This page covers what is new. Everything is calculated from the CAD shapes. **Nothing has been printed.**

## Date

One **date wheel** on the 25 minute rod turns once a month in 31 steps. A finger on the alarm day wheel pushes it one step at midnight, between about 23:50 and 0:20. It carries everything else along:

| Driven | How | Moves |
|---|---|---|
| Ones disc, 0 to 9 | 30 fingers on the date wheel, a 10-arm star | at every step except from the 31st to the 1st |
| Tens disc, blank 1 2 3 twice | 4 fingers, an 8-arm star | 9→10, 19→20, 29→30, 31→1 |
| Month hand | 1 finger, a 12-arm star, 43∶43 teeth | 31→1 |
| Year ring | gears, 12∶1 | with the date wheel |

The ones disc stays at 1 from the 31st to the 1st. That is why ten plain digits are enough and no double jumps are needed.

The **year ring** has 12 × 31 = 372 places. It carries the season picture and turns the sun cams, so one setting covers date, month, season and sun. A separate 365.25 day drive for the sun would have needed a second setting and more wheels.

## Short months

Each month has 31 places on the ring, so five months have places that do not exist. The edge of the ring is a track for a lever with eight M10 nuts. In an ordinary notch the lever only holds the ring. Through a short month the track climbs, and behind the last real day it falls steeply across the missing places. When the finger pushes past the 28th or 30th, the weight takes over and slides the ring to the 1st. The notch waiting there is steeper than the others (40°, and 52° for 1 March after the longest drop, instead of 35°), so the ring stops in it.

The ring then has to turn the date wheel, both digit discs and the month hand. Torque available divided by torque needed:

| Friction | Finger, largest force | At the minute hand | Slide to 1 May | Slide to 1 March |
|---:|---:|---:|---:|---:|
| 0.15 | 2.9 N | 5.4 Nmm | 8.1 | 5.9 |
| 0.25 | 3.9 N | 7.1 Nmm | 5.1 | 3.6 |
| 0.35 | 5.1 N | 9.3 Nmm | 3.4 | 2.4 |

The minute hand has about 230 Nmm to give at 1.5 kg.

`tools/slide_test.py` follows the drop itself, with the masses of all moving parts, friction and bounce. The ring reaches the 1st in about 0.04 s in a 30 day month and 0.12 s in February, at up to 0.1 m/s along the rim, and overshoots by at most 0.1 step. Only on 1 March, with almost no friction (0.05) and a contact that gives back 85 % of the speed, does it stop between two days. Greased plastic should be far from that.

**Why there is no extra weight that pulls the ring.** It would need winding only every year or two and would help the ring to start. But it also pulls on after the 1st. In the simulation even 20 g could make the ring outrun the lever at low friction and run several days past 1 March. A heavier lever helps only where help is needed, and the main weight lifts it again during the month.

## Leap year

There is no mechanism. On 29 February the clock shows 1 March, and a day later the ring is turned back one click. The sun cams are off by one day for that day only.

## Springs

Five blades in the back of the dial press rounded noses into stars with 35° flanks. The finger brings each star most of the way and the spring settles it. PLA at 2800 N/mm².

| Spring | Force | Strain at the root | Torque reserve at friction 0.25 | at 0.35 |
|---|---:|---:|---:|---:|
| Weekday | 0.11 to 0.36 N | 0.60 % | 4.1 | 2.3 |
| Ones | 0.04 to 0.05 N | 0.55 % | 3.9 | 2.1 |
| Tens | 0.03 to 0.05 N | 0.52 % | 3.3 | 1.8 |
| Month | 0.04 to 0.05 N | 0.46 % | 2.8 | 1.6 |
| Moon | 0.08 to 0.15 N | 0.67 % | 6.9 | 3.7 |

The date springs are this weak because the falling weight has to move them. The discs therefore run on 1 mm pins and must spin freely.

## Moon and sun

The moon disc shows two moons and turns once in 59.077 days, against 59.061 for two real lunations. It falls behind by a day in about 10 years.

The sun cams were computed again for 372 places. Read back from the finished outlines, the error is at most 7.5 min (rms 1.7) for sunrise and 5.2 min (rms 2.2) for sunset.

## Checks

`tools/test.py` works on the exported solids.

| Check | Result |
|---|---|
| Every part is one closed solid, lies on the bed and fits 256 mm | 89 part files pass |
| Collisions between all installed pieces in six states | none, apart from the working contacts it lists |
| Every midnight of a common year | 12 of 12 months right, digits within 3° |
| 28 February and 30 April with an arbor 0.2 mm off, a finger 0.25 mm long or short, or the nose 0.3 mm high or low | always the right date, digits within 7° |
| Ring turned by hand through the year, forward and back | every date right |
| Forces of finger and click | table above. The torque of the click agrees with its virtual work |
| Drop to 1 May and 1 March, 30 combinations of friction 0.05 to 0.35 and bounce | rests on the 1st, except in the one case above |
| Five springs | table above |
| Backlash of all 15 gear pairs, rolled through a tooth | 0.16 to 0.30 mm, even both ways |
| Alarm: start time, saw stroke, anchor, silence, latch, release | starts within 1 min, one tooth a minute |
| Assembly in the exact order of the README, every part slid on from the front | nothing blocks |

The heads of the four roller screws were checked separately in the same six states and touch nothing.

**Not covered:** real friction, creep of the springs and of PLA under load, how loud the drop is, how bouncy the real contact is, the sound of the bar, fitting stop rod, cords and bar, which go in from the side, and anything that depends on print quality.
