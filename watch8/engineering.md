# Energy, motion and mechanical checks

## Power and runtime

The reference print runs with 400 g and about 120 mm of cord per drum turn. At one full swing per second and seven swings per escape revolution that gives 0.471 J per drum turn and **320 µJ per swing**. A 100 g drive supplies only 80 µJ at that same rate. Those two tests bracket a working load but do not give a friction coefficient or the minimum drive torque.

The existing meshes stay at 70/14, 84/14 and 98/14. A new 18-tooth pinion on the 98 wheel meshes with a 48-tooth winding wheel in front of the middle frame. Thus 5 × 6 × 7 × 48/18 = **560**. This preserves the three tested centre distances. The fourth mesh reverses the winding direction.

| Quantity | Running watch 7 | Watch 8, first layer |
| --- | ---: | ---: |
| Escape turns per drum turn | 210 | 560 |
| Seconds per drum turn at a 1 s period | 1,470 | 3,920 |
| Drop per drum turn | ~120 mm | 175.93 mm |
| Drop per full swing | 81.63 µm | 44.88 µm |
| Hours per metre of drop | 3.40 | 6.19 |
| Input per swing at 400 g | 320 µJ | 176 µJ |
| Mass for 320 µJ with unchanged losses | 400 g | 728 g |

With effective cord radius r in metres, mass m in kilograms, ratio R and full period T in seconds, drop per swing is 2πr/(7R). Input energy per swing is mg times that drop and average input power is energy divided by T. More cord layers deliver more torque and less runtime per metre. The 14 mm straight winding track holds about 28 side-by-side turns of 0.5 mm line in an ideal first layer.

At 800 g the drum receives 0.220 N·m. Ideal torque at the escape wheel is 0.392 mN·m, or 13.1 mN tangential at 30 mm. Input is 352 µJ per swing or 0.352 mW at one second. Assuming the new stage alone transmits 90–95% of the power and other losses stay unchanged gives **766–808 g** for the old operating point. These percentages are scenarios. Changed journals, drum support, guides and pendulum could all change the required weight.

## Loss estimates

* **Drum journal.** With radial load mg, 1.5 mm journal radius and assumed friction coefficient 0.1–0.3, sliding uses μmg × 0.0015 × 2π/3920, or **1.9–5.7 µJ per swing** at 800 g. This excludes the gear reaction, other journals, rubbing ends and static binding. A flange rubbing 28 mm from the centre has about 19 times the moment arm for the same tangential force. The new washer and thrust boss keep axial contact close to the axle.
* **Shaft deflection, simple reference case.** A simply supported solid 3 mm shaft, 38 mm span, assumed elastic modulus 100 GPa and 8 N centre load gives PL³/(48EI) ≈ **0.023 mm**, with I = πd⁴/64. A 1 mm shaft of the same material over that span has 81 times less bending stiffness. This excludes the polymer frame, bearing slack and gear reaction. Printed clearances could dominate.
* **Intermittent rotation.** At an assumed solid density of 1.24 g/cm³, the escape, driver, compound and transfer wheel have inertias of 1,366, 7,035, 14,575 and 27,280 g·mm² about their pins. Divide by the square of 1, 5, 30 or 210 respectively to reflect these to the escape shaft. Add the drum set and 800 g hanging mass reflected by 560². Total is about **1.67 × 10⁻⁶ kg·m²**. The winding rotors contribute under 0.01% of this total. The hanging mass adds about 0.12%. The escape wheel alone accounts for about 82%.
* **Impact.** Advancing 2π/7 in 0.15 s gives a mean moving speed of 5.98 rad/s. At that speed the reflected kinetic energy is **30 µJ**. At twice the speed it is 120 µJ. Only the part dissipated at locking or other contacts is lost. Speed just before lock matters, even if the first tooth catches the pendulum promptly. The preview prescribes motion and cannot measure this loss.
* **Air.** For harmonic half-amplitude A in radians, period T and strip depth d(r) normal to travel, cycle energy is approximately (ρ Cᴅ/2)(2πA/T)³ × 4T/(3π) × ∫ d(r)r³ dr. At ±24°, T = 1 s, air density 1.2 kg/m³ and Cᴅ = 1, a rectangular approximation to the 6 mm stem and 8.4 mm bob gives 20 + 42 µJ. Changing the stem to 4.4 mm gives **15 + 42 µJ**. At ±30° the new estimate is **29 + 83 µJ**. The estimate uses a uniform stem to radius 231.7 mm and bob through 291.6 mm. The profile, keeper, holes and screws affect Cᴅ. Any extra benefit from the pointed edges needs a test. The r³ weighting explains why the bob matters more than the stem.
* **Hook.** Solid-model hook and tongue inertia rises from about 1,015 to 1,136 g·mm². With the original 0.4 mm return leaf, 1 mm preload and assumed 2.75 GPa bending modulus, spring-only return takes about **28 ms** in the model, previously about 27 ms. Gravity, impacts, friction and actual PLA properties are omitted. Nominal pallet guide clearance remains 0.4 mm. Opposed guides 36 mm apart constrain pure disk tilt about the horizontal diameter to roughly atan(0.8/36) = 1.27° with rigid parts and a centred shaft. The loose pin still permits translation.

To compare pendulums, run each freely on the same pivot with the same two nuts and keeper, clear of the hook and escape wheel. Film the peaks at a matched starting amplitude. For each full cycle with same-side peaks A and B the lost energy is gM(cos B − cos A), where M is moving mass times the pivot-to-centre-of-mass distance. This measures pivot plus air loss. Comparing profiles at matched angle and period helps isolate the change. The difference from running input also includes gears, hook, impacts and loaded bearings.

## Offset feet and cage deflection

The back counterbore leaves 1.7 mm of plastic under the screw head. Each of the four right-hand joints clamps a 7.6 mm foot and a 4 mm frame, giving 13.3 mm grip length. A 20 mm screw projects 6.7 mm past the front face, leaving 2.7 mm beyond a 4 mm nut. Each 3.4 mm screw hole is at the 10 mm end of its foot. The 16 mm end carries the leg. The plate edges clear both rows of legs by at least 2 mm during lateral insertion.

The load example uses 800 g at the centre of a 28 mm radius drum in a vertical watch. Gravity applies 7.85 N and a 220 N·mm moment. The 48-tooth wheel has a 30.56 mm pitch radius. At a 25° pressure angle this gives 7.19 N tangential and 3.35 N radial load. The model includes the next mesh reaction, fully dense rotor masses and cage gravity. The estimated front reactions on the cage are 0.44 N left and 6.44 N down at the drum, 1.11 N right and 2.02 N up at the transfer shaft.

| Mass | Cord position | Fixed contact diameter | Bars | Front drum bearing drop |
|---:|---|---:|:---:|---:|
| 400 g | Centre | 10 mm | Yes | 0.026 mm |
| 800 g | Rear | 10 mm | Yes | 0.033 mm |
| 800 g | Centre | 10 mm | Yes | 0.044 mm |
| 800 g | Front | 10 mm | Yes | 0.056 mm |
| 800 g | Centre | 10 mm | No | 0.050 mm |
| 800 g | Centre | 6 mm | Yes | 0.050 mm |

The two crossbars reduce the computed centre-load drop by about 13%. The previous cage with captive nuts gave 0.019 mm with its shorter legs and different support conditions. These are model comparisons. The clamp surfaces and their stiffness are especially important in a physical print.

The 3D linear elastic calculation uses 35,987 quadratic tetrahedra and 191,280 degrees of freedom. The analytic solid volume is within 0.04% of the triangulated print. Contact patches on **both** faces of each foot are fixed at the screw positions. The nominal model fixes 10 mm diameter regions excluding the hole, and a second, coarser case fixes only 6 mm. Effective isotropic stiffness of 1.5 GPa, Poisson ratio of 0.35 and solid density of 1.24 g/cm³ are assumptions. The model loads the engaged socket walls and checks global force balance. Maximum computed displacement in the cage in the central case is 0.053 mm.

For solid 3 mm shafts, assumed E = 100 GPa, simply supported over 35.9 and 45.3 mm, the peak bends relative to the bearing lines are 0.024 mm at the drum and 0.030 mm at the transfer wheel. The 48/18 mesh opens by about 0.016 mm. Bearing drop is in the plane of the wheel. Estimating journal tilt from the chord of the deflected rod gives axial movement of 0.021 mm at the drum flange and 0.087 mm at the transfer rim, versus nominal 0.8 mm gaps at those radii. The thrust pad by the drum hub has its own 0.2 mm gap. Play at the shaft, bore and socket could cause more tilt than these figures suggest.

This estimate excludes joint slip, bolt preload, compliance of the two frames and stand, shaft play, layer adhesion, impact and creep. The prototype has not been printed or load tested. These results do not establish a safe suspended load.

### Reproduce the calculation

Run from this directory. Gmsh may need the system GLU library. Cholespy is optional. The equations and geometry are for default dimensions and do not follow OpenSCAD parameter changes.

```sh
python -m pip install numpy scipy gmsh scikit-fem cholespy
python tools/deflection.py --step 3.5 --save with.npz
python tools/deflection.py --step 3.5 --bare --save without.npz
python tools/deflection.py --step 4.5 --pad 6
```

## Verification scope

All 19 STLs have one closed solid each. Checks include the frame and winding stack insertion envelopes, axial access for the drum and transfer shafts, transverse wire access, side access with a 12 mm wide flat wrench, both full-turn winding envelopes and a 1 mm cord at three positions across the barrel. Largest footprint is the pendulum at 248.77 × 250.04 mm. The base is 244 × 161.5 mm. The check script places the exports, including pins and spacers, in a nominal locked assembly. The installed return spring changes shape and is omitted from rigid interference tests. The test samples 121 positions across one tooth pitch for each mesh. Nominal centred tooth-flank gaps were about 0.063–0.068 mm on one side before drive takes up the play.

Three cross-sections through the rigid hook, escape wheel and pendulum were sampled at 1,441 points through a ±30° cycle. Largest computed intersection was under 0.00003 mm² at nominal contact. The model unlocks at a pendulum angle of 12.865° and releases the passing tongue at 8.169° on the return. The hook lifts about 5.92° at release against 3.95° required. The banking pin and spring dimensions are unchanged.

The neutral pawl section blocks counterclockwise relative motion, has free travel in the opposite direction and clears the teeth through one pitch with 1.5 mm **imposed** tip deflection. The checks cannot predict PLA fatigue, actual pawl loading, creep, tooth strength, free running or a safe suspended load. The assembly needs a physical test.
