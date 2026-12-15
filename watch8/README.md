# Wall watch 8

**[Open the interactive Watch 8 viewer](https://lukacslacko.github.io/wall_watch/)**

Choose **Retaining wire** to see the shaft and wire slide into the cage. **Shaft tip** magnifies the clearance. Switch between **Wire in** and **Test stop** to see where the shaft meets the wire.

**One-piece cage with integral spacer feet.** If you already have the other Watch 8 parts, print only **cage.stl**. Set aside the old cage and four loose spacers. Two loose spacers stay on the left. The large front frame of the gear train is named **mid.stl**. Its rear face rests on the four new feet. All six screws enter from the back and take exposed nuts on the front frame.

![Section through the upper left foot](foot-section.png)

The leg axes are 21 mm higher at upper left, 15 mm higher at upper right, 15 mm lower at lower left and 20 mm lower at lower right. Each foot is the convex hull of a 16 mm cylinder under a leg and a 10 mm cylinder around a screw. The screw passes through the inner end. The legs pass outside the frame with 2 mm minimum vertical clearance.

The four feet trap the front frame once installed. **Slide that frame into the cage from the side first.** The 3.30 mm drum bearing now goes through the cage so the shaft can be installed last. A short piece of 1 mm wire across its end keeps it captive. The transfer bearing is still blind. All existing axle and screw diameters, shaft lengths and gear positions are unchanged.

**Prototype, checked in CAD and awaiting a print test.** The 560∶1 train uses the running watch 7 escapement and first three meshes. The weight winds in place. A 56 mm barrel runs between the middle frame and the front of the cage on its own fixed 3 mm shaft. At a one-second cycle the first layer gives about 6 h 11 min per metre of drop. The old 400 g drive will deliver only 55% of its old energy per swing here. See [the calculations](engineering.md).

Use [watch8.scad](watch8.scad) by itself. The default assembly faces +Z. In OpenSCAD use View → Animate, 30 fps and 240 steps, or turn off animation and scrub manual_phase. Hide show_bridge and show_cover to see the escapement. Set part to "cage" to export the new part or "foot detail" to inspect the joint. The generated print archive contains 19 STLs including the fit gauge, this guide, the viewer, source and calculations. In the viewer, choose **Foot section** for the joint and toggle **Separate layers**. Choose **Fit cage** to play or scrub through the installation. That sequence omits the hook, pendulum and cord for visibility. For offline use, open the self-contained [HTML file](../docs/index.html) locally in a WebGL 2 browser. Rewind hides the barrel to show the pawls.

## Print the fit tests first

1. Print **gauge.stl** in the same PLA settings as the frame. The five through holes from the clipped end are 3.20, 3.30, 3.40, 3.50 and 3.60 mm. Test both cut ends and the middle of your smooth 3 mm solid stock. The new sockets default to 3.30 mm, the new moving bores to 3.60 mm. The fixed shaft should slide into the socket without play or force. Moving parts should spin freely. If necessary change only shaft_socket for base, mid and cage, or shaft_bore for third, sleeve, washer, ratchet and drum, then export those pieces again.
2. Print **ratchet.stl** and **click.stl**. Hold the 48-tooth gear flat, smooth side down. Lower the click ring over the raised sawteeth in its printed orientation, bed face down. With a pawl at three o'clock, its long curved arm runs upward to its root. Keep the ring concentric. It should push the wheel counterclockwise and click freely clockwise when viewed from the front. Clean off any brim or fused strands. Do not force a stiff pawl. The ring is replaceable. Change click_t only if needed, one 0.1 mm step at a time. Default is 1.2 mm in the XY plane.
3. Print **drum.stl**. Its six 4 mm pegs should slip into the ring's six 4.5 mm holes. The pegs drive the ring, and the assembled cage retains it. No glue or press fit is needed. If tight, change dog_hole on the click ring alone. Try the assembled gear, ring and barrel on a 3 mm rod before loading the frame.

## Parts and settings

Use 0.20 mm layers including the first, at the supplied orientations. Leave supports off except under the four cage feet. Four walls and 25% infill are a starting point for the loaded parts. Check the sliced spring blades for two continuous layers. Leave XY compensation at the setting that worked on watch 7. Centre the diagonal pendulum on its own 256 mm P1S plate with the brim off. Keep the base and mid flat. A warped frame can consume all the running clearance.

**Cage print.** Print the flat outer truss on the bed with the legs up, 4–5 walls, 0.2 mm layers and the crossbars enabled. The part is 123 × 198 × 51.8 mm. The four toes project horizontally from the legs near the end of the print. **Paint supports under the four overhanging toes** and check the slicer preview for support under the full bearing surfaces, including where the truss lies below them. Allow supports to start on the part if necessary. Keep support out of shaft bores, the wire passage and screw holes. Remove all support residue. Check for parallel, flat 7.6 mm feet with no raised edges. Confirm the 1 mm wire slides freely through the small transverse hole in the drum boss before mounting.

| Print | Quantity | Notes |
|---|---:|---|
| base, mid | 1 each | Back and front frame of the gear train |
| cage | 1 | Outer truss, legs and feet in one print, crossbars on the bed, legs pointing up |
| spacer | 2 | Left pair only. Four integral feet fill the other positions. |
| escape_wheel, driver, compound | 1 each | Unchanged running parts, reusable from watch 7 |
| hook | 1 | New rearward tilt stop on a short tail |
| passing_tongue, return_leaf | 1 each | Unchanged 0.4 mm flat springs |
| pendulum, bob_keeper | 1 each | Original keeper fits, all eight nut pockets retained |
| third, sleeve | 1 each | 98/18 transfer gear and 26.2 mm axial sleeve |
| washer, ratchet, click, drum | 1 each | Winding assembly, 0.8 mm washer |
| gauge | 1 for testing | Leave out of assembly |

| Hardware | Quantity and use |
|---|---|
| 1 × 12 mm steel | Five pins for the escape, driver, compound, hook and pendulum. The 1.60 mm moving and mid bores and 1.30 mm blind sockets are unchanged. |
| 1 mm wire for drum | One extra piece with a 30 mm straight section and a short 4 mm right-angle bend for a head. |
| 3 mm solid brass or copper stock | One 50 mm length for third, one 40 mm length for drum. Cut square, deburr and check straightness. |
| M3 × 20 socket-head screws | Six, inserted from the rear. Use heads fitting the existing 6.3 mm counterbores. Omit washers here. |
| M3 nuts | Six exposed nuts or DIN 985 locknuts. Use a 5.5 mm open-ended wrench from the side on the right. |
| M3 × 12 screws and nuts | Two sets for the bob keeper |
| M6 nuts | Start with two, one in each bottom pocket |
| M4 × 30 mounting screws | Four for the existing one-piece stand, plus washers and nuts. Original wall spacing and 231 × 143 mm pattern retained. |
| Cord and weight | Thin low-stretch cord, a narrow adjustable weight, and a catch beneath it |

The old drum, push-on hex, flanged bearing, outside support arm, anchor, 5 mm support shims and clip are omitted. The original table stand or wall spacers still fit. Recheck stand ballast under the larger load. Leave the weight supported while you do so.

## Assembly

### Front frame and cage

1. Hold the cage upright as seen from the front. Slide **mid.stl** in from the left between the upper and lower pairs of legs. Leave its flat face toward the viewer, and the small hook guides facing the back. Keep the plate about 6 mm forward of its final position while sliding. Then move it back onto the four feet and align the original holes.
2. Thread the line through the drum and tie the stopper knot inside the opening. Fit the click ring onto the six pegs and seat it on the ratchet as in the bench test. Keep the ratchet's smooth side toward the frame. Slide the complete stack, including the 0.8 mm washer against the frame, in from the right. The transfer shaft and sleeve must still be out. Guide the cord down behind the lower crossbar. There is 0.2 mm nominal axial freedom at the hub. If anything catches, stop and check for brim, support residue or warp.
3. Align the winding parts and slide the **40 mm shaft from the viewer side** through the central cage hole, drum, ratchet and washer into the blind socket in the frame. Seat the rod at the bottom of that socket. Feed the 1 mm wire down through the transverse passage immediately in front of the rod, short bent end on top pointing right. It passes across the end of the shaft. No hole in the metal shaft is needed. Verify free rotation and retention. Keep the wire in place when handling the watch.

### Back frame and closing the movement

4. Lay the back down with the pin features up. Fit the five short steel pins, the 50 mm shaft at the right and **two** loose 7.6 mm spacers on the left only. Keep access to the six screws from behind.
5. Fit the escape disk toward the base and its pinion forward. Fit the 70 wheel with large face forward and the 84 wheel with large face toward the base. Fit third on the 50 mm rod, large gear toward the base on the raised pedestal, 18-tooth pinion forward. The large 98 face meshes with the 84 wheel's 14-tooth pinion. Slide the long sleeve onto the 50 mm shaft above the 18-tooth pinion.
6. Insert the passing tongue from the front of the hook. Fit the hook and seat the return leaf in the base pocket with its blade over the hook pad. Rest the hook on the banking pin. Park one radial tooth face against the pallet at twelve o'clock. Fit the pendulum nose upward. Mount two M6 nuts in the lowest row, keeper in front, screws from the front. The new stem has a flat central print surface with a tapered edge in each direction of travel.
7. Lower the front assembly onto the back. Guide the sleeve and 18-tooth pinion through the large circular opening, engage the 48-tooth wheel with a slight turn and seat the long shaft in the blind cage socket. Align the steel pins, hook guide and all four feet. Each screw passes through the **back, foot and front frame** at the four right-hand positions. The two left screws pass through loose spacers. Insert all six M3 × 20 screws from behind. Hold the exposed nuts with a thin wrench from the side. Tighten evenly in diagonal steps. Stop if any face fails to seat fully or a wheel binds.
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

The first command exports the parts. To refresh the archive after rebuilding the viewer, run `python tools/build.py --pack`. The checks write motion.echo for the offline viewer. It shows the assembled geometry, prescribed motion, approximate free return and an illustrative pawl deflection. Friction, creep and sustained running require a physical test.

The viewer build writes `viewer.html`. The published copy is `index.html` at the root of the `gh-pages` branch. The same file is available in [docs/index.html](../docs/index.html) on `main`.
