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
* **Shaft deflection.** A simply supported solid 3 mm shaft, 38 mm span, assumed elastic modulus 100 GPa and 8 N centre load gives PL³/(48EI) ≈ **0.023 mm**, with I = πd⁴/64. A 1 mm shaft of the same material over that span has 81 times less bending stiffness. This excludes the polymer frame, bearing slack and gear reaction. Printed clearances could dominate.
* **Intermittent rotation.** At an assumed solid density of 1.24 g/cm³, the escape, driver, compound and transfer wheel have inertias of 1,366, 7,035, 14,575 and 27,280 g·mm² about their pins. Divide by the square of 1, 5, 30 or 210 respectively to reflect these to the escape shaft. Add the drum set and 800 g hanging mass reflected by 560². Total is about **1.67 × 10⁻⁶ kg·m²**. The winding rotors contribute under 0.01% of this total. The hanging mass adds about 0.12%. The escape wheel alone accounts for about 82%.
* **Impact.** Advancing 2π/7 in 0.15 s gives a mean moving speed of 5.98 rad/s. At that speed the reflected kinetic energy is **30 µJ**. At twice the speed it is 120 µJ. Only the part dissipated at locking or other contacts is lost. Speed just before lock matters, even if the first tooth catches the pendulum promptly. The preview prescribes motion and cannot measure this loss.
* **Air.** For harmonic half-amplitude A in radians, period T and strip depth d(r) normal to travel, cycle energy is approximately (ρ Cᴅ/2)(2πA/T)³ × 4T/(3π) × ∫ d(r)r³ dr. At ±24°, T = 1 s, air density 1.2 kg/m³ and Cᴅ = 1, a rectangular approximation to the 6 mm stem and 8.4 mm bob gives 20 + 42 µJ. Changing the stem to 4.4 mm gives **15 + 42 µJ**. At ±30° the new estimate is **29 + 83 µJ**. The estimate uses a uniform stem to radius 231.7 mm and bob through 291.6 mm. The profile, keeper, holes and screws affect Cᴅ. Any extra benefit from the pointed edges needs a test. The r³ weighting explains why the bob matters more than the stem.
* **Hook.** Solid-model hook and tongue inertia rises from about 1,015 to 1,136 g·mm². With the original 0.4 mm return leaf, 1 mm preload and assumed 2.75 GPa bending modulus, spring-only return takes about **28 ms** in the model, previously about 27 ms. Gravity, impacts, friction and actual PLA properties are omitted. Nominal pallet guide clearance remains 0.4 mm. Opposed guides 36 mm apart constrain pure disk tilt about the horizontal diameter to roughly atan(0.8/36) = 1.27° with rigid parts and a centred shaft. The loose pin still permits translation.

To compare pendulums, run each freely on the same pivot with the same two nuts and keeper, clear of the hook and escape wheel. Film the peaks at a matched starting amplitude. For each full cycle with same-side peaks A and B the lost energy is gM(cos B − cos A), where M is moving mass times the pivot-to-centre-of-mass distance. This measures pivot plus air loss. Comparing profiles at matched angle and period helps isolate the change. The difference from running input also includes gears, hook, impacts and loaded bearings.

## Verification scope

Each of the 20 STLs has one closed solid. Largest footprint is the pendulum at 248.77 × 250.04 mm. The base is 244 × 161.5 mm. The check script places the exports, including pins and spacers, in a nominal locked assembly. The installed return spring changes shape and is omitted from rigid interference tests. The test samples 121 positions across one tooth pitch for each mesh. Nominal centred tooth-flank gaps were about 0.063–0.068 mm on one side before drive takes up the play.

Three cross-sections through the rigid hook, escape wheel and pendulum were sampled at 1,441 points through a ±30° cycle. Largest computed intersection was under 0.00003 mm² at nominal contact. The model unlocks at a pendulum angle of 12.865° and releases the passing tongue at 8.169° on the return. The hook lifts about 5.92° at release against 3.95° required. The banking pin and spring dimensions are unchanged.

The neutral pawl section blocks counterclockwise relative motion, has free travel in the opposite direction and clears the teeth through one pitch with 1.5 mm **imposed** tip deflection. The checks cannot predict PLA fatigue, actual pawl loading, creep, tooth strength, free running or a safe suspended load. The assembly needs a physical test.
