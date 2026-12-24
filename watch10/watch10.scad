// Watch 10: 896:1 wall clock with sun dial, date windows, month, seasons, weekday, moon and a wake alarm.
// Set part, render with F6, export STL. See README.md. Front is +Z.
include <layout.scad>
include <sun_zurich.scad>
use <../watch8/watch8.scad>
use <movement.scad>
use <works.scad>
use <date.scad>
use <alarm.scad>
use <frame.scad>
use <dial.scad>

/* [Display] */
part = "assembly"; // see PARTS in tools/build.py for the names
month = 6;        // [1:12]
date = 21;        // [1:31]
hour = 10;        // [0:23]
minute = 9;       // [0:59]
weekday = 0;      // [0:Mon,1:Tue,2:Wed,3:Thu,4:Fri,5:Sat,6:Sun]
moon_age = 10;    // [0:0.5:29.5]
summer_time = true;
wake_at = 6.5;    // [0:0.25:23.75]
swing_phase = 0.2; // [0:0.01:1]
show_dial = true;
show_works = true;
show_frames = true;
weight_drop = 60;  // [0:1000] 0 is fully wound
click_up = 0;      // [0:0.5] lifts the weighted click as in the middle of the push at midnight
paper = "#dfe8ee"; // colour of the season picture, see tools/render.py
only = "";        // name of one installed piece, for the checks

slot = 31*(month-1)+date-1;
clock = hour+minute/60;
k_sun = summer_time ? summer : winter;

function show(n) = only=="" || only==n;
module piece(n,c="gray") if(show(n)) color(c) children();

/* State of every arbor */
// 504 escape turns an hour, 7 beats each. Shown at rest between two beats.
tot = floor(clock*3528+0.001)*360/7;
fA = mesh(tot,14,70,10);
fB = mesh(fA,14,84,heading(A,B));
fC = mesh(fB,14,98,heading(B,Cx));
fG = mesh(fC,15,64,heading(Cx,G));
fO = mesh(fG,64,36,heading(G,O));
mn = -360*clock;
fJ = mesh(mn,15,45,heading(O,J));
day_turn = 15*clock;
ring = slot*day;
date_a = -step31*slot;                    // date wheel, clockwise
ones_a = 36*(date-1);
tens_a = 45*(4*(month-1)+floor(date/10));
moon_a = 30*13/64*round(moon_age);        // one click a day
arm_set = sun_a0+15*(set_h[slot]-set_min);
arm_rise = sun_a0+15*(rise_max-rise_h[slot]);
function wrap(x,m) = x-m*floor(x/m);
since_wake = wrap(clock-wake_at,24);
function fallen(h) = 9.77-4.16*(1-h);      // measured by tools/alarm_test.py
// lever drop below the parked position while its notch is open
saw_h = 1-wrap(clock*60,1);
drop_w = since_wake<2 ? fallen(saw_h) : 0;

module sleeve9(a,b) tube(rod_bore/2,3.6,a,b);
module main_barrel() translate([0,0,spool_z]) barrel9();
module movement_view() {
    pa = -30*cos(360*swing_phase);
    piece("escape_wheel","#EFA94A") escape_wheel();
    piece("driver","#CD7944") at(A) rotate(fA) driver();
    piece("compound","#AD7246") at(B) rotate(fB) compound();
    piece("third","#D3A35E") at(Cx,4) rotate(fC) third9();
    piece("minute_saw","#C98B4B") at(Cx) rotate(fC) minute_saw();
    piece("hook","#c4553f") at(hook_at) hook();
    piece("pendulum","#408c91") at(pend_at) rotate(pa) { pendulum(); translate([0,0,6.8]) keeper(); }
    at(G) rotate(fG) { piece("ratchet","#E7AD52") translate([0,0,gear_z]) ratchet9();
        piece("click","#DB5635") translate([0,0,click_z]) click(); piece("barrel","#27898B") main_barrel(); }
    at(H) rotate(127.5) { piece("strike_wheel","#8FA35A") strike_wheel();
        piece("click_m","#DB5635") translate([0,0,click_z]) mirror([1,0,0]) click(); piece("barrel_m","#27898B") mirror([1,0,0]) main_barrel(); }
    piece("centre_wheel","#D3A35E") at(O,gear_z) rotate(fO) centre_wheel();
    piece("clutch_cap","#E7AD52") at(O) clutch_cap();
}
module works_view() {
    piece("minute_tube","#E7AD52") at(O) rotate(mn) minute_tube();
    piece("motion_wheel","#C98B4B") at(J) rotate(fJ) motion_wheel();
    piece("hour_wheel","#D3A35E") at(O) rotate(mn/12) hour_wheel();
    piece("day_wake","#B9793F") at(W) rotate(day_turn) { day_wheel(); click_ring(); }
    piece("runners","#d9b25f") for(a=[45,90,135,225,315]) at(O+99*dir(a)) runner();
    piece("sun_ring","#B6C8D0") at(T) sun_ring();
    piece("sleeves","#B6C8D0") { for(p=[O,O+[55.0852,-7.39325],O+[40,-100]]) at(p) sleeve9(mid_front,mid_front+0.8);
        at(T) { sleeve9(mid_front,mid_front+2); sleeve9(17.1,19.1); } at(D7) sleeve9(works_z,pl_e[0]-0.2); for(p=[J,Q]) at(p) sleeve9(works_z,pl_c[0]-0.2); for(p=[Xm,R]) at(p) sleeve_pin(); at(Cx) { sleeve9(46.65,50.15); sleeve_date(); } for(p=[W,Z]) at(p) sleeve9(works_z,works_z+0.4); at(G) sleeve9(mid_front,mid_front+0.8); at(H) sleeve9(mid_front,mid_front+0.8); }
    piece("sun_wheel","#E7AD52") at(T) rotate(-day_turn) sun_wheel();
    piece("sun_idler","#C98B4B") at(T) rotate(4*ring) sun_idler();
    at(T) { piece("dst_lever","#177C79") rotate(k_sun) dst_lever();
        piece("cam_wheel","#D3A35E") at(sun_d*dir(k_sun)) rotate(k_sun-180-ring-(summer_time ? 3.75 : 0)) cam_wheel();
        piece("cam_arbor","silver") at(sun_d*dir(k_sun),13.8) cylinder(d=3,h=22);
        piece("cam_collar","#B6C8D0") at(sun_d*dir(k_sun),33) collar();
        piece("sunset_arm","#c4553f") rotate(k_sun-arm_set) sunset_arm();
        piece("sunrise_arm","#e39a3b") rotate(k_sun+arm_rise) sunrise_arm(); }
    at(O) rotate(ring) { piece("year_ring","#7995A6") year_ring(); piece("season_ring","#efe6d2") season_ring(); piece("season_paper",paper) season_paper(); }
    piece("rollers","#d9b25f") at(O) for(p=roll_points()) at(p) roller();
    piece("click_arm","#c4553f") at(O+click_p) rotate(click_at(edge(slot+click_up))) click_arm();
    piece("date_star","#B9793F") at(Cx) rotate(date_a) date_star();
    piece("date_fingers","#D3A35E") at(Cx) rotate(date_a) date_fingers();
    piece("date_idler","#C98B4B") at(Q) rotate(slot*step31*32/28) date_idler();
    piece("month_star","#8FA35A") at(Xm) rotate(30*(month-1)) month_star();
    piece("month_wheel","#C98B4B") at(R) rotate(-30*(month-1)) month_wheel();
    piece("ones","#efe6d2") at(N1) rotate(ones_a) digit_disc("ones",1);
    piece("tens","#efe6d2") at(N10) rotate(tens_a) digit_disc("tens",1);
    piece("moon_star","#D3A35E") at(S) rotate(30*round(moon_age)) moon_star();
    piece("moon_disc","#2b3a5a") at(M) rotate(-moon_a) moon_disc();
    piece("ones_ink","#7a1f1f") at(N1) rotate(ones_a) digit_disc("ones",2);
    piece("tens_ink","#7a1f1f") at(N10) rotate(tens_a) digit_disc("tens",2);
    piece("moon_paint","#f4e3a1") at(M) rotate(-moon_a) translate([0,0,disc_z[1]-0.38]) linear_extrude(0.4) moon_ink();
    piece("week_star","#8FA35A") at(D7) rotate(-360/7*weekday) week_star();
    for(k=[0:4]) piece(str("spring",k),"#DB5635") at(O) star_spring(k);
    piece("caps","#B6C8D0") { at(N1,ga_z[0]-1.25) cap(); at(N10,gb_z[0]-1.25) cap(); at(S,57.55) cap(); at(Xm,54.2) cap(); }
    piece("notch_wake","#A5B5BE") at(W) rotate(15*since_wake) notch_disc();
    piece("lever_wake","#c4553f") at(Z) rotate(-drop_w) { lever(); lever_pegs(); }
    piece("anchor","#444") at(O+[55.0852,-7.39325]) rotate(-max(0,(drop_w-5.6)*2.0)) anchor();
    piece("hammer","#C98B4B") at(O+[40,-100]) hammer();
    piece("collar","#B6C8D0") { at(O+[40,-100],gear_z+4.4) collar(); at(Z,46.6) collar(); at(W,71.4+up) collar(); at(Q,52.6) collar();
        at(Z) rotate(-drop_w) at([81,30],28) collar(); }
    piece("latch_wake","#8191a4") at(O) latch_pose(1,drop_w) latch();
    piece("stop_wake","#c4553f") at(O) rod_pose(-drop_w,1) stop_rod();
    piece("bars","#d9b25f") at(O+[-173/2,-116],16) rotate([0,90,0]) cylinder(d=8,h=173);
}
// The rod hangs from its peg and follows it.
module rod_pose(a,s) translate([s*(81*cos(a)-30*sin(a)-81),81*sin(a)+30*cos(a)-30,0]) children();
// A parked lever leans on its latch, which swings under it only when the lever is lifted.
module latch_pose(s,drop) translate([s*92,22,0]) rotate(drop>0 ? 0 : s*5) translate([-s*92,-22,0]) children();
module dial_view() {
    piece("dial","#efe6d2") at(O) dial(1); piece("dial_ink","#1d3557") at(O) dial(2);
    at(W) rotate(day_turn) { piece("numeral_disc","#efe6d2") numeral_disc(1); piece("numeral_ink","#1d3557") numeral_disc(2); }
    piece("hour_hand","#7a1f1f") at(O) rotate(mn/12) hour_hand();
    piece("minute_hand","#7a1f1f") at(O) rotate(mn) minute_hand();
    piece("sun_pointer","#7a1f1f") at(T) rotate(180-day_turn) sun_pointer();
    dst = summer_time ? 1 : 0;
    piece("marker_rise","#e39a3b") at(T) rotate(-15*(rise_h[slot]+dst-12)) marker("rise");
    piece("marker_set","#c4553f") at(T) rotate(-15*(set_h[slot]+dst-12)) marker("set");
    piece("week_hand","#7a1f1f") at(D7) rotate(-360/7*weekday) week_hand();
    piece("month_hand","#7a1f1f") at(R) rotate(-30*(month-1)) week_hand();
    piece("hand_wake","#7a1f1f") at(W) rotate(15*since_wake) alarm_hand();
}
module frame_view() {
    piece("base","#3A586A") base();
    piece("lower_front","#7995A6") lower_front();
    piece("upper_plate","#7995A6") upper_plate();
    piece("dst_hump","#d9b25f") dst_hump();
    piece("works_plate","#5d7787") works_plate();
}
module rods() piece("rods","silver") {
    for(p=[E0,A,hook_at,pend_at,B]) at(p,-3) cylinder(d=1,h=13);
    at(Cx,-3.5) cylinder(d=3,h=dial_z+1.9+3.5);                       // from the base to the dial
    for(p=[G,H,O+[55.0852,-7.39325]]) at(p,front_face+1) cylinder(d=3,h=32);
    for(s=[summer+grip-asin(5.5/58)-0.1]) at(T+58*dir(s),front_face+0.9) cylinder(d=3,h=10);
    for(s=[winter+grip+asin(5.5/67)+0.1]) at(T+67*dir(s),front_face+0.9) cylinder(d=3,h=10);
    at(O,front_face+1) cylinder(d=3,h=70+up); at(T,front_face+1) cylinder(d=3,h=65+up);
    at(O+[40,-100],front_face+1) cylinder(d=3,h=11);
    at(W,front_z+1) cylinder(d=3,h=36+up); for(p=[D7,M]) at(p,front_z+1) cylinder(d=3,h=30); at(R,front_z+1) cylinder(d=1,h=28); at(Xm,front_z+1) cylinder(d=1,h=17.4); at(J,front_z+1) cylinder(d=3,h=20);
    for(q=[[N1,57.9],[N10,56],[S,57.6]]) at(q[0],q[1]) cylinder(d=1,h=dial_z+1.9-q[1]);
    at(Q,front_z+1) cylinder(d=3,h=17); at(O+click_p,front_z+1) cylinder(d=3,h=8.4);
    at(Z,front_z+1) cylinder(d=3,h=11); at(O+[92,22],front_z+1) cylinder(d=3,h=8);
}
// Cords are drawn as the 6 mm deep band they wander over. Weights hang below a 30 mm washer.
cord_x = 73.6; pull_x = 16.4;
module weights() { top = 18-weight_drop;
    piece("cords","#B98B43") for(q=[[-cord_x,top],[-pull_x,-150],[pull_x,-150],[cord_x,top]]) translate([q[0]-0.5,q[1]+0.1,27.6]) cube([1,G.y-6-q[1],6]);
    piece("weights","#B98B43") for(q=[[-cord_x,28,190],[cord_x,22,60]]) at([q[0],top],30.6) rotate([90,0,0]) {
        if(q[0]<0) cylinder(d=30,h=1.5); translate([0,0,1.5]) cylinder(d=q[1],h=q[2]); } }
module assembly() {
    movement_view(); rods();
    if(show_works || only!="") works_view();
    if(show_frames || only!="") frame_view();
    if(show_dial || only!="") dial_view();
    weights();
}
if(part=="assembly") assembly();

/* Printed parts in their print orientation */
module face_down(z) translate([0,0,z]) rotate([180,0,0]) children();
module drop(z) translate([0,0,-z]) children();
module label9(s) linear_extrude(0.6) text(s,size=4,halign="center",valign="center");
// Rating clip: snaps on the pendulum stem from the front and carries one M6 nut.
module rating_clip() difference() {
    linear_extrude(12) difference() { translate([-6.4,-3.4]) square([12.8,14]);
        offset(0.12) polygon([[-1.6,-4],[1.6,-4],[2.75,-1.8],[3.6,2],[3.6,2.4],[1.6,4.4],[-1.6,4.4],[-3.6,2.4],[-3.6,2],[-2.75,-1.8]]); }
    translate([0,4.9,6]) rotate([-90,0,0]) rotate(30) cylinder(d=10.45/cos(30),h=8,$fn=6);
}
module collar() tube(1.6,4,0,2.4);
if(part=="base") drop(back_face-base_h) base();
if(part=="lower_front") face_down(mid_front) lower_front();
if(part=="upper_plate") face_down(mid_front) upper_plate();
if(part=="dst_hump") drop(mid_front) dst_hump();
if(part=="works_plate") face_down(works_z) works_plate();
if(part=="third") third9();
if(part=="ratchet") ratchet9();
if(part=="strike_wheel") drop(gear_z) strike_wheel();
if(part=="click_mirrored") mirror([1,0,0]) click();
if(part=="barrel") face_down(barrel_h) barrel9();
if(part=="barrel_mirrored") face_down(barrel_h) mirror([1,0,0]) barrel9();
if(part=="centre_wheel") centre_wheel();
if(part=="minute_saw") face_down(46.4) minute_saw();
if(part=="minute_tube") drop(gear_z) minute_tube();
if(part=="motion_wheel") drop(pl_c[0]) motion_wheel();
if(part=="hour_wheel") drop(pl_a[0]) hour_wheel();
if(part=="click_ring") drop(pl_c[0]+0.2) click_ring();
if(part=="sun_wheel") drop(pl_b[0]) sun_wheel();
if(part=="sun_idler") face_down(pl_c[1]) sun_idler();
if(part=="cam_gear") face_down(sun_z[3]+3) cam_gear();
if(part=="cam_sunrise") drop(sun_z[0]) cam("rise");
if(part=="cam_sunset") drop(sun_z[1]) cam("set");
if(part=="sunrise_arm") drop(sun_z[0]+0.2) sunrise_arm();
if(part=="sunset_arm") drop(sun_z[1]+0.2) sunset_arm();
if(part=="dst_lever") drop(13) dst_lever();
if(part=="moon_spots") linear_extrude(0.4) moon_ink();
if(part=="runner") face_down(pl_c[0]-0.25) runner();
if(part=="notch_spindle") drop(46.4-eps) notch_spindle();
if(part=="anchor_pallets") face_down(gear_z+7) anchor_pallets();
if(part=="sleeve_star") sleeve9(0,pl_e[0]-0.2-works_z);
if(part=="sleeve_motion") sleeve9(0,pl_c[0]-0.2-works_z);
if(part=="washer_04") sleeve9(0,0.4);
if(part=="washer_08") sleeve9(0,0.8);
if(part=="washer_20") sleeve9(0,2);
if(part=="sun_ring") drop(pl_c[1]+0.15) sun_ring();
if(part=="clutch_cap") drop(gear_z+4.4) clutch_cap();
if(part=="collar") collar();
if(part=="wall_spacer") tube(2.25,7,0,8);
if(part=="wall_spacer_high") tube(2.25,7,0,front_face-back_face+base_h+8);
if(part=="rating_clip") rating_clip();
if(part=="day_wheel") drop(pl_a[0]) day_wheel();
if(part=="sleeve_saw") sleeve9(0,3.5);
if(part=="sleeve_pin") drop(works_z) sleeve_pin();
if(part=="sleeve_date") drop(60.9) sleeve_date();
if(part=="cap") cap();
if(part=="year_ring") drop(pl_c[0]) year_ring();
if(part=="season_ring") face_down(62) season_ring();
if(part=="roller") face_down(63.35) roller();
if(part=="click_arm") drop(41.5) click_arm();
if(part=="date_star") face_down(gf_z[1]) date_star();
if(part=="date_fingers") face_down(ga_z[1]) date_fingers();
if(part=="date_idler") face_down(gd_z[1]-0.3) date_idler();
if(part=="month_star") drop(pl_c[0]) month_star();
if(part=="month_wheel") drop(pl_c[0]) month_wheel();
if(part=="ones_disc") face_down(disc_z[1]) digit_disc("ones",1);
if(part=="ones_ink") face_down(disc_z[1]) digit_disc("ones",2);
if(part=="tens_disc") face_down(disc_z[1]) digit_disc("tens",1);
if(part=="tens_ink") face_down(disc_z[1]) digit_disc("tens",2);
if(part=="moon_star") drop(57.5) moon_star();
if(part=="moon_disc") drop(60.9) moon_disc();
if(part=="week_star") drop(pl_e[0]) week_star();
if(part=="star_springs") for(k=[0:4]) translate([0,[0,0,0,0,12][k]]) drop(spring_z(k)) star_spring(k);
if(part=="notch_plate") drop(44.2) notch_plate();
if(part=="bump_plate") drop(41.6) bump_plate();
if(part=="lever") drop(44.2) lever();
if(part=="anchor_arm") face_down(front_z-0.6) anchor_arms();
if(part=="hammer") drop(gear_z+0.4) hammer();
if(part=="stop_rod") drop(30.6) stop_rod();
if(part=="latch") drop(41.6) latch();
if(part=="dial") face_down(dial_z+dial_h) dial(1);
if(part=="dial_ink") face_down(dial_z+dial_h) dial(2);
if(part=="numeral_disc") face_down(dial_z+dial_h) numeral_disc(1);
if(part=="numeral_ink") face_down(dial_z+dial_h) numeral_disc(2);
if(part=="hour_hand") drop(71+up) hour_hand();
if(part=="minute_hand") drop(74+up) minute_hand();
if(part=="sun_pointer") drop(65.2+up) sun_pointer();
if(part=="marker_sunrise") drop(71+up) marker("rise");
if(part=="marker_sunset") drop(68+up) marker("set");
if(part=="week_hand") drop(dial_z+dial_h+1) week_hand();
if(part=="alarm_hand") drop(dial_z+3.6) alarm_hand();
