# Wall watch 8

**This revision uses six M3 × 20 frame screws.** If you have the earlier Watch 8 parts, print just **cage.stl** to replace the front bridge and four separate towers. Keep the back, middle frame, all six spacers, both shafts and every moving part. Try **nut_test.stl** first. The four nuts slide into the feet of the cage. Two crossbars brace the front, leaving the sides open for winding.

**Prototype, checked in CAD and awaiting a print test.** The 560∶1 train uses the running watch 7 escapement and first three meshes. The weight winds in place. A 56 mm barrel runs between the middle frame and the front of the cage on its own fixed 3 mm shaft. At a one-second cycle the first layer gives about 6 h 11 min per metre of drop. The old 400 g drive will deliver only 55% of its old energy per swing here. See [the calculations](engineering.md).

Use [watch8.scad](watch8.scad) by itself. The default assembly faces +Z. In OpenSCAD use View → Animate, 30 fps and 240 steps, or turn off animation and scrub manual_phase. Hide show_bridge and show_cover to see the escapement. Set part to export a single print. The supplied print archive contains the 20 distinct STLs, this guide, the source and calculations. The separate offline viewer uses the same motion samples. Download the HTML and open it in a WebGL 2 browser. Rewind hides the barrel to show the pawls.

## Print the fit tests first

1. Print **nut_test.stl** at 0.20 mm, with supports off. It contains a short foot and a separate cylinder that stands in for the frame stack. Insert a DIN 985 M3 locknut sideways, flat metal face toward the screw entry, nylon ring toward the closed end. Push the screw through the cylinder into the foot, without a washer. Check that the nut slides in, stays aligned without spinning and that the screw passes through the nylon before the parts clamp. Inspect through the slot. Stop if the nut twists, the foot cracks or the screw bottoms out. The cylinder is 13.4 mm tall, 0.1 mm longer than the actual grip. Adjust only `nut_slot_af` (5.90 mm wide), `nut_slot_h` (4.40 mm high) or `nut_stop` (3.30 mm deep) if needed and repeat. The OpenSCAD selector is `part="nut test"`.
2. Print **gauge.stl** in the same PLA settings as the frame. The five through holes from the clipped end are 3.20, 3.30, 3.40, 3.50 and 3.60 mm. Test both cut ends and the middle of your smooth 3 mm solid stock. The new sockets default to 3.30 mm, the new moving bores to 3.60 mm. The fixed shaft should slide into the socket without play or force. Moving parts should spin freely. If necessary change only shaft_socket for base, mid and cage, or shaft_bore for third, sleeve, washer, ratchet and drum, then export those pieces again.
3. Print **ratchet.stl** and **click.stl**. Hold the 48-tooth gear flat, smooth side down. Lower the click ring over the raised sawteeth in its printed orientation, bed face down. With a pawl at three o'clock, its long curved arm runs upward to its root. Keep the ring concentric. It should push the wheel counterclockwise and click freely clockwise when viewed from the front. Clean off any brim or fused strands. Do not force a stiff pawl. The ring is replaceable. Change click_t only if needed, one 0.1 mm step at a time. Default is 1.2 mm in the XY plane.
4. Print **drum.stl**. Its six 4 mm pegs should slip into the ring's six 4.5 mm holes. The pegs drive the ring, and the assembled cage retains it. No glue or press fit is needed. If tight, change dog_hole on the click ring alone. Try the assembled gear, ring and barrel on a 3 mm rod before loading the frame.

## Parts and settings

Use 0.20 mm layers including the first, supports off, at supplied orientations. Four walls and 25% infill are a starting point for the loaded parts. Check the sliced spring blades for two continuous layers. Leave XY compensation at the setting that worked on watch 7. Centre the diagonal pendulum on its own 256 mm P1S plate with the brim off. Keep the base and mid flat. A warped frame can consume all the running clearance.

Print the cage as supplied, flat front face on the bed, with 4–5 walls. Its footprint is 123 × 168 mm and it is 40.2 mm tall. Check that the slicer bridges the nut pockets at the tops of all four posts without filling them with supports. Two 0.2 mm steps help bridge the screw opening. Leave `crossbars` enabled. The extra 2 mm of front frame thickness is all on the outside.

| Print | Quantity | Notes |
|---|---:|---|
| base, mid | 1 each | Rear and middle open frames |
| cage | 1 | Front frame and four legs in one print, crossbars on the bed, legs pointing up |
| spacer | 6 | 7.6 mm between base and mid, same as watch 7 |
| escape_wheel, driver, compound | 1 each | Unchanged running parts, reusable from watch 7 |
| hook | 1 | New rearward tilt stop on a short tail |
| passing_tongue, return_leaf | 1 each | Unchanged 0.4 mm flat springs |
| pendulum, bob_keeper | 1 each | Original keeper fits, all eight nut pockets retained |
| third, sleeve | 1 each | 98/18 transfer gear and 26.2 mm axial sleeve |
| washer, ratchet, click, drum | 1 each | Winding assembly, 0.8 mm washer |
| gauge, nut_test | 1 each for testing | Leave out of assembly |

| Hardware | Quantity and use |
|---|---|
| 1 × 12 mm steel | Five pins for the escape, driver, compound, hook and pendulum. The 1.60 mm moving and mid bores and 1.30 mm blind sockets are unchanged. |
| 3 mm solid brass or copper stock | One 50 mm length for third, one 40 mm length for drum. Cut square, deburr and check straightness. |
| M3 × 20 socket-head screws | Six, inserted from the rear. Use heads fitting the existing 6.3 mm counterbores. Omit washers here. |
| M3 nuts | Four DIN 985 locknuts for the cage (5.5 mm across flats, 4 mm high) and two nuts or locknuts on the left. |
| M3 × 12 screws and nuts | Two sets for the bob keeper |
| M6 nuts | Start with two, one in each bottom pocket |
| M4 × 30 mounting screws | Four for the existing one-piece stand, plus washers and nuts. Original wall spacing and 231 × 143 mm pattern retained. |
| Cord and weight | Thin low-stretch cord, a narrow adjustable weight, and a catch beneath it |

The old drum, push-on hex, flanged bearing, outside support arm, anchor, 5 mm support shims and clip are omitted. The original table stand or wall spacers still fit. Recheck stand ballast under the larger load. Leave the weight supported while you do so.

## Assembly

1. Keep the back accessible until the cage is fitted. Insert two M3 × 20 screws **from the back** at the two left posts. Lay the base down, pin features up. Seat the five short steel pins and the 50 mm solid shaft in the raised right-hand pedestal. Place the six spacers.
2. Fit the escape disk toward the base and its pinion forward. Fit the 70 wheel with large face forward and the 84 wheel with large face toward the base. Fit third on the 50 mm rod, large gear toward the base on the raised pedestal, 18-tooth pinion forward. The large 98 face meshes with the 84 wheel's 14-tooth pinion.
3. Insert the passing tongue from the front of the hook. Fit the hook and seat the return leaf in the base pocket with its blade over the hook pad. Rest the hook on the banking pin. Park one radial tooth face against the pallet at twelve o'clock. Fit the pendulum nose upward. Mount two M6 nuts in the lowest row, keeper in front, screws from the front. The new stem has a flat central print surface with a tapered edge in each direction of travel.
4. Lower the middle frame over the steel pins and around the projecting 18-tooth pinion. The integrated pallet guide sits over the banking pin. A second pair of pads straddles the hook tail. Two pairs of pads straddle the solid escape disk. Fit the two left nuts and gently snug those screws. Hold the other corners seated against their spacers while testing free motion.
5. Fit the 40 mm shaft to the blind socket in the front of the middle frame, 42.02 mm left of the 50 mm rod. Slide the **washer** onto the short shaft and **sleeve** onto the long one. Feed the line through the radial hole in the barrel into a finger opening. Keep the stopper knot inside that opening.
6. Fit the 48-tooth ratchet with its smooth face against the washer and its sawteeth toward you, meshing with the 18 pinion. Place the click ring on the barrel pegs in the orientation tested above. Fit the assembly with the pegs toward the ratchet. Turn it gently clockwise until the three tips seat.
7. Slide a locknut into each foot from the outer side, **nylon ring toward the viewer**. Align the nut holes with the screw holes. Seat both rod ends in the blind sockets of the cage and hold the four feet flat against the middle frame. Start the four remaining M3 × 20 screws from the rear through the back, spacers and middle frame. Check that each screw starts freely in the metal threads before it reaches the nylon. Tighten gradually in diagonal pairs until seated. Excess torque can crush the 2 mm printed seats. Check that the barrel and sleeve still have a little axial freedom and all wheels turn freely. If a wheel binds, check for warped faces or a shaft outside its socket before loading.
8. Mount the watch, then turn the barrel **clockwise to wind**. The line must drop from the **left tangent**, viewed from the front. Falling weight turns the drum counterclockwise. For rewinding, support the weight, steady the 98-tooth rim to prevent back-driving the escapement, and wind with the scalloped flange or finger holes. Ease tension onto a seated pawl before releasing the weight. Expect a brief interruption of drive while winding.
9. Verify an entire pendulum sweep and the intended drop with the cord and weight supported. Line centre is nominally 33 mm in front of the rear tooth plane versus 0–8.4 mm for the pendulum before hardware. Keep the hanging body below the frame. Start with a slim weight, around 25–30 mm diameter, and check front-to-back clearance including screw heads, cord migration and sway. Use a short drop over a catch. Begin light and increase in small steps. Stop for rubbing, skipping, bent parts or a moving stand. **The 0.8 kg example is untested.** Keep the prototype attended.

## Rebuild and test

Run the following from this directory with OpenSCAD on PATH. The default set was exported with OpenSCAD 2021.01. The checks assume the default dimensions.

```sh
python tools/build.py
python -m pip install numpy trimesh manifold3d "shapely>=2.1" scipy
python tools/check.py
npm install --no-save three@0.187.0 esbuild@0.28.2
python tools/viewer.py
```

The first command exports parts and print.zip. The checks write motion.echo for the offline viewer. It shows the assembled geometry, prescribed motion, approximate free return and an illustrative pawl deflection. Friction, creep and sustained running require a physical test.
