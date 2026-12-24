// Watch 9: 896:1 wall clock with sun dial, year calendar, moon, weekday and two alarms.
// Set part, render with F6, export STL. See README.md. Front is +Z.
include <layout.scad>
include <sun_zurich.scad>
use <../watch8/watch8.scad>
use <movement.scad>
use <works.scad>
use <calendar.scad>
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
leap_year = 1;    // [0:3] 0 is the leap year
summer_time = true;
wake_at = 6.5;    // [0:0.25:23.75]
rewind_at = 20;   // [0:0.25:23.75]
swing_phase = 0.2; // [0:0.01:1]
show_dial = true;
show_works = true;
show_frames = true;
weight_drop = 60;  // [0:1000] 0 is fully wound
only = "";        // name of one installed piece, for the checks

slots = [0,31,60,91,121,152,182,213,244,274,305,335];
slot = slots[month-1]+date-1;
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
ring = slot*360/366;
n_eff = slot;
arm_set = sun_a0+15*(set_h[slot]-set_min);
arm_rise = sun_a0+15*(rise_max-rise_h[slot]);
function wrap(x,m) = x-m*floor(x/m);
since_wake = wrap(clock-wake_at,24);
since_rewind = wrap(clock-rewind_at,24);
function fallen(h) = 9.77-4.16*(1-h);      // measured by tools/alarm_test.py
// lever drop below the parked position while its notch is open
saw_h = 1-wrap(clock*60,1);
drop_w = since_wake<2 ? fallen(saw_h) : 0;
drop_r = since_rewind<3 ? fallen(saw_h) : 0;
snail_u = clock/24;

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
    piece("day_wake","#B9793F") at(W) rotate(day_turn) { day_wheel("snail"); click_ring(); }
    piece("day_rewind","#B9793F") at(R) rotate(day_turn) { day_wheel("week"); click_ring(); }
    piece("mask","#DB5635") at(O) mask();
    piece("index","#DB5635") at(O) index_finger();
    piece("runners","#d9b25f") for(a=[45,90,135,225,315]) at(O+99*dir(a)) runner();
    piece("sun_ring","#B6C8D0") at(T) sun_ring();
    piece("sleeves","#B6C8D0") { for(p=[O,O+[55.0852,-7.39325],O+[40,-100]]) at(p) sleeve9(mid_front,mid_front+0.8);
        at(T) { sleeve9(mid_front,mid_front+2); sleeve9(17.1,19.1); } for(p=[D7,M]) at(p) sleeve9(works_z,pl_e[0]-0.2); at(J) sleeve9(works_z,pl_c[0]-0.2); for(p=[W,R,Z]) at(p) sleeve9(works_z,works_z+0.4); at(G) sleeve9(mid_front,mid_front+0.8); at(H) sleeve9(mid_front,mid_front+0.8); }
    piece("sun_wheel","#E7AD52") at(T) rotate(-day_turn) sun_wheel();
    piece("sun_idler","#C98B4B") at(T) rotate(4*ring) sun_idler();
    at(T) { piece("dst_lever","#177C79") rotate(k_sun) dst_lever();
        piece("cam_wheel","#D3A35E") at(sun_d*dir(k_sun)) rotate(k_sun-180-ring-(summer_time ? 3.75 : 0)) cam_wheel();
        piece("cam_arbor","silver") at(sun_d*dir(k_sun),13.8) cylinder(d=3,h=22);
        piece("cam_collar","#B6C8D0") at(sun_d*dir(k_sun),33) collar();
        piece("sunset_arm","#c4553f") rotate(k_sun-arm_set) sunset_arm();
        piece("sunrise_arm","#e39a3b") rotate(k_sun+arm_rise) sunrise_arm(); }
    piece("year_ring","#7995A6") at(O) rotate(ring) year_ring();
    piece("leap_star","#c4553f") at(O) rotate(ring) on_star() rotate(90*leap_year) leap_star();
    piece("midnight_lever","#408c91") at(O+[90,0]) rotate(-lifted(snail_u)) midnight_lever();
    piece("ring_pawl","#c4553f") at(O+[90,0]) rotate(-lifted(snail_u)) ring_pawl();
    piece("leap_spring","#d9b25f") at(O) rotate(ring) on_star() translate([0,0,61.6]) linear_extrude(1.4) leap_spring();
    piece("leap_stop","#d9b25f") at(O) rotate(ring) on_star() leap_stop();
    piece("moon_disc","#2b3a5a") at(M) rotate(-360/59*round(moon_age*2)/2) moon_disc();
    piece("week_star","#8FA35A") at(D7) rotate(-360/7*weekday) week_star();
    for(k=[0:2]) piece(str("detent",k),"#DB5635") at(O) detent(k);
    piece("notch_wake","#A5B5BE") at(W) rotate(15*since_wake) notch_disc(1);
    piece("notch_rewind","#A5B5BE") at(R) rotate(15*since_rewind) notch_disc(-1);
    piece("lever_wake","#c4553f") at(Z) rotate(-drop_w) { lever(1); lever_pegs(1); }
    piece("lever_rewind","#3f6fa0") at(Z) rotate(drop_r) { lever(-1); lever_pegs(-1); }
    piece("anchor","#444") at(O+[55.0852,-7.39325]) rotate(-max(0,(max(drop_w,drop_r)-5.6)*2.0)) anchor();
    piece("hammer_lo","#C98B4B") at(O+[40,-100]) hammer("lo");
    piece("collar","#B6C8D0") { at(O+[40,-100],gear_z+4.4) collar(); at(Z,46.6) collar(); at(O+V,55.3) collar(); for(p=[W,R]) at(p,71.4) collar();
        at(Z) rotate(-drop_w) at([81,30],28) collar(); at(Z) rotate(drop_r) at([-81,30],28) collar(); }
    piece("hammer_hi","#AD7246") at(O+[40,-100]) rotate(since_wake<2 ? 0 : 7.8) hammer("hi");
    piece("latch_wake","#8191a4") at(O) latch_pose(1,drop_w) latch(1);
    piece("latch_rewind","#8191a4") at(O) latch_pose(-1,drop_r) latch(-1);
    piece("stop_wake","#c4553f") at(O) rod_pose(-drop_w,1) stop_rod(1);
    piece("stop_rewind","#3f6fa0") at(O) rod_pose(-drop_r,-1) stop_rod(-1);
    piece("bars","#d9b25f") for(i=[0,1]) at(O+[-[173,200][i]/2,[-116,-132][i]],16) rotate([0,90,0]) cylinder(d=8,h=[173,200][i]);
}
// The rod hangs from its peg and follows it.
module rod_pose(a,s) translate([s*(81*cos(a)-30*sin(a)-81),81*sin(a)+30*cos(a)-30,0]) children();
// A parked lever leans on its latch, which swings under it only when the lever is lifted.
module latch_pose(s,drop) translate([s*92,22,0]) rotate(drop>0 ? 0 : s*5) translate([-s*92,-22,0]) children();
module dial_view() {
    piece("dial","#efe6d2") at(O) dial(1); piece("dial_ink","#1d3557") at(O) dial(2);
    at(O) rotate(ring) { piece("calendar_face","#1d3557") calendar_face(1); piece("calendar_ink","#efe6d2") calendar_face(2); }
    for(p=[W,R]) at(p) rotate(day_turn) { piece("numeral_disc","#efe6d2") numeral_disc(1); piece("numeral_ink","#1d3557") numeral_disc(2); }
    piece("moon_paint","#f4e3a1") at(M) rotate(-360/59*moon_age) translate([0,0,59.82]) linear_extrude(0.4) moon_ink();
    piece("hour_hand","#7a1f1f") at(O) rotate(mn/12) hour_hand();
    piece("minute_hand","#7a1f1f") at(O) rotate(mn) minute_hand();
    piece("sun_pointer","#7a1f1f") at(T) rotate(180-day_turn) sun_pointer();
    dst = summer_time ? 1 : 0;
    piece("marker_rise","#e39a3b") at(T) rotate(-15*(rise_h[slot]+dst-12)) marker("rise");
    piece("marker_set","#c4553f") at(T) rotate(-15*(set_h[slot]+dst-12)) marker("set");
    piece("week_hand","#7a1f1f") at(D7) rotate(-360/7*weekday) week_hand();
    piece("hand_wake","#7a1f1f") at(W) rotate(15*since_wake) alarm_hand("wake");
    piece("hand_rewind","#7a1f1f") at(R) rotate(15*since_rewind) alarm_hand("rewind");
    piece("calendar_mark","#7a1f1f") at(O) calendar_mark();
    piece("mark_post","#7a1f1f") at(O) mark_post();
}
module frame_view() {
    piece("base","#3A586A") base();
    piece("lower_front","#7995A6") lower_front();
    piece("upper_plate","#7995A6") upper_plate();
    piece("dst_hump","#d9b25f") dst_hump();
    piece("works_plate","#5d7787") works_plate();
    piece("cock","#d9b25f") cock();
    piece("posts","#d9b25f") for(p=[O+[-31.5,-74],O+[31.5,-74]]) at(p,works_z) dial_post(works_z,pl_c[0]-0.1);
    piece("posts_mid","#d9b25f") for(p=[O+[-31.5,-74],O+[31.5,-74]]) at(p,pl_c[1]+0.1) dial_post(pl_c[1]+0.1,dial_z-0.1);
    piece("posts_high","#d9b25f") for(p=[O+[-49,65.5],O+[49,65.5]]) at(p,works_z) dial_post(works_z,dial_z-0.1);
}
module rods() piece("rods","silver") {
    for(p=[E0,A,hook_at,pend_at,B]) at(p,-3) cylinder(d=1,h=13);
    at(Cx,-3.5) cylinder(d=3,h=52.5);
    for(p=[G,H,O+[55.0852,-7.39325]]) at(p,front_face+1) cylinder(d=3,h=32);
    for(s=[summer+grip-asin(5.5/58)-0.1]) at(T+58*dir(s),front_face+0.9) cylinder(d=3,h=10);
    for(s=[winter+grip+asin(5.5/67)+0.1]) at(T+67*dir(s),front_face+0.9) cylinder(d=3,h=10);
    at(O,front_face+1) cylinder(d=3,h=70); at(T,front_face+1) cylinder(d=3,h=65);
    at(O+[40,-100],front_face+1) cylinder(d=3,h=11);
    for(p=[W,R]) at(p,front_z+1) cylinder(d=3,h=36); for(p=[D7,M]) at(p,front_z+1) cylinder(d=3,h=26); at(J,front_z+1) cylinder(d=3,h=20);
    at(O+V,55.3) cylinder(d=3,h=8);
    at(Z,front_z+1) cylinder(d=3,h=11); for(s=[-1,1]) at(O+[s*92,22],front_z+1) cylinder(d=3,h=8);
}
// Cords are drawn as the 6 mm deep band they wander over. Weights hang below a 30 mm washer.
cord_x = 73.6; pull_x = 16.4;
module weights() { top = 18-weight_drop;
    piece("cords","#B98B43") for(q=[[-cord_x,top],[-pull_x,-150],[pull_x,-150],[cord_x,top]]) translate([q[0]-0.5,q[1]+0.1,27.6]) cube([1,G.y-6-q[1],6]);
    piece("weights","#B98B43") for(q=[[-cord_x,28,190],[cord_x,22,60]]) at([q[0],top],30.6) rotate([90,0,0]) {
        if(q[0]<0) cylinder(d=30,h=1.5); translate([0,0,1.5]) cylinder(d=q[1],h=q[2]); } }
echo(tip_a=tip_a,stroke=stroke);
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
if(part=="cock") drop(pl_c[0]) cock();
if(part=="post_low") dial_post(0,pl_c[0]-0.1-works_z);
if(part=="post_mid") dial_post(0,dial_z-0.2-pl_c[1]);
if(part=="post_high") dial_post(0,dial_z-0.1-works_z);
if(part=="calendar_mark") drop(65.2) calendar_mark();
if(part=="mark_post") drop(works_z+0.1) mark_post();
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
if(part=="day_wheel_wake") drop(pl_a[0]) day_wheel("snail");
if(part=="day_wheel_rewind") drop(pl_a[0]) day_wheel("week");
if(part=="click_ring") drop(pl_c[0]+0.2) click_ring();
if(part=="sun_wheel") drop(pl_b[0]) sun_wheel();
if(part=="sun_idler") face_down(pl_c[1]) sun_idler();
if(part=="cam_gear") face_down(sun_z[3]+3) cam_gear();
if(part=="cam_sunrise") drop(sun_z[0]) cam("rise");
if(part=="cam_sunset") drop(sun_z[1]) cam("set");
if(part=="sunrise_arm") drop(sun_z[0]+0.2) sunrise_arm();
if(part=="sunset_arm") drop(sun_z[1]+0.2) sunset_arm();
if(part=="dst_lever") drop(13) dst_lever();
if(part=="year_ring") drop(pl_c[0]) year_ring();
if(part=="leap_star") drop(59.2) leap_star();
if(part=="midnight_lever") face_down(60.2) midnight_lever();
if(part=="ring_pawl") drop(57.8) ring_pawl();
if(part=="leap_spring") linear_extrude(1.4) leap_spring();
if(part=="leap_stop") drop(60.45) leap_stop();
if(part=="moon_disc") drop(pl_e[0]) moon_disc();
if(part=="moon_spots") linear_extrude(0.4) moon_ink();
if(part=="week_star") drop(pl_e[0]) week_star();
if(part=="detents") for(k=[0:2]) translate(k==1 ? [-150,20] : [0,0]) drop(detent_z(k)) detent(k);
if(part=="mask") drop(57.8) mask();
if(part=="index_finger") drop(60.4) index_finger();
if(part=="runner") face_down(pl_c[0]-0.25) runner();
if(part=="notch_plate_wake") drop(44.2) notch_plate(1);
if(part=="notch_plate_rewind") drop(41.6) notch_plate(-1);
if(part=="bump_plate_wake") drop(41.6) bump_plate(1);
if(part=="bump_plate_rewind") drop(44.2) bump_plate(-1);
if(part=="notch_spindle") drop(46.4-eps) notch_spindle();
if(part=="lever_wake") drop(44.2) lever(1);
if(part=="lever_rewind") drop(41.6) lever(-1);
if(part=="anchor_pallets") face_down(gear_z+7) anchor_pallets();
if(part=="anchor_arms") face_down(front_z-0.6) anchor_arms();
if(part=="hammer_low") drop(gear_z) hammer("lo");
if(part=="hammer_high") drop(gear_z+2.2) hammer("hi");
if(part=="stop_rod_wake") drop(30.6) stop_rod(1);
if(part=="stop_rod_rewind") drop(30.6) stop_rod(-1);
if(part=="latch_wake") drop(41.6) latch(1);
if(part=="latch_rewind") face_down(46.4) latch(-1);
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
if(part=="dial") face_down(64.6) dial(1);
if(part=="dial_ink") face_down(64.6) dial(2);
if(part=="calendar_face") face_down(64.6) calendar_face(1);
if(part=="calendar_ink") face_down(64.6) calendar_face(2);
if(part=="numeral_disc") face_down(64.6) numeral_disc(1);
if(part=="numeral_ink") face_down(64.6) numeral_disc(2);
if(part=="hour_hand") drop(71) hour_hand();
if(part=="minute_hand") drop(74) minute_hand();
if(part=="sun_pointer") drop(65.2) sun_pointer();
if(part=="marker_sunrise") drop(71) marker("rise");
if(part=="marker_sunset") drop(68) marker("set");
if(part=="week_hand") drop(65.6) week_hand();
if(part=="hand_wake") drop(dial_z+3.6) alarm_hand("wake");
if(part=="hand_rewind") drop(dial_z+3.6) alarm_hand("rewind");
