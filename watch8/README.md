# Wall watch 8

**Prototype, checked in CAD and awaiting a print test.** The 560∶1 train uses the running watch 7 escapement and first three meshes. The weight winds in place. A 56 mm barrel runs between the middle frame and front bridge on its own fixed 3 mm shaft. At a one-second cycle the first layer gives about 6 h 11 min per metre of drop. The old 400 g drive will deliver only 55% of its old energy per swing here. See [the calculations](engineering.md).

Use [watch8.scad](watch8.scad) by itself. The default assembly faces +Z. In OpenSCAD use View → Animate, 30 fps and 240 steps, or turn off animation and scrub manual_phase. Hide show_bridge and show_cover to see the escapement. Set part to export a single print. The supplied print archive contains the 20 distinct STLs, this guide, the source and calculations. The separate offline viewer uses the same motion samples. Download the HTML and open it in a WebGL 2 browser. Rewind hides the barrel to show the pawls.

## Print the fit tests first

1. Print **gauge.stl** in the same PLA settings as the frame. The five through holes from the clipped end are 3.20, 3.30, 3.40, 3.50 and 3.60 mm. Test both cut ends and the middle of your smooth 3 mm solid stock. The new sockets default to 3.30 mm, the new moving bores to 3.60 mm. The fixed shaft should slide into the socket without play or force. Moving parts should spin freely. If necessary change only shaft_socket for base, mid and bridge, or shaft_bore for third, sleeve, washer, ratchet and drum, then export those pieces again.
2. Print **ratchet.stl** and **click.stl**. Hold the 48-tooth gear flat, smooth side down. Lower the click ring over the raised sawteeth in its printed orientation, bed face down. With a pawl at three o'clock, its long curved arm runs upward to its root. Keep the ring concentric. It should push the wheel counterclockwise and click freely clockwise when viewed from the front. Clean off any brim or fused strands. Do not force a stiff pawl. The ring is replaceable. Change click_t only if needed, one 0.1 mm step at a time. Default is 1.2 mm in the XY plane.
3. Print **drum.stl**. Its six 4 mm pegs should slip into the ring's six 4.5 mm holes. The pegs drive the ring, and the assembled bridge retains it. No glue or press fit is needed. If tight, change dog_hole on the click ring alone. Try the assembled gear, ring and barrel on a 3 mm rod before loading the frame.

## Parts and settings

Use 0.20 mm layers including the first, supports off, at supplied orientations. Four walls and 25% infill are a starting point for the loaded parts. Check the sliced spring blades for two continuous layers. Leave XY compensation at the setting that worked on watch 7. Centre the diagonal pendulum on its own 256 mm P1S plate with the brim off. Keep the base and mid flat. A warped frame can consume all the running clearance.

| Print | Quantity | Notes |
|---|---:|---|
| base, mid, bridge | 1 each | Rear, middle and front open frames |
| spacer | 6 | 7.6 mm between base and mid, same as watch 7 |
| tower | 4 | 32.2 mm between mid and bridge |
| escape_wheel, driver, compound | 1 each | Unchanged running parts, reusable from watch 7 |
| hook | 1 | New rearward tilt stop on a short tail |
| passing_tongue, return_leaf | 1 each | Unchanged 0.4 mm flat springs |
| pendulum, bob_keeper | 1 each | Original keeper fits, all eight nut pockets retained |
| third, sleeve | 1 each | 98/18 transfer gear and 26.2 mm axial sleeve |
| washer, ratchet, click, drum | 1 each | Winding assembly, 0.8 mm washer |
| gauge | 1 test only | Leave out of assembly |

| Hardware | Quantity and use |
|---|---|
| 1 × 12 mm steel | Five pins for the escape, driver, compound, hook and pendulum. The 1.60 mm moving and mid bores and 1.30 mm blind sockets are unchanged. |
| 3 mm solid brass or copper stock | One 50 mm length for third, one 40 mm length for drum. Cut square, deburr and check straightness. |
| M3 × 20 and M3 × 60 socket-head screws | Two short on the left, four long through all three frames. Six M3 nuts or locknuts. Use heads fitting the existing 6.3 mm counterbores. |
| M3 × 12 screws and nuts | Two sets for the bob keeper |
| M6 nuts | Start with two, one in each bottom pocket |
| M4 × 30 mounting screws | Four for the existing one-piece stand, plus washers and nuts. Original wall spacing and 231 × 143 mm pattern retained. |
| Cord and weight | Thin low-stretch cord, a narrow adjustable weight, and a catch beneath it |

The old drum, push-on hex, flanged bearing, outside support arm, anchor, 5 mm support shims and clip are omitted. The original table stand or wall spacers still fit. Recheck stand ballast under the larger load. Leave the weight supported while you do so.

## Assembly

1. Lay the base down, pin features up. Insert the screws **from the back**. Use the M3 × 20 pair at the two left posts and M3 × 60 at all four others. Seat the five short steel pins and the 50 mm solid shaft in the raised right-hand pedestal. Place the six spacers.
2. Fit the escape disk toward the base and its pinion forward. Fit the 70 wheel with large face forward and the 84 wheel with large face toward the base. Fit third on the 50 mm rod, large gear toward the base on the raised pedestal, 18-tooth pinion forward. The large 98 face meshes with the 84 wheel's 14-tooth pinion.
3. Insert the passing tongue from the front of the hook. Fit the hook and seat the return leaf in the base pocket with its blade over the hook pad. Rest the hook on the banking pin. Park one radial tooth face against the pallet at twelve o'clock. Fit the pendulum nose upward. Mount two M6 nuts in the lowest row, keeper in front, screws from the front. The new stem has a flat central print surface with a tapered edge in each direction of travel.
4. Lower the middle frame over the steel pins and around the projecting 18-tooth pinion. The integrated pallet guide sits over the banking pin. A second pair of pads straddles the hook tail. Two pairs of pads straddle the solid escape disk. Tighten the two short screws. Hold the other corners seated against their spacers while testing free motion.
5. Fit the 40 mm shaft to the blind socket in the front of the middle frame, 42.02 mm left of the 50 mm rod. Slide the **washer** onto the short shaft and **sleeve** onto the long one. Feed the line through the radial hole in the barrel into a finger opening. Keep the stopper knot inside that opening.
6. Fit the 48-tooth ratchet with its smooth face against the washer and its sawteeth toward you, meshing with the 18 pinion. Place the click ring on the barrel pegs in the orientation tested above. Fit the assembly with the pegs toward the ratchet. Turn it gently clockwise until the three tips seat. Put one tower on each long screw, fit both rods into the front bridge sockets, then tighten the four nuts evenly against the towers. The shafts are captive. Check that the barrel and sleeve still have a little axial freedom.
7. Mount the watch, then turn the barrel **clockwise to wind**. The line must drop from the **left tangent**, viewed from the front. Falling weight turns the drum counterclockwise. For rewinding, support the weight, steady the 98-tooth rim to prevent back-driving the escapement, and wind with the scalloped flange or finger holes. Ease tension onto a seated pawl before releasing the weight. Expect a brief interruption of drive while winding.
8. Verify an entire pendulum sweep and the intended drop with the cord and weight supported. Line centre is nominally 33 mm in front of the rear tooth plane versus 0–8.4 mm for the pendulum before hardware. Keep the hanging body below the frame. Start with a slim weight, around 25–30 mm diameter, and check front-to-back clearance including screw heads, cord migration and sway. Use a short drop over a catch. Begin light and increase in small steps. Stop for rubbing, skipping, bent parts or a moving stand. **0.8 kg is an energy estimate, not a tested load rating.** Keep the prototype attended.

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
