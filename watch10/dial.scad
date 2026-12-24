// Dial, season picture mark, numeral disc and hands of watch 10. Fronts print face down.
include <layout.scad>
include <sun_zurich.scad>
use <works.scad>
use <date.scad>
use <alarm.scad>
use <frame.scad>

top_z = dial_z+dial_h;           // 68.2, front of the dial
ink = 0.6;                       // depth of the second colour
face = "Liberation Sans:style=Bold";
months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
dial_r = 119;
win_r = 28.8;                    // opening for the turning alarm numerals
view = [101.6,116.4,23.5];       // window for the seasons: inner and outer radius, half angle
num_x = 7.9; num_y = date_window_y();
pillars9 = [[-49,65.5],[49,65.5],[-80,0]];
rest9 = [-57.5,-57];

module label(s,h,a=0,f=face) rotate(a) text(s,size=h,font=f,halign="center",valign="center",$fn=24);
module around(r,a) rotate(a-90) translate([0,r]) children();

/* Everything in the second colour, centred on O */
module dial_ink() {
    for(i=[0:59]) around(i%5==0 ? 97 : 97.8,90-6*i) square([i%5==0 ? 2.2 : 0.8,i%5==0 ? 5 : 3.4],center=true);
    for(h=[1:11]) translate(109*dir(90-30*h)) label(str(h),12);
    translate(T-O) sun_scale();
    translate(D7-O) week_scale();
    translate(R-O) month_scale();
    translate(M-O) moon_stars();
    translate(W-O+[0,win_r+0.4]) polygon([[-2.6,3.6],[2.6,3.6],[0,0]]);
    difference() { offset(1.3) date_windows(); offset(0.3) date_windows(); }
    difference() { offset(delta=1.1) season_window(); offset(delta=0.2) season_window(); }
    translate([0,view[0]]) polygon([[-2,-0.4],[2,-0.4],[0,4]]);
}
module date_windows() for(s=[-1,1]) translate([s*num_x,num_y]) offset(0.8) square([6.4,9.8],center=true);
module season_window() difference() { offset(2) offset(-2) band(view[0],view[1],90-view[2],90+view[2]);
    translate([0,view[0]]) polygon([[-2.4,-1],[2.4,-1],[0,4.6]]); }
module month_scale() for(m=[0:11]) { around(23.6,90-30*m) label(months[m],3.9); around(17.4,90-30*m) circle(d=1.4,$fn=20); }
// 24 h, noon on top, midnight below
module sun_scale() {
    for(h=[0:23]) around(27.6,90-15*(h-12)) square([h%6==0 ? 1.4 : 0.8,h%6==0 ? 3.6 : 2.4],center=true);
    for(h=[2:2:24]) translate(22.6*dir(90-15*(h-12))) label(str(h),3.6);
}
module week_scale() { d=["MON","TUE","WED","THU","FRI","SAT","SUN"];
    for(i=[0:6]) { around(23.4,90-360/7*i) label(d[i],4.2); around(16.5,90-360/7*i) circle(d=1.6,$fn=20); } }
module moon_stars() { for(i=[0:6]) translate([-9+3*i,-10-4*abs(sin(90*i))]) star(1.5); translate([0,-20]) label("MOON",3.6); }
module star(r) for(a=[0:72:288]) rotate(a) polygon([[0,r],[r*0.25,0],[-r*0.25,0]]);
// Two humps hide the moon while it is new.
moon_path = 15.2; moon_d = 17.6;
module aperture() difference() { intersection() { circle(r=26.4); translate([-40,0]) square([80,40]); }
    for(s=[-1,1]) translate([s*moon_path,0]) circle(d=moon_d+0.6); translate([-40,-1]) square([80,3]); }

module dial_body() {
    difference() {
        union() {
            slab([dial_z,top_z]) circle(r=dial_r,$fn=360);
            slab([dial_z-2.4,dial_z+eps]) difference() { circle(r=dial_r,$fn=360); circle(r=view[1]+0.8,$fn=360); }      // hides the gap to the ring
            at(T-O,dial_z-1) cylinder(r=9,h=1+eps);
            cylinder9(8,dial_z-1,dial_z+eps);
            for(p=pillars9) at(p,works_z+0.1) cylinder(d=6.8,h=dial_z-works_z);
            at(rest9,works_z+0.1) cylinder(d=6.8,h=dial_z-works_z);
            for(p=[N1-O,N10-O]) at(p,disc_z[1]-0.55) cylinder(r=3.8,h=dial_z-disc_z[1]+0.6);
            at(S-O,moon_z9+0.2) cylinder(r=3.6,h=dial_z-moon_z9);
            for(p=roll_at9) at(p,season_top+1.5) cylinder(r=3.2,h=dial_z-season_top-1.4);
        }
        at(W-O,dial_z-eps) cylinder(r=win_r,h=5,$fn=160);
        translate([0,0,dial_z-1.1]) { rod(2*4.5+0.7,6); at(T-O) rod(2*6.3+0.7,6); }
        for(p=[D7-O,M-O,R-O]) at(p,dial_z-eps) cylinder(r=4.35,h=5);
        at(M-O,dial_z-eps) linear_extrude(5) aperture();
        translate([0,0,dial_z-eps]) linear_extrude(5) date_windows();
        translate([0,0,dial_z-eps]) linear_extrude(5) season_window();
        at(Cx-O,dial_z-4) cylinder(d=rod_socket,h=6);                                          // blind, 1 mm left in front
        for(p=[N1-O,N10-O,S-O]) at(p,dial_z-4) cylinder(d=pin_socket,h=6,$fn=120);
        for(p=pillars9) at(p,works_z) { cylinder(d=screw_bore,h=40); at([0,0],top_z-works_z-1.9) cylinder(d1=3.4,d2=6.6,h=1.91); }
        for(p=roll_at9) at(p,season_top) cylinder(d=2.6,h=top_z-1-season_top,$fn=24);          // M3 x 6 cuts its thread
        for(p=spring_pegs()) at(p,dial_z-eps) cylinder(d=2.3,h=1.8,$fn=24);
    }
}
moon_z9 = 62.4; season_top = 62.0; roll_at9 = roll_points();
module band(r,R,a,b) polygon(concat([for(i=[0:12]) R*dir(a+(b-a)*i/12)],[for(i=[12:-1:0]) r*dir(a+(b-a)*i/12)]));
module dial(part) {              // part 0 whole, 1 plate, 2 ink
    if(part!=2) difference() { dial_body(); translate([0,0,top_z-ink]) linear_extrude(1) dial_ink(); }
    if(part!=1) translate([0,0,top_z-ink]) linear_extrude(ink) dial_ink();
}

/* Alarm numerals turn once a day under a fixed mark, so the mark shows the time. */
module numeral_ink() { for(h=[0:23]) around(26.6,90-15*h) square([h%6==0?1.4:0.7,h%2==0?2.6:1.6],center=true);
    for(h=[0:2:22]) around(21.6,90-15*h) label(str(h),4); }
module numeral_disc(part) {
    if(part!=2) difference() {
        slab([dial_z+0.2,top_z]) circle(r=win_r-0.5,$fn=160);
        translate([0,0,dial_z]) linear_extrude(1.9) circle(r=6.6+0.12,$fn=6);
        translate([0,0,dial_z]) rod(2*4.2+0.6,6);
        translate([0,0,top_z-ink]) linear_extrude(1) numeral_ink();
    }
    if(part!=1) translate([0,0,top_z-ink]) linear_extrude(ink) numeral_ink();
}
module moon_ink() for(s=[-1,1]) translate([s*moon_path,0]) circle(d=moon_d);     // new moon: both behind the humps

/* Hands and setting knobs. Seats have two flats. */
module seat(r,h) { intersection() { cylinder(r=r+0.08,h=h); cube([2*(r-0.7)+0.16,40,4*h],center=true); } }
module knob(r,h,n=14) linear_extrude(h) difference() { circle(r=r); for(i=[0:n-1]) rotate(360/n*i) translate([r+0.5,0]) circle(r=1.1,$fn=16); }
module hand(l,w,h,r,tail=10) difference() {      // leaf shape, points up
    union() { linear_extrude(h) { circle(r=r+2.4); hull() { translate([0,l*0.62]) circle(d=w); translate([0,l]) circle(d=0.8); }
              hull() { translate([0,l*0.62]) circle(d=w); translate([0,r]) circle(d=2.2); }
              hull() { circle(d=2.4); translate([0,-tail]) circle(d=w*0.7); } } }
    translate([0,0,-eps]) seat(r,h+1);
}
module hour_hand() at([0,0],71+up) hand(46,8,2.2,4.5,12);
module minute_hand() at([0,0],74+up) { hand(93,6.4,2.2,3.0,16); translate([0,0,2.2-eps]) difference() { knob(8,5); translate([0,0,-1]) seat(3.0,3); } }
module sun_pointer() at([0,0],65.2+up) difference() { union() { hand(24,3.2,1.6,6.3,0); linear_extrude(1.6) for(a=[0:30:330]) rotate(a) polygon([[-1.6,7],[1.6,7],[0,11]]); } translate([0,0,-eps]) seat(6.3,4); }
module marker(which) at([0,0],which=="set" ? 68+up : 71+up) difference() {
    r = which=="set" ? 4.5 : 3.0;
    linear_extrude(1.6) { circle(r=r+2); translate([0,r]) polygon([[-1.5,0],[1.5,0],[0.6,19],[-0.6,19]]); translate([0,r+19]) circle(d=4.4,$fn=which=="set"?40:3); }
    translate([0,0,-eps]) seat(r,4);
}
// Weekday and month
module week_hand() at([0,0],top_z+1) { hand(15,3,1.8,4,6); translate([0,0,1.8-eps]) difference() { knob(6,3.4); translate([0,0,-1]) seat(4,2.6); } }
module alarm_hand() at([0,0],dial_z+3.6) {
    difference() { linear_extrude(2) { circle(r=6.6); hull() { translate([0,5]) circle(d=4); translate([0,18.6]) circle(d=0.8); }
        translate([0,12]) circle(r=2.6); }
        translate([0,0,-eps]) seat(4.2,4); }
    translate([0,0,2-eps]) difference() { knob(6.6,4); translate([0,0,-1]) seat(4.2,3); rod(rod_bore,5); }
}
