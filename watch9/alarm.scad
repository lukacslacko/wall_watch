// Alarm and strike of watch 9. Positions are relative to the dial centre O.
// Left lever: rewind alarm. Right lever: wake alarm. Same pivot Z, mirrored shapes.
include <layout.scad>
use <works.scad>
use <movement.scad>

Hr = H-O; Cr = Cx-O; Zr = Z-O; Wr = W-O; Rr = R-O;
la = [41.6,43.8];                 // layer of the left lever
lb = [44.2,46.4];                 // layer of the right lever
wake_hours = 2;                   // longest ringing time if nobody stops it
rewind_hours = 3;

/* Minute saw on the 25-minute arbor: 25 teeth, one drop a minute */
saw_r = [22.5,26];
nose = 38.7;                      // lever length from Z to the nose
function open_angle(r) = let(d=norm(Cr-Zr)) acos((d*d+nose*nose-r*r)/(2*d*nose));
low = open_angle(saw_r[0]+0.8);
rock = open_angle(saw_r[1]+0.8)-low;     // lever travel each minute
parked = rock+5.5;                       // silent position above the lowest
nose_p = nose*[sin(low+parked),-cos(low+parked)];
nose_n = [cos(low+parked),sin(low+parked)];
module minute_saw() difference() {        // arbor turns clockwise
    union() {
        slab([la[0],lb[1]]) polygon([for(i=[0:24],j=[0:6]) let(u=j/6)
            (saw_r[0]+(saw_r[1]-saw_r[0])*u)*dir(14.4*i+u*14.3)]);   // ramp first, then the drop
        tube(0,6.4,mid_front+5.8,la[0]+eps);
    }
    translate([0,0,mid_front+5]) rod(rod_bore,40);
    translate([0,0,la[0]-eps]) slab([0,6]) web(19,9,5,5);
    // slots for the two dogs of the 98-tooth wheel
    slab([mid_front+5,mid_front+8.6]) for(s=[-1,1]) translate([s*5,0]) circle(d=3.6);
}

/* Notch discs. Drawn at the moment the alarm starts, turning counterclockwise. */
rim = 26; pin = 2; floor_r = rim-10.4;   // small enough to leave room for the lever arm beside the saw
arm_l2 = sqrt(pow(norm(Wr-Zr),2)-pow(rim+pin,2));
fol_a = atan2((Wr-Zr).y,(Wr-Zr).x)+acos(arm_l2/norm(Wr-Zr));
fol = arm_l2*dir(fol_a);                 // follower relative to Z, right lever, parked
fall = atan2((Zr+fol-Wr).y,(Zr+fol-Wr).x);
latch_a = 20;                            // where the latch tail meets the right disc
module notch_profile(q,h,e=0) polygon(concat(
    [for(i=[0:60]) rim*dir(q+4+e+i*(360-4-e-15*h-14)/60)],
    [for(i=[0:12]) let(u=i/12) (rim-(rim-floor_r)*(1-pow(1-u,2)))*dir(q-15*h-14*(1-u))],
    [for(i=[0:30]) floor_r*dir(q-15*h+(15*h+10+e)*i/30)]));
module notch_disc(side) { notch_plate(side); bump_plate(side); notch_spindle(); }
module wires(r,z,h) for(a=[30:120:270]) at(r*dir(a),z) cylinder(d=1.25,h=h,$fn=20);
module notch_spindle() difference() {
    union() { notches(48,lb[1]-eps,pl_c[1]); tube(0,4.2,lb[1]-eps,dial_z+6); }
    translate([0,0,la[0]]) rod(rod_bore,40);
    flats(4.2,dial_z+3.6,dial_z+8); wires(6.5,lb[1]-1,3);
}
module notch_plate(side) difference() {
    slab(side>0 ? lb : la) notch_profile(side>0 ? fall : 180-fall,side>0 ? wake_hours : rewind_hours,side>0 ? 1 : 1.5);
    translate([0,0,la[0]]) rod(rod_bore,40); wires(6.5,la[0]-1,9);
}
module bump_plate(side) difference() {   // side +1 right (wake), -1 left (rewind)
    h = side>0 ? wake_hours : rewind_hours;
    o = side>0 ? la : lb;
    bump = side>0 ? latch_a-15*(h+1.5) : 180-latch_a-15*(h+1.5);
    slab(o) { circle(r=8.5); rib([0,0],24*dir(bump),7); hull() { translate(28.3*dir(bump)) circle(r=2.4); translate(20*dir(bump)) circle(r=3.5); } }
    translate([0,0,la[0]]) rod(rod_bore,40); wires(6.5,la[0]-1,9);
}

/* Levers, origin at Z, drawn parked. Right one falls clockwise. */
end_x = 81;
tail_end = [end_x,30];
module lever_shape() {
    circle(r=5.5);
    // Arm runs outside the saw and reaches in with a slim hooked nose.
    hull() { circle(d=6); translate(nose_p+4.8*nose_n) circle(d=3); }
    hull() { translate(nose_p) circle(r=0.8,$fn=24); translate(nose_p+4.8*nose_n) circle(r=1.2,$fn=24); }
    rib([0,0],[24,20],7); rib([24,20],[50,37.5],6.5); rib([50,37.5],[70,37],6.5); rib([70,37],tail_end,6);
    rib(fol,fol+8*dir(fall),4); rib(fol+8*dir(fall),[46,34],4);      // straight out of the notch, so it clears both flanks
}
module lever(side) difference() {
    z = side>0 ? lb : la;
    union() {
        scale9(side) {
            slab(z) lever_shape();
        }
        scale9(side) slab(z) rib(tail_end,push_r,5);
        if(side<0) { slab(z) { rib([0,0],[22,16],6); rib([22,16],push_l,5); } }
    }
    translate([0,0,la[0]]) rod(rod_bore,10);
    scale9(side) at(tail_end,la[0]) rod(rod_socket,10);
    if(side>0) at(push_r,la[0]) rod(rod_socket,10); else at(push_l,la[0]) rod(rod_socket,10);
}
module lever_pegs(side) { z = side>0 ? lb : la;    // 3 mm rod, fixed in the lever
    scale9(side) at(tail_end,27.8) cylinder(d=3,h=z[1]-27.8,$fn=32);        // a collar behind the stop rod keeps it on
    at(side>0 ? push_r : push_l,34) cylinder(d=3,h=z[1]-34,$fn=32); }
module scale9(side) if(side>0) children(); else mirror([1,0,0]) children();

/* Strike wheel: tested ratchet inside, 36 locking teeth outside, mirrored winding */
teeth = 36; wheel_r = 36;
module strike_teeth() difference() {
    union() {
        difference() { circle(r=32.4); for(a=[0:90:270]) rotate(a) offset(2) offset(-2) difference() {
            intersection() { circle(r=29); translate([2.5,2.5]) square(40); } circle(r=17); } }
        for(i=[0:teeth-1]) rotate(360/teeth*i) polygon([wheel_r*dir(0),wheel_r*dir(1.0),34*dir(1.9),32*dir(5),31*dir(5),31*dir(-0.2)]);
    }
}
module strike_wheel() difference() {      // turns clockwise under the weight
    union() { slab([gear_z,gear_z+4.2]) strike_teeth();
        translate([0,0,gear_z]) { mirror([1,0,0]) saw9(4.2); cylinder(r=5,h=9); } }
    translate([0,0,gear_z]) journal9(9);
}

/* Anchor, origin at its pivot, drawn at rest with the entry pallet engaged */
anchor_a = 75;
rho = wheel_r*tan(22.5);
Xr = Hr+wheel_r/cos(22.5)*dir(anchor_a);
lift = 2.2/rho*180/PI;                   // clockwise throw
bite = 1.7;
module pallet_blank(a,r0,r1) polygon(concat([for(i=[0:16]) r1*dir(a-26+52*i/16)],[for(i=[16:-1:0]) r0*dir(a-26+52*i/16)]));
entry_a = atan2((Hr+wheel_r*dir(anchor_a+22.5)-Xr).y,(Hr+wheel_r*dir(anchor_a+22.5)-Xr).x);
exit_a = atan2((Hr+wheel_r*dir(anchor_a-22.5)-Xr).y,(Hr+wheel_r*dir(anchor_a-22.5)-Xr).x);
module pallets() {
    difference() { pallet_blank(entry_a-9,rho-1.6,rho); translate(Hr-Xr) circle(r=wheel_r-bite); }
    // The exit face leans 25 degrees so the tooth itself pushes the anchor back.
    difference() { rotate(lift) difference() { pallet_blank(exit_a+9,rho-1,rho+1.9);
            translate(rho*dir(exit_a)) rotate(exit_a+25) translate([-10,-10]) square([10,20]);
            translate(Hr-Xr) circle(r=wheel_r-bite); } }
}
push_l = [38,31];                        // peg of the left lever, relative to Z, parked
push_r = [87,24];                        // peg of the right lever
// Two prints joined by two 1 mm pins and glue: pallets with the nut arm, and the front arms.
module anchor() { anchor_pallets(); anchor_arms(); }
module anchor_pins(z,h) for(a=[60,240]) at(5*dir(a),z) cylinder(d=1.15,h=h,$fn=20);
module anchor_pallets() difference() {
    union() {
        slab([gear_z,gear_z+7]) { pallets(); translate(bob_at) circle(r=7); }
        slab([gear_z+4.4,gear_z+7]) { circle(r=6.6); rib([0,0],(rho-0.8)*dir(entry_a-16),4); rib([0,0],(rho+0.5)*dir(exit_a+18),4); rib([0,0],bob_at,5); }
    }
    translate([0,0,gear_z]) rod(rod_bore,30); anchor_pins(gear_z,20);
    at(bob_at,gear_z-eps) cylinder(d=10.45/cos(30),h=5.6,$fn=6);        // M6 nut returns the anchor
}
module anchor_arms() difference() {
    union() {
        slab([gear_z+7,front_z-0.6]) circle(r=3.6);
        translate([0,0,gear_z+7]) { cylinder(r=6.6,h=1.6); translate([0,0,1.6-eps]) cylinder(r1=6.6,r2=3.6,h=3); }
        slab([33.9,front_z-0.6]) { arm_left(); arm_right(); }
    }
    translate([0,0,gear_z]) rod(rod_bore,30); anchor_pins(gear_z,9.6);
}
bob_at = [-18,6.5];
// Underside of the left arm and top of the right arm are the working faces.
function turn(p,a) = [p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a)];
// The saw lets the levers fall to about 9.8 degrees. Full throw comes a little earlier.
hit_l = Zr+turn(push_l,9.9)-Xr;          // left peg, rising
hit_r = Zr+turn(push_r,-9.6)-Xr;         // right peg, falling
module arm_left()  rotate(lift) { p=hit_l+[0,1.5+2.5]; rib([0,0],[-3,27],5); rib([-3,27],p,5); rib(p-[4,0],p,5); }
module arm_right() rotate(lift) { p=hit_r-[0,1.5+2.5]; rib([0,0],p,5); rib(p-[4,0],p+[5,0],5); }

/* Hammers share one pivot under the strike wheel. "hi" sounds only for the wake alarm. */
Pr = [40,-100];
bar_y = [-116,-132]; bar_z = 16; bar_d = 8; bar_l = [173,200];
tail_v = Hr-Pr;
module hammer(which) difference() {
    z = which=="hi" ? [gear_z+2.2,gear_z+4.2] : [gear_z,gear_z+2.0];
    head = which=="hi" ? [39,-7.4] : [56,-23.4];
    union() {
        slab(z) { circle(r=4.2); polygon([[-3.2,0],[3.2,0],tail_v*(norm(tail_v)-wheel_r+2.6)/norm(tail_v)+[1.0,0],tail_v*(norm(tail_v)-wheel_r+2.6)/norm(tail_v)+[-0.6,0]]);
            if(which=="hi") { rib([0,0],head+[0,5],5); rib(head+[0,5],hold_peg,7); } else { rib([0,0],[50,2],5); rib([50,2],head+[0,5],5); } }
        at(head+[0,5.5],z[0]) hull() { cylinder(d=12,h=20.6-z[0]); translate([0,-4.5,15-z[0]]) cylinder(d=3.5,h=2.4); }
        if(which=="hi") at(hold_peg,gear_z+2.2) { cylinder(d1=7,d2=3,h=15); cylinder(d=3,h=19.2,$fn=32); }
    }
    at(head+[0,5.5],15.2) rotate(30) cylinder(d=10.45/cos(30),h=10,$fn=6);    // M6 nut as ballast
    translate([0,0,gear_z]) rod(rod_bore,8);
}

/* Stop rod hangs from the lever tail behind the works plate. Push it up to silence. */
rod_low = -140;
hold = 7.8;                              // a silent wake alarm holds its hammer up by this angle
hold_peg = [50.5,-1.5];                  // stands on the shelf of the right stop rod
shelf_y = Pr.y+turn(hold_peg,hold).y-1.5;
handle = [end_x+9,rod_low-6];            // outside the cord, which hangs at x = 73.25
module stop_rod(side) scale9(side) difference() {
    top = Zr+tail_end;
    union() {
        slab([30.6,33.4]) { rib([end_x,top.y],[end_x,rod_low+8],5); rib([end_x,rod_low+8],handle,5);
            if(side>0) rib([end_x,shelf_y-1.5],[91.5,shelf_y-1.5],3); }
        at(handle,30.6) { cylinder(r=11.5,h=7); translate([0,0,7-eps]) cylinder(r1=11.5,r2=10,h=2); }
        // Shoulder of the rewind rod. The washer above the main weight lifts it.
        if(side<0) slab([30.6,37.6]) translate([76.2,handle.y-9]) square([12,6]);
    }
    at(handle,31.4) rotate(30) cylinder(d=17.4/cos(30),h=9,$fn=6);    // one M10 nut works the lever
    at([end_x,top.y],30) cylinder(d=3.4,h=5);
}

/* Latch keeps a silenced lever up until its notch has gone by, then the bump frees it. */
Lp = [92,22];
module latch(side) scale9(side) difference() {
    lever_z = side>0 ? lb : la;
    tail_z = side>0 ? la : lb;
    t = Wr+26.6*dir(latch_a);
    union() {
        slab([la[0],lb[1]]) { circle9(Lp,3.6); rib(Lp,[97,2],4); }
        slab(lever_z) polygon([[97,0.6],[88.2,2.8],[88.2,1.8],[90.4,-2.6],[97,-5]]);   // top slopes inwards, so the load locks it
        slab(tail_z) { rib([97,2],[97,-17],4); rib([97,-17],t,4); }
    }
    at(Lp,la[0]) rod(rod_bore,8);
}
module circle9(p,r) translate(p) circle(r=r);
