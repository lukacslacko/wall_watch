# Wall watch 9

A wall clock around the tested escapement and winding ratchet of watch 7 and 8, with a real dial. **CAD prototype: checked by calculation, not yet printed or run.**

![Watch 9 from the front](front.png)

| | |
|---|---|
| Run time | **10.0 h per metre of drop** (896∶1). A full day needs 2.4 m. |
| Main weight | **1.5 kg** to start, 1.8 kg if the swing is small |
| Centre | Hours and minutes |
| 12 o'clock | 24 h pointer (noon on top) with sunrise and sunset for Zurich |
| 10 o'clock | Weekday |
| 2 o'clock | Moon phase |
| 4 o'clock | Wake alarm: two notes, once a minute |
| 8 o'clock | Rewind alarm: one low note, once a minute until you wind the clock |
| Outer ring | Month and date, read at the red mark. Knows 30 and 31 day months and leap years. |

Watch 7 and 8 are unchanged. The old table stand does not fit; this one hangs on the wall.

## Setting

Turn things **clockwise** unless noted. Never turn the hands back past midnight or past the start of an alarm.

| To set | Do this |
|---|---|
| Time | Turn the knob on the minute hand. It clicks once a minute. The date changes at midnight, so you can tell morning from evening. |
| Day of the year | Turn the outer ring **counterclockwise**, one click a day |
| Leap year | Once only: turn the slot in the small red disc on the ring, counterclockwise. For a next February in 2028 it points at the centre of the dial. Each later year is a quarter turn further, so for 2027 it is three quarters past the centre. After that it turns itself every October. |
| Weekday | Turn the small knob at 10 o'clock |
| Moon | Turn the slotted hub at 2 o'clock, one click a day. At full moon the bright disc stands in the middle of the window. |
| Summer or winter time | Move the lever at the upper left: up for summer, down for winter. This shifts only the sunrise and sunset. Move the hands by an hour as well, away from midnight. |
| Alarms | Turn the knob of each alarm hand to the time on its 24 h dial, in 15 minute clicks. The dial turns with the day and the small triangle marks the present time. |

**Stop an alarm** by pushing its handle up, blue for rewind and red for wake. It stays silent and arms itself for the next day. The rewind alarm also stops by itself when the main weight reaches the top. Left alone, the wake alarm rings for 2 h and the rewind alarm for 3 h. To switch both off for longer, unhook the alarm weight.

**Wind** by pulling the two thin cords in the middle: the left one lifts the main weight, the right one the alarm weight.

## Print

Files are in `parts/` after `python tools/build.py`, already in print position. 0.2 mm layers, four walls and 25 % infill for the frames, wheels and drums. The largest part is 249.8 mm, so turn the brim off for the frames, calendar face and pendulum.

You can reuse the **escape_wheel, driver, compound, passing_tongue, return_leaf, pendulum, bob_keeper** you already have, and the watch 8 **hook** and **click**. Holes for fixed 3 mm rods are 3.40 mm, the size that fitted your rod. Turning parts are 3.60 mm.

| Group | Parts (one each unless noted) |
|---|---|
| Frame | base, lower_front, upper_plate, works_plate, cock, dst_hump, post_low ×2, post_mid ×2, post_high ×2, mark_post, calendar_mark, wall_spacer ×4, wall_spacer_high ×2 |
| Movement | escape_wheel, driver, compound, third, hook, passing_tongue, return_leaf, pendulum, bob_keeper, rating_clip, ratchet, click, barrel, centre_wheel, clutch_cap, minute_tube |
| Dial works | motion_wheel, hour_wheel, day_wheel_wake, day_wheel_rewind, click_ring ×2, sun_wheel, sun_ring, sun_idler, cam_gear, cam_sunrise, cam_sunset, sunrise_arm, sunset_arm, dst_lever |
| Calendar | year_ring, runner ×5, leap_star, leap_spring, leap_stop, midnight_lever, ring_pawl, mask, index_finger, detents (three on one plate), week_star, moon_disc, moon_spots |
| Alarm | minute_saw, notch_plate_wake, notch_plate_rewind, bump_plate_wake, bump_plate_rewind, notch_spindle ×2, lever_wake, lever_rewind, latch_wake, latch_rewind, stop_rod_wake, stop_rod_rewind, anchor_pallets, anchor_arms, strike_wheel, click_mirrored, barrel_mirrored, hammer_low, hammer_high |
| Spacers | washer_04 ×3, washer_08 ×5, washer_20 ×2, sleeve_star ×2, sleeve_motion, collar ×8 |
| Face | dial, calendar_face, numeral_disc ×2, hour_hand, minute_hand, sun_pointer, marker_sunrise, marker_sunset, week_hand, hand_wake, hand_rewind |

**Two colours:** dial, calendar_face and numeral_disc print face down. Load each with its `_ink` file at the same position and give that the second colour; it is only the first 0.6 mm.

**Supports:** under the two thin tabs of lower_front, the hub of sunset_arm and the nose of both latches. Everything else prints without.

**Try first:** strike_wheel with anchor_pallets, and midnight_lever and ring_pawl with year_ring, mask and leap_star. Print the leap star and its two springs with a 0.1 mm layer if you can. These are new, small and the most sensitive to print quality.

## Hardware

| Item | Quantity |
|---|---|
| 3 mm brass rod | One metre, cut to 70, 65, 52.5, 36 ×2, 32 ×3, 26 ×2, 22, 20, 11 ×2, 10 ×2, 8 ×3 mm, and lever pegs 18.6, 16, 12.4 and 9.8 mm |
| 1 mm steel wire | Five 12 mm pins as in watch 8, plus about 20 short pieces to pin stacked parts |
| 8 mm brass rod or tube | 173 and 200 mm for the chime, a fourth apart |
| M3 × 16 socket head | 10, frames from behind |
| M3 × 8 | 3: two for the joint between the front frames, one for the red date pointer |
| M3 × 35 countersunk, and one M3 × 40 | 6 + 1, works plate. The long one goes through the foot of mark_post. |
| M3 × 30 countersunk, cut to 28 | 4, dial |
| M3 × 16 countersunk | 4, chime hangers |
| M3 × 12 | 2, pendulum keeper |
| M3 nuts | 29 |
| M6 nuts | 10: four in the bob, one each in the rating clip, sunrise arm, sunset arm, anchor and both hammers |
| M10 nuts | 2, in the stop handles |
| Wall screws | 6 × M4 |
| Weights | 1.5 kg, at most 28 mm deep. A 50 × 20 × 190 mm steel bar is right. 100 to 150 g for the alarm. |
| Cord | Thin, low stretch, under 1 mm. A 30 mm washer sits above the main weight. |
| Elastic | One very light loop for the midnight lever |

## Simulation

**[Open the simulation](https://lukacslacko.github.io/wall_watch/watch9/)**. `viewer/` makes this one offline web page of the running clock, with every printed piece at its real shape and place.

```
python viewer/pack.py              # pieces and motion from the CAD files, needs OpenSCAD
python viewer/build.py node_modules   # viewer/dist/index.html, needs three 0.187 and esbuild
```

- **Time** runs from a tenth of real speed to 30 days per second. "Watch a moment" jumps to midnight, the end of February, the alarms and more.
- **Set the clock** in the panel, or drag the hands, date ring, moon and alarm hands on the clock itself. Click the summer time lever, the stop handles and the weights.
- **Pieces** can each be shown, made transparent, highlighted or hidden, alone or by group.
- **View** has fixed cameras, four kinds of light, a brass and steel finish, and a slider that takes the clock apart.

The motion of the escapement, strike, weekday, springs and pawls is measured on the real shapes by `viewer/motion.py`. It is not a force simulation: it does not show friction, wear or a part that is too stiff. The room light was baked once with `viewer/room.py` (Blender) into `viewer/room.bin.gz`.

## Assembly

![With the dial removed](works.png)

1. **Back frame.** Lay the base on its back. Fit the steel pins, the 52.5 mm rod and the escapement exactly as in the [watch 8 guide](../watch8/README.md), steps 4 to 6. The third wheel's two dogs point forward. Use four nuts in the bob.
2. **Front frames.** Put four countersunk screws through upper_plate from behind for the chime. Press nuts into its seven rear pockets. Join it to lower_front with the two M3 × 8, then screw both to the base from behind. Check that the escapement runs before going on.
3. **Rods in upper_plate:** 70 mm at the centre, 65 mm above it, 32 mm for both drums and the anchor, 11 mm for the hammers, 10 mm for the two lever stops with dst_hump. The centre, both drums, the anchor and the hammers each take a 0.8 mm washer.
4. **Drums.** Main cord and pull cord go through the two holes of each barrel and wind in opposite directions. Stack ratchet, click and barrel on the left, strike_wheel, click_mirrored and barrel_mirrored on the right. The main cord leaves on the far left, the alarm cord on the far right.
5. **Centre.** Slip centre_wheel over the notches of minute_tube, glue clutch_cap in front of it and slide it on.
6. **Strike.** Hammer_low, hammer_high and a collar. Glue the anchor halves together on their pins, with its M6 nut on the left.
7. **Sun.** Glue the 22 mm rod into dst_lever. Pin and glue cam_sunset and cam_sunrise behind cam_gear, small holes in line. On the upper rod: a 2 mm washer, dst_lever, a 2 mm washer, sunrise_arm, sunset_arm. Swing both arms aside, slide the cams onto their rod with a collar in front, then let the arms fall back against them. Gravity holds them there.
8. **Works plate.** Press the five runners and the remaining rods into works_plate, and nuts into the pockets behind it. Lower it over the tubes and screw it down with six M3 × 35. The top hole stays open until step 10.
9. **Alarm.** Push the minute saw through the plate onto the dogs of the third wheel. Glue the pegs into the levers. Pin notch plate, bump plate and spindle of each alarm together. Then fit, in this order: lever_rewind, both latches, both notch discs, lever_wake and its collar. The wake disc goes on a quarter turn away from its place, so that it clears its latch, and is then turned back. Hook the stop rods on behind the plate and secure them with collars. Screw the cock over the minute saw between the two short posts on each side.
10. **Set everything to midnight, 1 January.** Turn the minute tube until its flats are upright. Then add sun_idler, motion_wheel, the year ring, hour_wheel, the two day wheels, sun_ring and sun_wheel, in this order, so that **all flats are upright**. The finger of day_wheel_rewind points straight up. The steep edge of the snail on day_wheel_wake is just left of the top. The holes in the cams point at the upper rod. The star pocket of the year ring is just before 5 o'clock. Screw mark_post down with the M3 × 40. Now turn the minute tube **two hours forward**, which takes the midnight finger away from the weekday star, and put on weekday star, moon disc and leap star.
11. **Dial, on the table, face down.** Glue leap_spring into its pocket behind the calendar face and plug in leap_stop, so the star snaps from quarter to quarter and turns only counterclockwise. Lay the calendar face over the dial. It is held there by what comes next: plug mask, index finger and the three detents into the dial. Pin and glue ring_pawl behind the thin blade of the midnight lever; the two blades must move separately. Glue an 8 mm rod into the boss at 3 o'clock, put the lever on it with a collar behind, and hook the elastic from the lever to the peg on the dial.
12. **Dial, on the clock.** Lower it straight on, with the calendar face at 1 January. When it stops, turn the calendar face, the moon hub and the weekday tube a little until each spring drops in. Never press. Screw it on and add the numeral discs.
13. **Hands.** They fit two ways round; choose the one that shows 2:00. Put a collar on each alarm rod and screw the red pointer to mark_post. Hang the bars from thread at the four screws. Mount the clock on six screws, with the short spacers on the base and the long ones at the top.

**Regulate** with the clip on the pendulum rod. Start 190 mm below the pivot. Up is faster, down is slower, about 13 s a day per millimetre.

## Know before you build

- **Nothing here except the escapement and ratchet has been tried in plastic.** Friction is an estimate, and the 1.5 kg follows from it. Start with the dial off, let the bare movement run, then add one function at a time.
- The load is about twice what was planned for watch 8. Watch the drums and rods during the first days.
- Sunrise and sunset are right to about 2 minutes on average and 7 at worst. Print play adds to that.
- The moon gains a day about every 2½ years. The calendar is right until 2100.

[Calculations and checks](engineering.md)

## Change and check

`watch9.scad` opens the whole clock. Date, time, weekday, moon, alarms and lever are in the Customizer, as are switches to hide the dial, works or frames. From this directory:

```sh
python -m pip install numpy scipy trimesh manifold3d shapely
python tools/build.py      # export and check all parts, write print.zip
python tools/test.py       # all checks, about 25 s
python tools/weight.py     # weight and amplitude
python tools/sun.py        # new sun cams, for example for another town
```
