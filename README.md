# Wall watch

A weight-driven, 3D-printed pendulum movement with a seven-tooth escape wheel. One turn of the winding drum gives **210 escape-wheel turns** through three meshes, 98/14 × 84/14 × 70/14. The watch7 movement has been printed and run in PLA on a Bambu Lab P1S. The hook guides and mounts below have been checked in CAD and still need a physical fit test.

## Add a hook guide to an assembled watch7

Print **one [hook clip](print/hook_clip.stl)** in its supplied orientation, flat front face on the bed, at 0.2 mm layer height. It fits from the front with the cover, drum and axles in place.

1. Support the driving weight and stop the pendulum. Locate the 4 mm round banking pin immediately beside the hook tip. The clip fits the **sloping top beam** directly above it.
2. Face the two jaws and the small round boss toward the mechanism, with the lip pointing down. Align the boss with the centre of the exposed end of the banking pin. Press the jaws straight onto the beam until the bridge seats against the cover and the boss rests on the pin.
3. Lift the hook gently and release it. It should move freely back to the pin, with the lip limiting forward tilt at the locking tip. Advance the escapement by hand before letting the weight take up the thread.

The guide has 0.40 mm clearance from the nominal hook face, or 0.20 mm with the hook at the forward end of its designed axial travel. The jaw opening is 5.88 mm on a 6 mm beam. For a different fit, adjust `clip_grip` (larger grips tighter) or `guide_gap` in OpenSCAD and reprint just the clip. A new [cover](print/cover.stl) has the same lip and boss moulded into it and needs no clip.

![Clip installation, front view and section](docs/hook-clip.png)

## Wall mounting

Print **four [wall spacers](print/wall_spacer.stl)**. Each is 8 mm tall, 14 mm in diameter and bored 4.5 mm. Fit one behind each of the four mounting eyes, on the existing 231 × 143 mm hole pattern. The six spacers between the two plates are separate parts.

Measure the largest protrusion of a screw end or locknut from the back of your assembled base. If it reaches 8 mm, increase `wall_spacing` to give it clearance. Select wall screws and anchors for your backing, allowing for the 5 mm base eye plus the chosen spacer height.

## Table-edge stand

| Print | Quantity |
| --- | ---: |
| [Left L](print/stand_left.stl) | 1 |
| [Right L](print/stand_right.stl) | 1 |
| [Crossbar](print/stand_crossbar.stl) | 2 |

The feet extend 205 mm behind the mounting face. Each upright bolts directly to the two watch eyes on its side. The front and rear crossbars sit in rebates in the feet, with two screws per joint. The assembled stand is 251 mm wide. Centre the **249.4 mm crossbar** on the P1S bed with brim off. Print both L pieces on the supplied broad outside faces.

![Table stand, seen from the watch side](docs/table-stand.png)

1. Seat a crossbar at the front and another at the rear. Fit **eight M3 × 16 socket-head screws** from above and eight M3 DIN 985 locknuts in the hex pockets underneath. Check the screw ends and nuts sit above the tabletop, and that the screw heads are below the book-bearing surface.
2. Place the watch against the four flat pads with the feet pointing away from the drum. Use **four M4 × 25 screws**, washers and nuts through the mounting eyes. The nuts are accessible from behind the pads. Leave the wall spacers out.
3. Set the front ends of the feet at the table edge. The pendulum and the hanging thread must have a free path in front of the table. Place books across the rear rail and both foot ends. A stiff board beneath narrower books can distribute their weight across both feet.
4. Support the drive weight while setting the ballast. Ease the load onto the thread and check that both rear feet stay down, including when the pendulum is swinging. The required ballast depends on the driving weight and where the books sit.

## Build the movement

The [movement print pack](print/movement.zip) contains all movement STLs, including the integrated cover, three drum fits and the optional fit strip. Print one of each movement part, **six frame spacers**, and **one** of the three drums. The two spring blades are oriented flat for printing at 0.2 mm layer height. Each blade is two layers (0.4 mm) thick. Print the long pendulum by itself, centred in the supplied diagonal orientation with the brim off.

| Hardware | Use |
| --- | --- |
| Six 1 × 12 mm steel pins | Movement axles, including the drum pilot |
| Six M3 × 20 socket-head screws and six M3 nuts | Frame assembly |
| Two M3 × 12 screws and nuts | Pendulum bob keeper |
| Up to eight ordinary M6 nuts | Bob ballast, fitted in symmetric pairs |
| Thread and a driving weight | Drum drive |

![Gear train, drum section and pendulum](docs/movement.png)

1. Fit the six M3 × 20 frame screws so they are accessible before mounting the base. The base has rear counterbores for socket heads. Insert the steel pins into the blind sockets. The moving bores and cover axle holes are **1.60 mm** and the base sockets are **1.30 mm**.
2. Install the escape wheel, 70/14 driver and 84/14 compound. The 84-tooth face goes toward the base. The 98-tooth drum wheel sits on its raised pedestal with the spindle facing forward.
3. Insert the passing tongue into the front of the hook and the return leaf into the base socket. Rest the hook against the banking pin and lift the return leaf onto the hook's upper pad. Bring one radial escape-tooth face to the hook at 12 o'clock.
4. Fit the pendulum. Load the M6 nuts symmetrically and secure the bob keeper. Place the six frame spacers. Insert the flanged drum bearing into the cover from inside, flange toward the gear. Fit the cover and snug the frame nuts against the spacers.
5. Try the labelled fit strip on the 10.00 mm hex spindle. Choose a drum that seats on the spindle shoulder with hand pressure and pulls straight off for rewinding. The three sockets are 9.85, 10.00 and 10.15 mm across flats.
6. Tie a stopper knot through the drum flange. Wind the thread so it leaves the **right-hand tangent**, viewed from the front. The falling weight turns the drum clockwise. Start the pendulum by hand. To rewind, support the weight, pull off the drum, wind and reseat it.

## OpenSCAD

Open [wall_watch.scad](wall_watch.scad) with [mounts.scad](mounts.scad) alongside it. The **part** selector exports individual parts in print orientation. For the assembled view, enable **show_cover**, choose **integrated** or **original with clip**, and select **table stand** or **wall spacers** under **mounting**. Use *View → Animate* at 30 FPS and 240 steps to see the hook release and reengage. With animation disabled, **manual_phase** scrubs through one cycle.

The default bare drum is 36 mm in diameter. One full pendulum cycle releases one escape tooth and pays out about 0.077 mm of thread on the bare drum. Winding additional layers increases that distance.

[MIT license](LICENSE)
