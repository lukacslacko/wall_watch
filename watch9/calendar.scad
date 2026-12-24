// Calendar of watch 9: 366-day ring, leap star, midnight lever, moon and weekday.
include <layout.scad>
use <works.scad>
use <movement.scad>

/* Year ring. Ring angle 90-day*slot, turns counterclockwise. Slot 0 = 1 January,
   slot 59 = 29 February, slot 365 = 31 December. */
ring_n = 192;                    // internal, module 0.9, drives the 48-tooth sun idler
wall = [110,112.6];
tooth_r = 107.9;
face_r = [99.5,rim_r];
e1 = [57.8,59.0];                // ordinary teeth and the fixed mask
e2 = [59.2,60.2];                // skip tooth
e3 = [60.4,61.4];                // four index arms of the leap star

/* Midnight lever: pivot V, follower on the snail of the wake wheel */
moon_n = 59; moon_r = 29.5;
VM = M-O-V;
moon_a = atan2(VM.y,VM.x);
moon_tip = (norm(VM)-moon_r+1.4)*dir(moon_a+stroke/2);
moon_tip_a = atan2(V.y+moon_tip.y-(M-O).y,V.x+moon_tip.x-(M-O).x);
echo(midnight_stroke_deg=stroke,ring_steps=18.9*2*sin(stroke/2)/(tooth_r*day*PI/180),
     moon_steps=norm(moon_tip)*2*sin(stroke/2)/(2*PI*moon_r/moon_n),tip_a=tip_a);

module saw_ring(n,r0,r1,a0,s) {  // teeth between r0 (tip) and r1, steep face at a0
    for(i=[0:n-1]) rotate(a0+360/n*i) polygon([r1*dir(0),r0*dir(0),r0*dir(s*0.12*360/n),r1*dir(s*0.86*360/n)]);
}
module year_ring() {
    difference() {
        union() {
            slab(pl_c) difference() { circle(r=wall[1],$fn=240); inner_gear(); for(i=[0:35]) rotate(10*i) rib([95,0],[104,0],7); }
            slab([pl_c[1]-eps,dial_z]) difference() { circle(r=wall[1],$fn=240); circle(r=wall[0],$fn=240); }
            // Pushed at the steep face, counterclockwise.
            slab(e1) intersection() { saw_ring(366,tooth_r,wall[0]+0.4,face_a,1); circle(r=wall[0]+0.5); }
            intersection() { translate([0,0,56.7]) linear_extrude(1.1+eps) saw_ring(366,tooth_r,wall[0]+0.4,face_a,1);
                translate([0,0,56.7]) difference() { cylinder(r=wall[0]+0.5,h=1.1+eps); translate([0,0,-eps]) cylinder(r1=wall[0],r2=tooth_r,h=1.1+3*eps,$fn=180); } }
            for(i=[0:5]) rotate(30+60*i) at([wall[0]+1.3,0],dial_z-eps) cylinder(d=2,h=2,$fn=24);
        }
        rotate(face_a-60*day) translate([0,0,e2[0]-0.2]) rotate(star_off) translate([star_r,0,0]) { cylinder(r=5,h=6); translate([2.4,-23,1.2]) cube([8,24,6]); }
    }
}
module inner_gear() fine(ring_n,back=-0.12,add=1.15,ded=0.75);   // the hole of an internal gear

// Four arms index a quarter turn a year. Three carry the skip tooth, the leap arm does not.
module leap_star() difference() {
    union() {
        slab([e3[0]-eps,e3[1]]) { circle(r=1.5); for(a=[0:90:270]) rotate(a) rib([0,0],[-3.7,0],1.3); }
        slab([e2[0],e3[0]+eps]) { circle(r=2.2); for(a=[90:90:270]) rotate(a) skip_tooth(); }
        slab([e3[1]-eps,dial_z+1.4]) intersection() { square(5.6,center=true); circle(r=3.5); }   // flats for the snap spring
        slab([dial_z+1.4-eps,dial_z+2.4]) circle(r=2.7);
    }
    // Screwdriver slot from the centre to one side. It points at the dial centre when February has 29 days.
    slab([dial_z+1.7,dial_z+3]) translate([-3,-0.45]) square([3.8,0.9]);
}
module skip_tooth() polygon([[-1,-1.0],[-4.3,-star_r*sin(star_off)],[-4.3,-star_r*sin(star_off)+1.1],[-1,1.0]]);
// Star springs, in star coordinates: x outwards, y along the ring. The snap spring sits in the
// calendar face and finishes each quarter turn. The stop pawl keeps the star from turning back
// when the skip pawl pushes it.
module leap_spring(c=0) offset(c) { translate([2.65,-2.4]) square([0.9,14]); translate([2.2,11]) square([3.2,4]); }
stop_peg = [[5.2,-15],[5.2,-20]];
module leap_stop() { slab([e3[0]+0.05,e3[1]-0.05]) translate([3.2,-15.5]) square([0.6,14.7]);
    slab([e3[0]+0.05,dial_z-0.1]) rib(stop_peg[0],stop_peg[1],4);
    for(p=stop_peg) at(p,dial_z-0.2) cylinder(d=2.1,h=1.7,$fn=24); }
module on_star() rotate(star_angle) translate([star_r,0,0]) children();

/* Midnight lever, pivot at the origin, drawn dropped. Prints front face down. */
module midnight_lever() difference() {
    union() {
        slab([pl_b[1]+0.6,e2[1]]) {
            circle(r=4.4);
            rib([0,0],F+[5,6],6); rib(F+[5,6],F+[9,3],4);
            rib([0,0],[8,-27],5);
            rib([0,0],leaf_root,5); translate(M-O-V) rotate(moon_tip_a) push_nose(); strut(leaf_root,M-O-V+turn2([30.4,1.4],moon_tip_a),0.8);
        }
        slab(e2) skip_pawl();
        slab([pl_b[0]+0.2,e2[1]]) { rib(F+[5,6],F,4); }
        at(F+[9,3],pl_b[0]+0.2) cylinder(d=2.6,h=4,$fn=24);
    }
    translate([0,0,pl_b[0]]) rod(rod_bore,8);
    slab([pl_b[1]+0.5,e1[1]+0.15]) offset(0.2) pawl_foot();         // seat of the separate ring pawl
    pawl_pins();
}
leaf_root = moon_tip-21*dir(moon_a+stroke/2+90)+3.5*dir(moon_a+180);
function turn2(p,a) = [p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a)];
module strut(p,q,t) { hull() { translate(p) circle(d=t,$fn=16); translate(q) circle(d=t,$fn=16); } translate(p) circle(d=3.4,$fn=24); }
// Pawl nose for the moon disc, in the disc's frame: flat face on y = 0, sloping back on the other side.
module outer_nose() polygon([[27.5,0],[31,0],[31,2.2],[29.6,1.5],[27.5,0.4]]);
// Pushing nose: slim and tilted, because the lever turns it 27 degrees relative to the disc.
module push_nose() translate([28.5,0]) rotate(8) polygon([[-0.1,0],[2.5,0],[2.5,1.6],[1.1,0.9],[-0.1,0.35]]);
// Holding nose for the calendar ring, same shape as the ring pawl.
module inner_nose() polygon([[106.3,0],[109.2,0],[109.2,-0.4],[107.9,-1.2],[106.3,-1.6]]);
moon_step = 360/moon_n;
moon_face = moon_tip_a+lifted(0)*norm(moon_tip)/moon_r+moon_step/4;     // tooth face at rest
moon_hold = moon_face+moon_step*round((35-moon_face)/moon_step)+0.1;
ring_hold = face_a+day*round((180.2-face_a)/day)-0.03;

// Two soft blades that bend independently. The ring pawl (rear) pushes ordinary teeth and rides on
// the mask. The skip pawl (front, part of the lever) meets only the inward tooth of the leap star.
module pawl_foot() rib([6,-20],[8,-27],5);
module pawl_pins() for(p=[[6.4,-21.5],[7.7,-26]]) at(p,e1[0]-1) cylinder(d=1.15,h=5,$fn=20);
module blade(a,r) hull() { translate(V+[8,-27]) circle(d=0.7,$fn=16); translate(r*dir(a)-[0,2.3]) circle(d=0.7,$fn=16); }
module ring_pawl() difference() {
    slab(e1) { pawl_foot(); translate(-V) { blade(tip_a,104.7);
        rotate(tip_a) polygon([[104.1,0],[109.2,0],[109.2,-0.4],[107.9,-1.2],[106,-1.7],[105.2,-2.6],[104.1,-2.6]]); } }
    pawl_pins();
}
module skip_pawl() translate(-V) { blade(tip_a,104.4);
    rotate(tip_a) polygon([[104.1,0],[106.1,0],[106.1,-0.4],[104.6,-2.6],[104.1,-2.6]]); }

// Fixed mask. Holds the ring pawl off all but the last tooth of its stroke.
mask_r = [106.0,107.3];
mask_end = tip_a-0.12-1.6*day-0.78;     // lets the nose out 1.6 steps before the end, below the next tooth face only
module mask_arc() slab(e1) intersection() {
    difference() { circle(r=mask_r[1],$fn=240); circle(r=mask_r[0],$fn=240); }
    polygon([[0,0],130*dir(mask_end),130*dir(-15),130*dir(-28)]);
}

module moon_disc() difference() {
    union() {
        slab([pl_e[0],e2[1]]) { circle(r=moon_r-2.3); rotate(moon_face) saw_moon(); }
        tube(0,4,pl_e[0],dial_z+dial_h+2.4);
    }
    translate([0,0,pl_e[0]]) rod(rod_bore,20);
    slab([e2[1]-0.4,e2[1]+0.01]) for(s=[-1,1]) translate([15.2*s,0]) circle(d=17.9);   // seats for moon_spots
    translate([0,0,dial_z+dial_h+0.8]) for(a=[0:45:135]) rotate(a) cube([12,0.8,4],center=true);
}
module saw_moon() mirror([0,1]) saw_out(moon_n,moon_r-2.4,moon_r);
module saw_out(n,r0,r1) for(i=[0:n-1]) rotate(360/n*i) polygon([(r0-1)*dir(0),r1*dir(0),r1*dir(0.12*360/n),r0*dir(0.86*360/n),(r0-1)*dir(360/n)]);

// Weekday star in two levels. The finger on the rewind wheel pushes the large star clockwise once a
// day, for a good half of the step. The snap star in front of it carries the spring, which does the rest.
// Its flanks slope 35 degrees everywhere, enough to slide on whatever the friction.
star7 = 25.6;
module star_outline() offset(0.8) offset(-0.8) difference() { circle(r=star7);
    for(i=[0:6]) rotate(280+360/7*(i+0.5)) translate([star7+3.5,0]) circle(r=9.4); }
snap_z = [59.0,61.2];            // between the finger and the dial
snap_r = 8; snap_slope = 35;     // radius of the valleys
function snap_at(t) = snap_r*exp(tan(snap_slope)*t*PI/180);     // t degrees from a valley
module snap_outline() rotate(week_nose) offset(0.4) offset(-0.4) polygon([for(i=[0:6]) each concat(
    [for(k=[0:7]) snap_at(180/7*k/8)*dir(360/7*i+180/7*k/8)],[for(k=[8:-1:1]) snap_at(180/7*k/8)*dir(360/7*(i+1)-180/7*k/8)])]);
module week_star() difference() {
    union() {
        slab([pl_e[0],snap_z[0]]) star_outline();
        slab([snap_z[0]-eps,snap_z[1]-0.8]) snap_outline();
        for(i=[1:4]) slab([snap_z[1]-0.8-eps,snap_z[1]-0.8+0.2*i]) offset(delta=-0.35*i) snap_outline();   // lead-in for the spring
        tube(0,4,pl_e[0],dial_z+dial_h+3.4);
    }
    translate([0,0,pl_e[0]]) rod(rod_bore,20);
    flats(4,dial_z+dial_h+1,dial_z+dial_h+4);
}

module sect(r,R,a,b) polygon(concat([for(i=[0:12]) R*dir(a+(b-a)*i/12)],[for(i=[12:-1:0]) r*dir(a+(b-a)*i/12)]));
mask_peg = [96.3*dir(-26.2),96.3*dir(-31)];   // clear of the alarm dial windows
module mask() { mask_arc(); slab(e1) { sect(103.5,107.3,-28,-22); sect(95,104,-28,-24.5); }
    slab([e1[0],dial_z-0.1]) rib(mask_peg[0],mask_peg[1],5);
    for(p=mask_peg) at(p,dial_z-0.2) cylinder(d=2.1,h=1.7,$fn=24); }
// Fixed finger that turns the leap star a quarter once a year.
index_a = 215;                   // reached by the star early in October
index_peg = [96.3*dir(index_a),96.3*dir(index_a-5)];
module index_finger() { slab([e3[0],e3[1]-0.05]) hull() { translate(96.3*dir(index_a)) circle(r=1.8,$fn=24); translate(106.3*dir(index_a)) circle(r=0.7,$fn=24); }
    slab([e3[0],dial_z-0.1]) rib(index_peg[0],index_peg[1],5);
    for(p=index_peg) at(p,dial_z-0.2) cylinder(d=2.1,h=1.7,$fn=24); }

/* Three detents plug into the back of the dial. Positions relative to O. */
Dw = D7-O; Dm = M-O;
det_root = [[-94,8],[69.7,66.3],[-95,24]];
det_z = [snap_z[0]+0.6,pl_e[0],pl_e[0]];
// The weekday spring is a long blade that passes the snap star at a tangent and trails its turn.
// Drawn free: the nose stands week_preload deeper than the valley, so the spring always presses.
week_blade = 1.8; week_preload = 1.2; week_tip = 1.2; week_off = 10.3;
week_run = heading(det_root[0],Dw)+asin(week_off/norm(Dw-det_root[0]));      // direction of the blade
week_nose = week_run+90;                                                     // direction of the nose from the star
module week_spring() { foot = Dw+week_off*dir(week_nose);
    rib(det_root[0],foot+3*dir(week_run),week_blade);
    hull() { translate(Dw+(snap_r+week_tip/cos(snap_slope)-week_preload)*dir(week_nose)) circle(r=week_tip,$fn=40);
        for(s=[-2.8,2.8]) translate(foot+s*dir(week_run)) circle(d=week_blade,$fn=24); } }
det_peg = [[[-94,8],[-94,0]],[[69.7,66.3],[62.5,71.5]],[[-94,24],[-90,31]]];
function detent_z(k) = det_z[k];         // underside, on the bed
module detent(k) {
    slab(k==0 ? [det_z[0],snap_z[1]] : [pl_e[0],e1[1]]) {
        if(k==0) week_spring();
        if(k==1) { translate(Dm) rotate(moon_hold) outer_nose(); strut(det_root[1],Dm+turn2([30.4,1.4],moon_hold),0.8); }
        if(k==2) { rotate(ring_hold) inner_nose(); strut(det_root[2],turn2([106.6,-1.2],ring_hold),0.8); }
    }
    slab([det_z[k],dial_z-0.1]) rib(det_peg[k][0],det_peg[k][1],5);
    for(p=det_peg[k]) at(p,dial_z-0.2) cylinder(d=2.1,h=1.7,$fn=24);
}
