// Going train, winding stage and frames of watch 9.
include <layout.scad>
// Tested geometry comes straight from watch 8 and is not copied here.
use <../watch8/watch8.scad>

// 98-tooth wheel of watch 7/8 with a 15-tooth pinion and two drive dogs in front.
module third9() {
    difference() {
        union() {
            linear_extrude(2) gear(98,d_inner=26,backlash=0.14,spoke_width=6);
            linear_extrude(12.4) gear(15);
            for(s=[-1,1]) translate([s*5,0,12.4-eps]) cylinder(d=3.2,h=2.6);
        }
        journal9(12.4);
    }
}
module journal9(h) {
    rod(rod_bore,h);
    translate([0,0,-eps]) cylinder(d1=rod_bore+1,d2=rod_bore,h=0.4);
    translate([0,0,h-0.4+eps]) cylinder(d1=rod_bore,d2=rod_bore+1,h=0.4);
}
// Interior sawteeth, hub and height are those of the tested ratchet.
module saw9(z) {
    translate([0,0,z-eps]) linear_extrude(4.4+eps)
        polygon([for(k=[0:11],j=[0:15]) (14.4-2*j/15)*dir(30*k+2*j)]);
}
module ratchet9() {
    difference() {
        union() {
            linear_extrude(4.2) gear(64,d_inner=35,backlash=0.14,spoke_width=5);
            saw9(4.2);
            cylinder(r=5,h=9);
        }
        journal9(9);
    }
}
// Tested drum with a shorter winding track and a second cord hole. Pegs, bore and openings unchanged.
module barrel9() {
    h = barrel_h;
    difference() {
        union() {
            cylinder(r=drum_r,h=h,$fn=180);
            cylinder(r=flange_r,h=1.6,$fn=180);
            translate([0,0,1.6-eps]) cylinder(r1=flange_r,r2=drum_r,h=4+eps,$fn=180);
            translate([0,0,h-1.6]) cylinder(r=flange_r,h=1.6,$fn=180);
            for(a=[30:60:330]) at(22.7*dir(a),-4) {
                cylinder(d1=3.2,d2=4,h=0.4);
                translate([0,0,0.4-eps]) cylinder(d=4,h=3.6+2*eps);
            }
        }
        journal9(h);
        for(a=[0:60:300]) at(17.5*dir(a),-eps) cylinder(r=7.4,h=h+2*eps);
        at([20,0],7.4) rotate([0,90,0]) cylinder(d=2.4,h=14,$fn=30);                    // weight cord
        rotate(180) at([20,0],12.2) rotate([0,90,0]) cylinder(d=2.4,h=14,$fn=30);        // pull cord, wound the other way
        for(a=[0:6:354]) at((flange_r+0.6)*dir(a),h-1.7) cylinder(r=1.15,h=2,$fn=24);
    }
}
// Minute arbor, power side: 36 teeth driven by the 64-tooth winding wheel.
// Six printed fingers click into 60 notches on the minute tube, one per minute.
clutch_r = 13;
module centre_wheel() {
    difference() {
        union() {
            linear_extrude(4.2) difference() { gear(36,backlash=0.14); circle(r=17.2); }
            linear_extrude(4.2) for(a=[0:120:240]) rotate(a) clutch_finger();
        }
    }
}
module clutch_finger() {
    difference() { sector9(clutch_r+1.1,clutch_r+2.3,0,72); }
    sector9(clutch_r+1.1,17.6,66,84);
    hull() { translate((clutch_r+1.7)*dir(1)) circle(r=0.6,$fn=24);
             translate((clutch_r+0.25)*dir(1)) circle(r=0.35,$fn=24); }
}
module sector9(r,R,a,b,n=36) {
    polygon(concat([for(i=[0:n]) R*dir(a+(b-a)*i/n)],[for(i=[n:-1:0]) r*dir(a+(b-a)*i/n)]));
}
