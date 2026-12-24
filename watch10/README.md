# Wall watch 10

Watch 9 with a simpler inside and a calmer face: one alarm, a date in two windows, a month hand and a picture of the season. **CAD prototype: checked by calculation, not yet printed or run.**

![Watch 10 from the front](front.png)

**[Open the simulation](https://lukacslacko.github.io/wall_watch/watch10/)** to run the clock, set it, look inside and watch the date change.

| | |
|---|---|
| Run time | **10.0 h per metre of drop** (896∶1). A full day needs 2.4 m. |
| Main weight | **1.5 kg** to start, 1.8 kg if the swing is small |
| Centre | Hours and minutes |
| Top window | The season, printed on paper. Today is at the small arrow. |
| 12 o'clock | 24 h pointer (noon on top) with sunrise and sunset for Zurich |
| 2 o'clock | Weekday |
| 4 o'clock | Wake alarm, one note a minute |
| Bottom windows | Day of the month. Knows 28, 30 and 31 day months. |
| 8 o'clock | Month |
| 10 o'clock | Moon phase |
| Red weight under the dial | Climbs through each short month and drops when the date jumps |

[Watch 9](../watch9/README.md) is unchanged. Escapement, train, ratchets, sun dial, alarm parts and frames are the same or nearly so.

## What changed

| | Watch 9 | Watch 10 |
|---|---:|---:|
| Printed pieces | 124 | 118 |
| Leap year mechanism | 6 pieces | none, set by hand |
| Rewind alarm | 11 pieces and a brass bar | none |

The leap year saved six pieces: leap_star, leap_spring, leap_stop, mask, index_finger and ring_pawl. The midnight lever, the calendar face, the date pointer and eight posts and brackets went too. The date windows, month hand, season ring and their click use up most of that again, so the total is only six lower.

## Setting

Turn things **clockwise** unless noted. Never turn the hands back past midnight or past the start of an alarm.

| To set | Do this |
|---|---|
| Time | Turn the knob on the minute hand. It clicks once a minute. The date changes at midnight, so you can tell morning from evening. |
| Date, month, season and sun | Turn the knurled ring behind the edge of the dial, **counterclockwise**, one click a day. All four move together. It also turns back. Let it drop past the days that do not exist. |
| **29 February** | The clock shows 1 March. On the real 1 March, turn the ring back one click. Next time in 2028. |
| Weekday | Turn the small knob at 2 o'clock |
| Moon | Turn the slotted hub at 10 o'clock, one click a day. At full moon the bright disc stands in the middle of the window. |
| Summer or winter time | Move the lever at the upper left: up for summer, down for winter. This shifts only the sunrise and sunset. Move the hands by an hour as well, away from midnight. |
| Alarm | Turn the knob of the alarm hand to the time on its 24 h dial, in 15 minute clicks. The dial turns with the day and the small triangle marks the present time. |

Leave the ring, weekday and moon alone between 23:00 and 1:00, while the clock is moving them.

**Stop the alarm** by pushing its handle up. It stays silent and arms itself for the next day. Left alone it rings for about 2 h 20 min.

**Wind** by pulling the two thin cords in the middle: the left one lifts the main weight, the right one the alarm weight.

## Season picture

`seasons.pdf` has two A4 pages with half a year each. Print at 100 % and check that the line measures 100 mm. Cut out both halves and tape or glue them to the season ring, with 1 January at the small notch. To draw your own, keep the ring between 99 and 118 mm radius. The window shows 101.6 to 116.4 mm, and about seven weeks at a time. `tools/seasons.py` makes the picture.

## Print

Files are in `parts/` after `python tools/build.py`, already in print position. 0.2 mm layers, four walls and 25 % infill for the frames, wheels and drums. The largest part is 249.8 mm, so turn the brim off for the frames and pendulum.

You can reuse the **escape_wheel, driver, compound, passing_tongue, return_leaf, pendulum, bob_keeper** you already have, and the watch 8 **hook** and **click**. Holes for fixed 3 mm rods are 3.40 mm, the size that fitted your rod. Turning parts are 3.60 mm.

| Group | Parts (one each unless noted) |
|---|---|
| Frame | base, lower_front, upper_plate, works_plate, dst_hump, wall_spacer ×4, wall_spacer_high ×2 |
| Movement | escape_wheel, driver, compound, third, hook, passing_tongue, return_leaf, pendulum, bob_keeper, rating_clip, ratchet, click, barrel, centre_wheel, clutch_cap, minute_tube |
| Dial works | motion_wheel, hour_wheel, day_wheel, click_ring, sun_wheel, sun_ring, sun_idler, cam_gear, cam_sunrise, cam_sunset, sunrise_arm, sunset_arm, dst_lever |
| Date | year_ring, season_ring, runner ×5, roller ×4, click_arm, date_star, date_fingers, date_idler, ones_disc, tens_disc, month_star, month_wheel, star_springs ×5, week_star, moon_star, moon_disc, moon_spots ×2 |
| Alarm | minute_saw, notch_plate, bump_plate, notch_spindle, lever, latch, stop_rod, anchor_pallets, anchor_arm, strike_wheel, click_mirrored, barrel_mirrored, hammer |
| Spacers | washer_04 ×2, washer_08 ×5, washer_20 ×2, sleeve_star, sleeve_motion ×2, sleeve_pin ×2, sleeve_saw, sleeve_date, cap ×4, collar ×6 |
| Face | dial, numeral_disc, hour_hand, minute_hand, sun_pointer, marker_sunrise, marker_sunset, week_hand ×2, alarm_hand |

The five springs and the two moon spots are each one file with all of them on a plate.

**Two colours:** dial, numeral_disc, ones_disc and tens_disc print face down. Load each with its `_ink` file at the same position and give that the second colour; it is only the first 0.6 mm.

**Supports:** under the two thin tabs of lower_front, the hub of sunset_arm and the nose of the latch. Everything else prints without.

**Try first:** date_star, date_fingers, ones_disc, tens_disc and their springs with the dial, then year_ring with click_arm. These are new and the most sensitive to print quality. Print star_springs flat, in PLA, at 100 % infill.

## Hardware

| Item | Quantity |
|---|---|
| 3 mm brass rod | One metre, cut to 73.5, 70.5, 68.5, 39.5, 32 ×3, 30 ×2, 22, 20, 17, 11 ×2, 10 ×2, 8.4, 8 mm, and lever pegs 18.6 and 12.4 mm |
| 1 mm steel wire | Five 12 mm pins as in watch 8; 28, 17.4, 11, 9.5 and 9 mm for the month and the digit and moon discs; about 15 short pieces to pin stacked parts |
| 8 mm brass rod or tube | 173 mm for the chime |
| M3 × 16 socket head | 10, frames from behind |
| M3 × 8 | 2, joint between the front frames |
| M3 × 6 pan head | 4, axles of the rollers |
| M3 × 35 countersunk | 7 for the works plate, 3 cut to 31 for the dial |
| M3 × 16 countersunk | 2, chime hangers |
| M3 × 12 | 2, pendulum keeper |
| M3 nuts | 26 |
| M6 nuts | 9: four in the bob, one each in the rating clip, sunrise arm, sunset arm, anchor and hammer |
| M10 nuts | 9: four in each cup of click_arm, one in the stop handle |
| Wall screws | 6 × M4 |
| Weights | 1.5 kg, at most 28 mm deep. A 50 × 20 × 190 mm steel bar is right. 100 to 150 g for the alarm. |
| Cord | Thin, low stretch, under 1 mm. A 30 mm washer sits above the main weight. |
| PTFE grease | A little, on the nose of click_arm, the edge of the year ring and the spring noses |

## Assembly

![With the dial removed](works.png)

1. **Back frame.** Lay the base on its back. Fit the steel pins, the 70.5 mm rod and the escapement exactly as in the [watch 8 guide](../watch8/README.md), steps 4 to 6. The 84-tooth wheel (compound) goes in before the 70-tooth one (driver). The third wheel's two dogs point forward. Use four nuts in the bob.
2. **Front frames.** Put two countersunk screws through upper_plate from behind for the chime. Press nuts into its seven rear pockets. Join it to lower_front with the two M3 × 8, then screw both to the base from behind. Check that the escapement runs before going on.
3. **Rods in upper_plate:** 73.5 mm at the centre, 68.5 mm above it, 32 mm for both drums and the anchor, 11 mm for the hammer, 10 mm for the two lever stops with dst_hump. The centre, both drums, the anchor and the hammer each take a 0.8 mm washer.
4. **Drums.** Main cord and pull cord go through the two holes of each barrel and wind in opposite directions. Stack ratchet, click and barrel on the left, strike_wheel, click_mirrored and barrel_mirrored on the right. The main cord leaves on the far left, the alarm cord on the far right.
5. **Centre.** Slip centre_wheel over the notches of minute_tube, glue clutch_cap in front of it and slide it on.
6. **Strike.** Hammer and a collar. Glue the anchor halves together on their pins, with the M6 nut on the left.
7. **Sun.** Glue the 22 mm rod into dst_lever. Pin and glue cam_sunset and cam_sunrise behind cam_gear, small holes in line. On the upper rod: a 2 mm washer, dst_lever, a 2 mm washer, sunrise_arm, sunset_arm. Swing both arms aside, slide the cams onto their rod with a collar in front, then let the arms fall back against them. Gravity holds them there.
8. **Works plate.** Press the five runners and the rods into works_plate: 39.5 mm for the alarm, 30 mm for weekday and moon, 20 mm for motion_wheel, 17 mm for date_idler, 11 mm for the alarm lever, 8.4 mm for click_arm, 8 mm for the latch. The 28 and 17.4 mm steel pins carry the month wheel and the month star. Press nuts into the three pockets behind it. Lower it over the tubes and screw it down with seven M3 × 35.
9. **Alarm.** Push the minute saw through the plate onto the dogs of the third wheel. Glue the pegs into the lever. Pin notch plate, bump plate and spindle together. Fit latch, notch disc and lever with its collar. The notch disc goes on a quarter turn away from its place, so that it clears the latch, and is then turned back. Hook the stop rod on behind the plate and secure it with a collar.
10. **Set everything to midnight, 1 January.**
    1. Put click_arm with its eight nuts on its rod, then month_star with a cap and month_wheel. The small holes in both month wheels face each other.
    2. Turn the minute tube until its flats are upright. Add sun_idler, motion_wheel, the year ring, hour_wheel, day_wheel, sun_ring and sun_wheel, in this order, so that **all flats are upright**. Hold click_arm aside while the ring goes on. The odd peg of the ring, the one not evenly spaced, is just above 2 o'clock. The date finger of day_wheel points at the 25 minute rod. The holes in the cams point at the upper rod.
    3. Turn the minute tube **two hours forward**, which takes the midnight fingers out of the way.
    4. Slide sleeve_saw on the 25 minute rod. Add date_idler with its collar. Pin and glue date_fingers to date_star and slide them on with the hole in front pointing **straight up**, then sleeve_date. One tooth off is one day off.
    5. Put on the weekday star and push season_ring, with its picture on, on the six pegs. It fits one way. The notch for 1 January is on top.
11. **Dial, on the table, face down.** Glue the 9, 11 and 9.5 mm pins into the bosses for ones, tens and moon star. Screw on the rollers so that they turn freely. Drop in the moon disc, then ones, tens and moon star, each with a cap glued to the end of its pin. Bend each spring aside as you plug it in, with a drop of glue on the pegs. Every disc must now snap from step to step and otherwise turn at a breath. Turn the discs until the windows show **1** alone.
12. **Dial, on the clock.** Lower it straight on. When it stops, turn the moon hub and the weekday tube a little until each spring drops in. Never press. Screw it on and add the numeral disc.
13. **Hands.** Sun pointer first, then the sunset and the sunrise marker, the hour hand and the minute hand, then the small ones. They fit two ways round; choose the one that shows 2:00 and January. Put a collar on the alarm rod. Hang the bar from thread at the two screws. Mount the clock on six screws, with the short spacers on the base and the long ones at the top.
14. **Try the year.** Turn the ring by hand from January to December and watch the windows and the month hand. After 28 February, and after the 30th of April, June, September and November, it must slide to the 1st by itself once you are past the click.

**Regulate** with the clip on the pendulum rod. Start 190 mm below the pivot. Up is faster, down is slower, about 13 s a day per millimetre.

## Know before you build

- **Nothing here except the escapement and ratchet has been tried in plastic.** Friction is an estimate, and the 1.5 kg follows from it. Start with the dial off, let the bare movement run, then add one function at a time.
- **The month end is the delicate moment.** Eight nuts have to pull the ring, both digit discs and the month hand along. By calculation they have at least 3.6 times the force they need at normal friction and 2.4 times with sticky plastic. If the ring stops halfway, grease the edge and check that every disc spins freely. If it runs past the 1st, turn it back by hand and use less grease.
- The digits may stand up to 7° off centre in their windows if the arbors sit 0.2 mm out of place.
- The date changes between about 23:50 and 0:20, not in an instant. The weekday hand takes from about 23:10 to 0:50. On the last night of a short month the windows first pass through the days that do not exist, held back by the finger, and the ring drops to the 1st at about 0:18.
- Sunrise and sunset are right to about 2 minutes on average and 8 at worst. Print play adds to that.
- The moon falls behind by a day about every 10 years.

[Calculations and checks](engineering.md)

## Change and check

`watch10.scad` opens the whole clock. Date, time, weekday, moon, alarm and lever are in the Customizer, as are switches to hide the dial, works or frames. From this directory:

```sh
python -m pip install numpy scipy trimesh manifold3d shapely matplotlib pillow
python tools/build.py      # export and check all parts, write print.zip
python tools/test.py       # all checks, about a minute and a half
python tools/weight.py     # weight and amplitude
python tools/sun.py        # new sun cams, for example for another town
python tools/seasons.py    # season picture
python tools/render.py     # the two pictures on this page
```

## Simulation

`viewer/` makes one offline web page of the running clock, with every printed piece at its real shape and place. It shares its renderer, room light and geometry packing with the [Watch 9 viewer](../watch9/README.md).

```sh
python viewer/pack.py                   # exports the pieces, measures their motion, writes data.bin.gz
node viewer/test.mjs                    # runs the simulated clock against the real calendar
python viewer/build.py node_modules     # needs three 0.187 and esbuild, writes dist/index.html
```

The motion of the date wheel, digits, springs, weighted click and strike is measured on the real shapes. It is not a force simulation: it does not show friction, wear or a part that is too stiff.
