// Dial works of watch 10: motion work, alarm day wheel and sun. Unchanged from watch 9 where possible.
// Every module is centred on its own arbor and drawn at its installed height.
include <layout.scad>
include <sun_zurich.scad>
use <movement.scad>

module tube(r0,r1,z0,z1) { translate([0,0,z0]) difference() { cylinder(r=r1,h=z1-z0); translate([0,0,-eps]) cylinder(r=r0,h=z1-z0+2*eps); } }
module notches(n,z0,z1) {   // pairs with clutch_finger(), clutch_r = 13
    slab([z0,z1]) difference() { circle(r=12.9); for(i=[0:n-1]) translate(12.9*dir(360/n*i)) circle(r=0.55,$fn=16); }
}
module web(R,r,n,w) {       // lightening windows between hub r and rim R
    for(i=[0:n-1]) rotate(360/n*(i+0.5)) offset(2) offset(-2) intersection() {
        difference() { circle(r=R); circle(r=r); }
        polygon([[0,0],2*R*dir(180/n),2*R*dir(0),2*R*dir(-180/n)]);
        rotate(-180/n) translate([0,w/2]) square(2*R);
        rotate(180/n) mirror([0,1]) translate([0,w/2]) square(2*R);
    }
}
bore = rod_bore/2;
r1 = 3.0;               // innermost tube, minute hand and sunrise marker
r2 = [r1+gap,4.5];      // next tube, hour hand and sunset marker
r3 = [r2[1]+0.35,6.3];  // outer tube, 24 h pointer and calendar idler

/* Motion work */
module minute_tube() {
    difference() {
        union() {
            notches(60,gear_z,gear_z+4.2);
            tube(0,4.6,gear_z,pl_c[0]+eps);
            slab(pl_c) fine(15);
            translate([0,0,pl_c[0]-2.4]) cylinder(r1=4.6,r2=6.8,h=2.4+eps);
            tube(0,r1,pl_c[0],76.4+up);
        }
        translate([0,0,gear_z]) rod(rod_bore,75);
        flats(r1,74+up,77+up);
    }
}
module flats(r,z0,z1) for(s=[0,180]) rotate(s) translate([r-0.7,-10,z0]) cube([10,20,z1-z0]);
module motion_wheel() difference() {
    union() {
        slab(pl_c) difference() { fine(45); web(16.8,8,4,4); }
        slab([pl_c[0],pl_b[1]]) fine(12);
    }
    translate([0,0,pl_c[0]]) rod(rod_bore,12);
}
module hour_wheel() difference() {
    union() { slab(pl_a) difference() { rotate(h0) fine(48); web(18.4,8,4,4); } tube(0,r2[1],pl_a[0],73.2+up); }
    translate([0,0,pl_a[0]]) rod(2*r2[0],30);
    flats(r2[1],71+up,74+up);
}

/* 24 h wheel under the alarm dial. Its two fingers push the weekday and the date at midnight. */
hub_r = 6.6;
module finger(r,root,w0,w1) hull() { translate([root,-w0/2]) square([0.1,w0]); translate([r-w1/2,0]) circle(d=w1,$fn=32); }
module day_wheel() difference() {
    union() {
        slab(pl_a) difference() { rotate(w0) fine(96); web(38.4,20,6,6); }
        cylinder9(hub_r,pl_a[0],dial_z-0.2);
        translate([0,0,dial_z-0.2-eps]) linear_extrude(1.9) circle(r=hub_r,$fn=6);
        slab([pl_a[0],58.9]) rib([0,36],[0,40.4],3);                 // weekday, straight up at 00:00
        slab(pl_a) rib([0,20],[0,40],7);
        rotate(heading(W,P0)) slab([pl_a[0],gf_z[1]-0.2]) finger(44.2,37.5,3.2,1.3);      // date, points at the date wheel at 00:00
    }
    translate([0,0,pl_c[0]]) rod(2*(4.2+gap),30);
    click_pins(pl_a[0]-1,3);
}
module click_pins(z,h) for(a=[45:90:315]) at(17.9*dir(a),z) cylinder(d=1.25,h=h,$fn=20);
// Two sprung fingers, pinned behind the day wheel with 1 mm wire. Clicks every 15 minutes.
module click_ring() difference() {
    slab([pl_c[0]+0.2,pl_a[0]]) { clutch(2,3.75); ring(16.4,19.4,0,360,90); }
    click_pins(pl_c[0],9);
}
module cylinder9(r,z0,z1) translate([0,0,z0]) cylinder(r=r,h=z1-z0);
// n fingers, the k-th shifted by k*s so two fingers halve the click spacing.
module clutch(n,s=0) for(k=[0:n-1]) rotate(360/n*k+(k>0?s:0)) {
    difference() { ring(14.1,15.3,0,72); }
    ring(14.1,19.4,66,84);
    hull() { translate(14.7*dir(1)) circle(r=0.6,$fn=24); translate(12.9*dir(1)) circle(r=0.5,$fn=24); }
}
module ring(r,R,a,b,n=36) polygon(concat([for(i=[0:n]) R*dir(a+(b-a)*i/n)],[for(i=[n:-1:0]) r*dir(a+(b-a)*i/n)]));
/* Sun dial */
module sun_wheel() difference() {
    union() { slab(pl_b) difference() { rotate(t0) fine(96); web(38.4,10,5,6); } tube(0,r3[1],pl_b[0],67+up); tube(0,8.3,pl_b[1]-eps,dial_z-1.3);   // shoulder runs against the dial
        // finger for the moon star, points at it at midnight
        rotate(heading(T,S)) { slab(pl_b) rib([12,0],[40,0],6); slab([pl_b[1]-eps,58.9]) finger(24.2,12,4,1.6); } }
    translate([0,0,pl_b[0]]) rod(2*r3[0],20);
    flats(r3[1],65.2+up,68+up);
}
module sun_idler() difference() {
    union() {
        slab([sun_z[3],pl_c[1]]) circle(r=6.4);
        slab([sun_z[3],sun_z[3]+3]) fine(18);
        translate([0,0,sun_z[3]+3-eps]) cylinder(r1=8,r2=6.4,h=2);
        slab(pl_c) difference() { fine(48,back=0.12,add=0.8); web(18.4,8.5,4,4); }
    }
    translate([0,0,sun_z[3]]) rod(2*r3[0],30);
}
// Gear and two flat cams, stacked on two 1 mm pins and glued.
module cam_wheel() { cam_gear(); cam("set"); cam("rise"); }
module cam_pins(z,h) for(s=[-1,1]) at([2.95*s,0],z) cylinder(d=1.15,h=h,$fn=20);
module cam(which) difference() {
    slab(which=="set" ? [sun_z[1],sun_z[1]+3] : [sun_z[0],sun_z[1]]) difference() { polygon(which=="set" ? cam_set : cam_rise);
        translate(which=="set" ? [17,0] : [17,0]) circle(d=1.6,$fn=20); }   // witness hole, facing the 24 h axis on 1 January
    translate([0,0,sun_z[0]]) rod(rod_bore,20); cam_pins(sun_z[0]-1,20);
}
module cam_gear() difference() {
    union() {
        slab([sun_z[1]+3,sun_z[3]+eps]) circle(r=3.9);
        slab([sun_z[3],sun_z[3]+3]) difference() { rotate(c0) fine(72); web(29,9,5,5); }
    }
    translate([0,0,sun_z[0]]) rod(rod_bore,20); cam_pins(sun_z[0]-1,12);
}
arm_l = 57;
// Loose rings that keep neighbours apart: idler to 24 h wheel, and the cap of the minute clutch.
module sun_ring() tube(r2[1]+0.35,6.2,pl_c[1]+0.15,pl_b[0]-0.15);
module clutch_cap() tube(4.72,19,gear_z+4.4,gear_z+5.4);      // glued to the minute tube in front of the centre wheel
// Drawn with the contact edge along +X. The cam is on the +Y side of the sunset arm.
module sunset_arm() difference() {
    union() {
        slab([sun_z[2],sun_z[2]+3]) { circle(r=6.6); polygon([[0,-6],[0,0],[arm_l,0],[arm_l,-3.4]]); }
        slab([sun_z[1]+0.2,sun_z[2]+eps]) polygon([[11,-5.4],[11,0],[arm_l,0],[arm_l,-3.4]]);
        tube(0,r2[1],sun_z[2],70+up);
        slab([sun_z[1]+0.2,sun_z[2]+3]) translate([30,-7.4]) circle(r=7);
    }
    at([30,-7.4],sun_z[1]+1.2) rotate(30) cylinder(d=10.45/cos(30),h=9,$fn=6);
    translate([0,0,sun_z[2]]) rod(2*r2[0],50);
    rotate(-(winter-sun_a0+15*set_min-180)) flats(r2[1],68+up,71+up);
}
module sunrise_arm() difference() {
    union() {
        slab([sun_z[0]+0.2,sun_z[1]-0.2]) { circle(r=4.2); polygon([[0,3.6],[0,0],[arm_l,0],[arm_l,3.4]]); }
        tube(0,r1,sun_z[0]+0.2,73+up);
        tube(0,3.85,sun_z[0]+0.2,sun_z[2]-0.2);              // keeps the sunset arm forward
        slab([sun_z[0]+0.2,sun_z[1]-0.2]) rib([0,0],[-24,0],5);
        slab([sun_z[0]+0.2,sun_z[0]+6.4]) translate([-30,0]) circle(r=7);
    }
    at([-30,0],sun_z[0]+1.2) rotate(30) cylinder(d=10.45/cos(30),h=9,$fn=6);
    translate([0,0,sun_z[0]]) rod(rod_bore,60);
    rotate(-(winter+sun_a0+15*rise_max-180)) flats(r1,71+up,74+up);
}
// No springs: an M6 nut in each arm lets gravity press both edges onto the cams.

// Summer time lever: carries the cams round the 24 h axis by exactly 15 degrees.
carrier_z = [13,17];
module dst_lever() difference() {      // cam line along +X
    union() { at([sun_d,0],carrier_z[1]-eps) cylinder(r=6,h=1.8); slab(carrier_z) {
        circle(r=6);
        rib([0,0],[sun_d,0],8);
        translate([sun_d,0]) circle(r=6);
        rib([0,0],80*dir(grip),8);
        rib([sun_d,0],46*dir(grip),5);
        translate(82*dir(grip)) circle(r=8);
    } }
    translate([0,0,carrier_z[0]]) rod(rod_bore,4);
    at([sun_d,0],carrier_z[0]+0.8) rod(rod_socket,6);        // glue the cam arbor here
}
