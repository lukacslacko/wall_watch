// Frames of watch 9: base, lower front frame, upper plate and works plate.
include <layout.scad>
use <../watch8/watch8.scad>
use <alarm.scad>

axes = [E0,A,hook_at,pend_at,B];
rim_c = rim_r-4.5;
function on_oval(y) = y>=shoulder_y ? rim_c : rim_c*sqrt(1-pow((shoulder_y-y)/(shoulder_y-tip_y-4.5),2));
function pair(y) = [[on_oval(y),y],[-on_oval(y),y]];
base_top = 156;
split_y = 58;
low_posts = concat(pair(-83.8),pair(5),pair(45));           // base to lower frame
high_posts = concat(pair(112),pair(148));                   // base to upper plate
lap = pair(split_y+4);                                      // half lap between the frames
pillars = concat([for(a=[20,90,160]) O+rim_c*dir(a)],pair(72),pair(130));  // upper plate to works plate
wall_low = concat(pair(130),pair(-45));                     // M4 to the wall
hang = O+rim_c*dir(90);
wall_high = [for(a=[78,102]) O+rim_c*dir(a)];               // M4 with a spacer to the wall
bosses = [E0,A,hook_at,pend_at];
hook_shoe = hook_at+[-5,-20];
Ha = O+[55.0852,-7.39325];  // anchor pivot, see alarm.scad
Hp = O+[40,-100];           // hammer pivot

module ring_band(w=rim_w) difference() { polygon(oval()); polygon(oval(w)); }
module below(y) intersection() { children(); translate([-200,-200]) square([400,200+y]); }
module above(y) intersection() { children(); translate([-200,y]) square([400,400]); }
module pads(p,d) for(q=p) translate(q) circle(d=d);

/* Tracery. Symmetric arcs meet at the arbors, straight ribs only where a load runs. */
module lower_lines(w) {
    for(s=[-1,1]) { arc_rib(pend_at,[s*rim_c,shoulder_y],s*26,w); arc_rib(E0,[s*on_oval(5),5],s*-9,w); }
    rib(pend_at,E0,w); rib(pend_at,[0,tip_y+5],w); arc_rib(hook_at,[-rim_c,45],-8,w); arc_rib(E0,hook_at,-5,w);
    arc_rib(E0,[3,33],3,w); arc_rib([3,33],[rim_c,45],5,w);
}
module base() difference() {
    union() {
        translate([0,0,back_face-base_h]) linear_extrude(base_h) {
            below(base_top) ring_band();
            arc_rib([-rim_c,base_top-5],[rim_c,base_top-5],-26,10);
            lower_lines(9);
            for(s=[-1,1]) arc_rib(Cx,[s*rim_c,shoulder_y],s*-12,9);
            rib(Cx,[0,base_top-29],9);
            arc_rib([3,33],Cx,-7,7);
            translate(return_at-[13.5,1.5]) square([15,6]);
            pads(concat(low_posts,high_posts,wall_low),11); pads(bosses,12); translate(B) circle(d=12); translate(Cx) circle(d=16);
            arc_rib(B,[rim_c,shoulder_y],-4,7); rib(hook_shoe,hook_at,6);
            arc_rib(E0,A,3,9); arc_rib(A,[on_oval(5),5],-5,9);
        }
        for(p=axes) at(p,back_face-eps) cylinder(d=3.6,h=0.6+eps);
        for(y=[-18,18]) at([0,y],back_face-eps) cylinder(d=3.6,h=0.4+eps);     // hook-side cheeks of watch 8
        at(hook_shoe,back_face-eps) cylinder(d=3.6,h=0.4+eps);
        at([-3,32],back_face-eps) cylinder(d=3,h=0.4+eps);
        at([3,33],back_face-eps) cylinder(d=4,h=6-back_face+eps);              // banking pin
        return_socket();
        at(Cx,back_face-eps) cylinder(d=7,h=4+0.6-0.0+0.0+eps);
        for(p=concat(low_posts,high_posts)) at(p,back_face-eps) cylinder(d=9,h=front_face-back_face);
    }
    for(p=concat(low_posts,high_posts)) at(p,back_face-base_h-eps) { cylinder(d=screw_bore,h=20); cylinder(d=6.3,h=3.3+eps); }
    for(p=wall_low) at(p,back_face-base_h-eps) cylinder(d=4.5,h=8);
    for(p=axes) at(p,back_face+0.6-3) cylinder(d=pin_socket,h=4,$fn=120);
    at(Cx,back_face-3) cylinder(d=rod_socket,h=10);
}
return_at = [-30,36];
module lower_front() difference() {
    union() {
        translate([0,0,front_face]) linear_extrude(plate_h) {
            below(split_y+10) difference() { ring_band(); }
            lower_lines(6); arc_rib(E0,A,3,6); arc_rib(A,[on_oval(5),5],-5,6); arc_rib(A,[rim_c,45],-6,6);
            pads(concat(low_posts,lap),10); pads(bosses,10); rib(hook_shoe,hook_at,6); arc_rib(hook_shoe,[-on_oval(5),5],4,6);
        }
        for(p=bosses) at(p,front_face-0.6) cylinder(d=3.6,h=0.6+eps);
        for(y=[-18,18]) at([0,y],2.4+4) cylinder(d=3.6,h=front_face-6.4+eps);
        at(hook_shoe,6.4) cylinder(d=3.6,h=front_face-6.4+eps);
        guide(mid_front);
    }
    for(p=concat(low_posts,lap)) at(p,front_face-eps) cylinder(d=screw_bore,h=10);
    for(p=bosses) at(p,front_face-0.6-eps) cylinder(d=pin_bore,h=10,$fn=120);
    translate([0,0,front_face+plate_h/2]) linear_extrude(9) above(split_y-2.2) square(400,center=true);
}
module upper_lines(w) {
    for(s=[-1,1]) {
        q = [s*45,G.y];
        arc_rib(q,[s*rim_c,148],s*6,w); arc_rib(q,[s*rim_c,72],s*-6,w); arc_rib(q,O,s*-8,w);
        arc_rib(O,O+rim_c*dir(90-s*70),s*8,w); arc_rib(T,O+rim_c*dir(90-s*30),s*5,w);
    }
    rib(O,hang,w);
}
module upper_plate() difference() {
    union() {
        translate([0,0,front_face]) linear_extrude(plate_h) {
            above(split_y-2) ring_band(); upper_lines(8);
            pads(concat(high_posts,lap),10); pads(pillars,11); pads(wall_high,12);
            for(p=[G,H,O,T]) translate(p) circle(d=14);
            pads(stop_at,8);
            translate(Cx) circle(d=30); for(s=[-1,1]) rib(Cx,[s*45,G.y],8);
            arc_rib(B,Cx,-4,7); arc_rib(B,[rim_c,72],-3,7); translate(B) circle(d=10);
            arc_rib([45,G.y],Ha,4,7); translate(Ha) circle(d=10); arc_rib(Ha,O,-4,6);
            arc_rib(Hp,[45,G.y],-5,7); arc_rib(Hp,[rim_c,72],6,7); translate(Hp) circle(d=12);
        }
        at(B,front_face-0.6) cylinder(d=3.6,h=0.6+eps);
        for(s=[-1,1]) arc9(s);
    }
    for(p=concat(high_posts,lap,pillars)) at(p,front_face-eps) cylinder(d=screw_bore,h=10);
    for(p=pillars) at(p,front_face-eps) rotate(30) cylinder(d=5.7/cos(30),h=2.4,$fn=6);
    for(p=wall_high) at(p,front_face-eps) cylinder(d=4.5,h=10);
    for(p=hangers) at(p,front_face-eps) { cylinder(d=screw_bore,h=10); cylinder(d1=6.6,d2=3.4,h=1.9); }
    at(Cx,front_face-eps) cylinder(d=23,h=10);
    for(p=concat([G,H,O,T,Ha,Hp],stop_at)) at(p,front_face+0.8) cylinder(d=rod_socket,h=10);
    at(B,front_face-0.6-eps) cylinder(d=pin_bore,h=10,$fn=120);
    translate([0,0,front_face-eps]) linear_extrude(plate_h/2+0.1) below(split_y+10.2) square(500,center=true);
}
hangers = [for(s=[-1,1],i=[0,1]) O+[s*[47,55][i],[-116,-132][i]+7.2]];   // M3 x 16 countersunk, bars hang from them
// End stops of the summer time lever are two 3 mm rods. They also hold the plate with the
// hump that the lever snaps over. The lever rides 2.2 in front of the upper plate.
stop_e = [summer+grip-asin(5.5/58)-0.1,winter+grip+asin(5.5/67)+0.1];
stop_at = [T+58*dir(stop_e[0]),T+67*dir(stop_e[1])];
module dst_hump() difference() {
    a = [summer+grip+4.4,winter+grip-4.4];
    union() {
        slab([mid_front,mid_front+1]) { for(p=stop_at) translate(p) circle(d=8); translate(T) for(i=[0:7]) rib((58+9*i/8)*dir(stop_e[0]+(stop_e[1]-stop_e[0])*i/8),(58+9*(i+1)/8)*dir(stop_e[0]+(stop_e[1]-stop_e[0])*(i+1)/8),7); }
        hull() { slab([mid_front,mid_front+0.2]) translate(T) for(q=a) rib(59*dir(q),65*dir(q),0.4);
                 slab([mid_front,mid_front+2.7]) translate(T) for(q=[a[0]+1.9,a[1]-1.9]) rib(60*dir(q),64*dir(q),0.4); }
    }
    for(p=stop_at) at(p,mid_front) rod(rod_socket,4);
}
// Arms carrying the chime hangers from the rim.
module arc9(s) translate([0,0,front_face]) linear_extrude(plate_h) {
    rib([s*rim_c,72],O+[s*55,-124.8],6); rib(O+[s*55,-124.8],O+[s*47,-108.8],6);
}

/* Works plate. Nearly every arbor of the dial lies on one ring of radius 64.8. */
posts_low = [O+[-31.5,-74],O+[31.5,-74]];
posts_high = [O+[-49,65.5],O+[49,65.5]];
runners = [for(a=[45,90,135,225,315]) O+99*dir(a)];
latch_at = [92,22];
module sweep(p,a0,a1,r=3.2) for(i=[0:7]) hull() for(j=[i,i+1]) rotate(a0+(a1-a0)*j/8) translate(p) circle(r=r);
module works_plate() difference() {
    union() {
        translate([0,0,front_z]) linear_extrude(plate_h) {
            above(shoulder_y) ring_band();
            arc_rib([-rim_c,shoulder_y+5],[rim_c,shoulder_y+5],22,9);
            translate(O) difference() { circle(r=sub_r+5,$fn=180); circle(r=sub_r-5,$fn=180); }
            rib(O,T,9); rib(O,Cx,9); translate(O) circle(r=14); translate(Cx) circle(r=12); translate(T) circle(r=14);
            for(s=[-1,1]) translate(O) {
                rib(64*dir(90-s*45),rim_c*dir(90-s*45),8);
                arc_rib(sub_r*dir(90-s*77),rim_c*dir(90-s*70),s*3,7);
                arc_rib([s*45,G.y-O.y],[s*rim_c,72-O.y],s*-8,8);
                rib([s*49,65.5],58*dir(90-s*42),7); rib([s*31.5,-74],[s*28,-58],7);
            }
            rib(T,hang,8); translate(J) circle(d=11); rib(J,O,7);
            translate(Ha) circle(d=10); rib(Ha,O+[62,-14],7);
            pads(pillars,11); pads(concat(posts_low,posts_high),10); pads([G,H],14); translate(Z) circle(d=11);
            for(s=[-1,1]) translate(O) { translate([s*latch_at.x,latch_at.y]) circle(d=9); rib([s*latch_at.x,latch_at.y],[s*95,32],6); }
        }
        for(p=pillars) at(p,mid_front) cylinder(d=9,h=front_z-mid_front+eps);
        for(p=[G,H]) at(p,front_z-0.6) cylinder(d=8,h=0.6+eps);
    }
    for(p=pillars) at(p,mid_front-eps) { cylinder(d=screw_bore,h=40); at([0,0],works_z-mid_front-1.9) cylinder(d1=3.4,d2=6.6,h=1.9+2*eps); }
    for(p=concat(posts_low,posts_high)) at(p,front_z-eps) { cylinder(d=screw_bore,h=10); rotate(30) cylinder(d=5.7/cos(30),h=2.5,$fn=6); }
    at(O,front_z-eps) cylinder(r=8.4,h=10);
    at(Cx,front_z-eps) cylinder(r=6.9,h=10);
    at(T,front_z-eps) cylinder(r=9.5,h=10);        // the small gear of the sun idler goes in through here
    for(p=[G,H,Ha]) at(p,front_z-0.6-eps) cylinder(d=rod_socket,h=3.6);
    for(p=[W,R,D7,M,J,Z,O+latch_at,O+[-latch_at.x,latch_at.y]]) at(p,front_z+0.8) cylinder(d=rod_socket,h=10);
    for(p=runners) at(p,front_z+0.8) cylinder(d=4.2,h=5);
    // Windows for the lever pegs that reach the parts behind the plate
    translate([0,0,front_z-eps]) linear_extrude(plate_h+2*eps) translate(Z) {
        sweep([81,30],4,-12.5); sweep([87,24],4,-12.5); sweep([-81,30],-4,12.5); sweep([38,31],-4,12.5);
    }
}
// Peg that carries the calendar ring. Five are pushed into the works plate.
module runner() { translate([0,0,front_z+0.9]) cylinder(d=4,h=4); translate([0,0,works_z]) cylinder(d1=8,d2=5,h=pl_c[0]-works_z-0.25); }
// Bridge over the minute saw. It carries the front end of the 25-minute rod.
module cock() difference() {
    slab(pl_c) { rib(posts_low[0],Cx,8); rib(posts_low[1],Cx,8); translate(Cx) circle(d=12); pads(posts_low,7.6); }
    for(p=posts_low) at(p,pl_c[0]-eps) cylinder(d=screw_bore,h=5);
    at(Cx,pl_c[0]-eps) cylinder(d=rod_socket,h=2.4);
}
module dial_post(z0,z1) difference() { cylinder(d=6.6,h=z1-z0); rod(screw_bore,z1-z0); }
