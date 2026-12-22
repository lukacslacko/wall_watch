// Dial, calendar face, numeral discs and hands of watch 9. Fronts print face down.
include <layout.scad>
include <sun_zurich.scad>
use <works.scad>
use <calendar.scad>
use <alarm.scad>
use <frame.scad>

top_z = dial_z+dial_h;           // 64.6, front of dial and calendar face
ink = 0.6;                       // depth of the second colour
face = "Liberation Sans:style=Bold";
months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
len = [31,29,31,30,31,30,31,31,30,31,30,31];
function first(m) = m==0 ? 0 : first(m-1)+len[m-1];
dial_r = [99,101.1];
win_r = 28.8;                    // openings for the turning alarm numerals
posts = [[-31.5,-74],[31.5,-74],[-49,65.5],[49,65.5]];

module label(s,h,a=0,f=face) rotate(a) text(s,size=h,font=f,halign="center",valign="center",$fn=24);
module around(r,a) rotate(a-90) translate([0,r]) children();

/* Everything in the second colour, centred on O */
module dial_ink() {
    for(i=[0:59]) { short = i==10||i==20||i==40||i==50;      // beside a subdial
        around(short ? 96.2 : i%5==0 ? 94.4 : 95.6,90-6*i) square([i%5==0 ? 2.6 : 0.9,short ? 3.4 : i%5==0 ? 7 : 4.6],center=true); }
    for(h=[3,9]) translate(82*dir(90-30*h)) label(str(h),10);
    translate([-37.4,69.6]) label("11",10); translate([37.8,69.6]) label("1",10);
    translate([42.5,-71.5]) label("5",10); translate([-42.5,-71.5]) label("7",10);
    translate([0,-80]) label("6",10);
    translate(T-O) sun_scale();
    translate(D7-O) week_scale();
    translate(M-O) moon_stars();
    for(p=[W-O,R-O]) translate(p+[0,win_r+0.4]) polygon([[-2.6,3.6],[2.6,3.6],[0,0]]);
}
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
            slab([dial_z,dial_z+1.5]) circle(r=dial_r[0],$fn=240);
            slab([dial_z+1.5-eps,top_z]) circle(r=dial_r[1],$fn=240);
            // rear: lever stud and spring peg. Mask, index finger and detents plug in.
            at(V,e_top+0.2) cylinder(d=9,h=dial_z-e_top-0.2+eps);
            for(p=[T-O]) at(p,dial_z-1) cylinder(r=9,h=1+eps);
            cylinder9(8,dial_z-1,dial_z+eps);
            at([84.5,-20],pl_b[1]) cylinder(d=2.6,h=dial_z-pl_b[1]+eps);
        }
        for(p=[W-O,R-O]) at(p,dial_z-eps) cylinder(r=win_r,h=5,$fn=160);
        translate([0,0,dial_z-1.1]) { rod(2*4.5+0.7,6); at(T-O) rod(2*6.3+0.7,6); }
        for(p=[D7-O,M-O]) at(p,dial_z-eps) cylinder(r=4.35,h=5);
        at(M-O,dial_z-eps) linear_extrude(5) aperture();
        at(V,e_top) cylinder(d=rod_socket,h=dial_z-e_top+1.8);
        for(p=posts) at(p,dial_z-eps) { cylinder(d=screw_bore,h=5); at([0,0],1.2) cylinder(d1=3.4,d2=6.6,h=1.9); }
        for(p=jumper_pegs) at(p,dial_z-eps) cylinder(d=2.3,h=1.8,$fn=24);
    }
}
module band(r,R,a,b) polygon(concat([for(i=[0:12]) R*dir(a+(b-a)*i/12)],[for(i=[12:-1:0]) r*dir(a+(b-a)*i/12)]));
e_top = 60.2;
jumper_pegs = [[-94,8],[-94,0],[69.7,66.3],[62.5,71.5],[-94,24],[-90,31],
    96.3*dir(-26.2),96.3*dir(-31),96.3*dir(215),96.3*dir(210)];   // det_peg in calendar.scad
module dial(part) {              // part 0 whole, 1 plate, 2 ink
    if(part!=2) difference() { dial_body(); translate([0,0,top_z-ink]) linear_extrude(1) dial_ink(); }
    if(part!=1) translate([0,0,top_z-ink]) linear_extrude(ink) dial_ink();
}

/* Calendar face: months and days, rides on the rim of the dial */
module calendar_ink() for(m=[0:11]) {
    around(105.8,90-day*(first(m)+(len[m]-1)/2)) if(m!=1) label(months[m],5); else translate([-9,0]) label("FEB",5);
    for(d=[1:len[m]]) { a=90-day*(first(m)+d-1);
        around(d%5==0||d==1 ? 117.6 : 118.4,a) square([d==1 ? 1.0 : 0.6,d%5==0||d==1 ? 5 : 3.4],center=true);
        if(d%5==0 && d<30) around(112.6,a) label(str(d),3); }
}
stop_peg_at = [[5.2,-15],[5.2,-20]];
module calendar_face(part) {
    module body() difference() {
        union() {
            slab([dial_z,top_z]) difference() { circle(r=rim_r-0.9,$fn=366); circle(r=101.6,$fn=240); }
            slab([dial_z,dial_z+1.2]) difference() { circle(r=102,$fn=240); circle(r=99.45,$fn=240); }
            slab([dial_z,top_z]) for(i=[0:121]) rotate(360/122*i) translate([rim_r-0.9,0]) circle(r=0.9,$fn=16);
        }
        for(i=[0:5]) rotate(30+60*i) at([111.3,0],dial_z-eps) cylinder(d=2.25,h=2.2,$fn=24);
        on_star() translate([0,0,dial_z-eps]) { cylinder(r=4.0,h=1.6); cylinder(r=2.95,h=6);
            linear_extrude(1.6) { offset(0.1) leap_spring(); translate([2.4,-3]) square([2.6,14]); }
            for(p=stop_peg_at) at(p) cylinder(d=2.3,h=1.8,$fn=24); }
    }
    if(part!=2) { difference() { body(); translate([0,0,top_z-ink]) linear_extrude(1) calendar_ink(); } }
    if(part!=1) translate([0,0,top_z-ink]) linear_extrude(ink) difference() { calendar_ink(); rotate(star_angle) translate([star_r,0]) circle(r=3.2); }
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
module hour_hand() at([0,0],71) hand(46,8,2.2,4.5,12);
module minute_hand() at([0,0],74) { hand(93,6.4,2.2,3.0,16); translate([0,0,2.2-eps]) difference() { knob(8,5); translate([0,0,-1]) seat(3.0,3); } }
module sun_pointer() at([0,0],65.2) difference() { union() { hand(24,3.2,1.6,6.3,0); linear_extrude(1.6) for(a=[0:30:330]) rotate(a) polygon([[-1.6,7],[1.6,7],[0,11]]); } translate([0,0,-eps]) seat(6.3,4); }
module marker(which) at([0,0],which=="set" ? 68 : 71) difference() {
    r = which=="set" ? 4.5 : 3.0;
    linear_extrude(1.6) { circle(r=r+2); translate([0,r]) polygon([[-1.5,0],[1.5,0],[0.6,19],[-0.6,19]]); translate([0,r+19]) circle(d=4.4,$fn=which=="set"?40:3); }
    translate([0,0,-eps]) seat(r,4);
}
module week_hand() at([0,0],top_z+1) { hand(15,3,1.8,4,6); translate([0,0,1.8-eps]) difference() { knob(6,3.4); translate([0,0,-1]) seat(4,2.6); } }
module alarm_hand(which) at([0,0],dial_z+3.6) {
    difference() { linear_extrude(2) { circle(r=6.6); hull() { translate([0,5]) circle(d=4); translate([0,18.6]) circle(d=0.8); }
        if(which=="wake") translate([0,12]) circle(r=2.6); else translate([0,12]) square(4.8,center=true); }
        translate([0,0,-eps]) seat(4.2,4); }
    translate([0,0,2-eps]) difference() { knob(6.6,4); translate([0,0,-1]) seat(4.2,3); rod(rod_bore,5); }
}
// Date mark. The post stands on the works plate and shares the top pillar screw. The pointer is
// screwed to it from the front once the calendar face is on.
module mark_post() difference() {
    union() {
        slab([works_z+0.1,works_z+3]) translate([-5,109.5]) square([10,rim_r+8.2-109.5]);
        slab([works_z+0.1,top_z+0.6]) translate([-5,rim_r+1.2]) square([10,7]);
    }
    at([0,rim_r-4.5],works_z) { cylinder(d=screw_bore,h=4); translate([0,0,1.2]) cylinder(d1=3.4,d2=6.8,h=1.9); }
    at([0,rim_r+4.7],top_z-9) cylinder(d=2.6,h=12,$fn=24);          // an M3 x 8 cuts its own thread
}
module calendar_mark() difference() {
    slab([top_z+0.6,top_z+2.6]) polygon([[-5,rim_r+8.2],[5,rim_r+8.2],[5,rim_r+3],[0.4,115],[-0.4,115],[-5,rim_r+3]]);
    at([0,rim_r+4.7],top_z) cylinder(d=screw_bore,h=5);
}
