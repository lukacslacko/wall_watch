# Watch 9: calculations and checks

## Train

70/14 × 84/14 × 98/14 × 64/15 = **896 turns of the escape wheel per turn of the drum**. The drum advances 177.5 mm of cord a turn. The minute hand runs from the 64-tooth winding wheel through 36 teeth and is exact when the pendulum takes 3600 / (504 × 7) = **1.0204 s** per cycle. That gives 10.02 h per metre.

The 25-minute arbor carries a 25-tooth saw, which is the once-a-minute signal.

## Weight

`tools/weight.py` integrates the pendulum with the tested escapement geometry. It fails when the swing drops below the 23° the passing tongue needs. Friction, drag and efficiency are assumed, with 3 % for the dial and 12 % more while an alarm rings.

| Assumption | Least weight | Swing at 1.5 kg | 1.5 kg, ringing | 1.8 kg, ringing |
|---|---:|---:|---:|---:|
| low friction | 0.66 kg | 31.4° | 29.7° | 32.1° |
| likely | 1.01 kg | 27.2° | 25.7° | 28.0° |
| likely, worse | 1.23 kg | 25.1° | 23.7° | 25.8° |
| high friction | 1.50 kg | 23.1° | stops | 23.7° |

With four nuts in the bob the period is 1.0206 s with the clip at 190 mm, 1.0166 s at 140 mm and 1.0260 s at 225 mm.

At 1.5 kg the most loaded mesh, 64 to 15 teeth, carries about 10 N, or roughly 6 MPa at the tooth root of a 4.2 mm wide PLA gear.

## Alarm

One hour on a 24 h alarm dial is 15°. When a notch comes round, its lever drops onto the minute saw and rocks 4.2° each minute. That turns the anchor by about 9°, and a 36-tooth strike wheel passes one tooth. One metre of alarm cord gives about 200 strikes. The rewind lever sounds the low bar. The high hammer is held up by the wake stop rod and falls only while the wake alarm is on.

## Calendar

The ring has 366 steps. A lever lifted by a snail for 24 h drops at midnight. It carries two separate blades. The rear one pushes the ordinary teeth, and a fixed mask lets it take only the last step. The front one swings back 2.6 steps and meets nothing but the inward tooth of the leap star, which stands there at the end of February in three years out of four and gives two steps. A fixed finger turns the star 70° each October and a snap spring completes the quarter turn.

## Weekday

The finger on the rewind day wheel pushes the large star past the half way point. A 41 mm blade then presses a round nose into the next valley of the small star in front of it. The flanks of that star slope 35° everywhere, so the nose slides down them up to a friction of 0.7. The blade runs at a tangent and trails the usual, clockwise turn. `tools/week_test.py` bends the exported shapes against each other, with PLA at 2800 N/mm² and friction on the nose and the rod.

## Sun

Two cams turn once a year and hold sunrise and sunset for Zurich. The lever moves them 15° round the 24 h axis. The cam profiles include the small roll this causes. Read back from the finished outlines, the error is at most 7.4 min (rms 1.6) for sunrise and 5.4 min (rms 2.1) for sunset.

## Checks

`tools/test.py` works on the exported solids.

| Check | Result |
|---|---|
| Every part is one closed solid, lies on the bed and fits 256 mm | 95 parts pass |
| Collisions between all installed pieces in six states: day, night, each alarm, both alarms, 28 February | none, apart from the working contacts it lists |
| Backlash of all 12 gear pairs, rolled through a tooth | 0.16 to 0.30 mm, even both ways |
| Alarm: start time, saw stroke, anchor, silence, latch, release | starts within 1 min, one tooth a minute on both sides |
| Midnight push on 27, 28 and 29 February, common and leap | right number of days in all six cases, each about a quarter day past the holding pawl |
| Daily push of the moon | 1.3 teeth, the holding pawl lets it settle at 1 |
| Yearly turn of the leap star | finger alone gives 70°, the spring takes over from 45° |
| Eight years of dates | right with the lifted nose off by −1.1 to +0.6 mm |
| Assembly in the order of the README, every part slid on from the front | nothing blocks |
| Weekday step | the finger pushes the star 37° of 51°, the spring does the rest |
| Weekday spring | bends 1.2 to 3.8 mm with 0.1 to 0.4 N, 0.6 % strain at the root. It has 2.2 times the torque it needs at a friction of 0.35, 4 times at 0.25 |

**Not covered:** spring forces of the date and moon detents, pawl blade and clicks, friction in the dial works, creep of PLA under load, the sound of the bars, fitting the stop rods, cords and bars, which go in from the side, and anything that depends on print quality.
