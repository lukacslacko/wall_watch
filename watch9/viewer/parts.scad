// Every piece of watch 9 for the simulation, each about its own arbor at its installed height.
// Moving pieces are drawn at angle 0. viewer/build.py exports them by name.
include <../layout.scad>
use <../../watch8/watch8.scad>
use <../movement.scad>
use <../works.scad>
use <../calendar.scad>
use <../alarm.scad>
use <../frame.scad>
use <../dial.scad>
use <../watch9.scad>
p = "";
posts = [O+[-31.5,-74],O+[31.5,-74]];
high = [O+[-49,65.5],O+[49,65.5]];

if(p=="base") base();
if(p=="lower_front") lower_front();
if(p=="upper_plate") upper_plate();
if(p=="dst_hump") dst_hump();
if(p=="works_plate") works_plate();
if(p=="cock") cock();
if(p=="posts") { for(q=posts) { at(q,works_z) dial_post(works_z,pl_c[0]-0.1); at(q,pl_c[1]+0.1) dial_post(pl_c[1]+0.1,dial_z-0.1); }
    for(q=high) at(q,works_z) dial_post(works_z,dial_z-0.1); }
if(p=="mark_post") at(O) mark_post();
if(p=="calendar_mark") at(O) calendar_mark();
if(p=="runners") for(a=[45,90,135,225,315]) at(O+99*dir(a)) runner();
if(p=="wall_spacers") { for(q=[[1,130],[-1,130],[1,-45],[-1,-45]]) let(x=q[1]>=shoulder_y ? rim_r-4.5 : (rim_r-4.5)*sqrt(1-pow((shoulder_y-q[1])/(shoulder_y-tip_y-4.5),2))) at([q[0]*x,q[1]],back_face-base_h-8) tube(2.25,7,0,8);
    for(a=[78,102]) at(O+(rim_r-4.5)*dir(a),back_face-base_h-8) tube(2.25,7,0,front_face-back_face+base_h+8); }

if(p=="escape_wheel") escape_wheel();
if(p=="driver") driver();
if(p=="compound") compound();
if(p=="third") at([0,0],4) third9();
if(p=="hook") hook();
if(p=="pendulum") pendulum();
if(p=="bob_keeper") at([0,0],6.8) keeper();
if(p=="rating_clip") translate([0,-184,0]) rotate([90,0,0]) rating_clip();
if(p=="ratchet") at([0,0],gear_z) ratchet9();
if(p=="click") at([0,0],click_z) click();
if(p=="barrel") at([0,0],spool_z) barrel9();
if(p=="centre_wheel") at([0,0],gear_z) centre_wheel();
if(p=="minute_tube") minute_tube();
if(p=="clutch_cap") clutch_cap();

if(p=="motion_wheel") motion_wheel();
if(p=="hour_wheel") hour_wheel();
if(p=="day_wake") day_wheel("snail");
if(p=="day_rewind") day_wheel("week");
if(p=="click_ring") click_ring();
if(p=="sun_wheel") sun_wheel();
if(p=="sun_ring") sun_ring();
if(p=="sun_idler") sun_idler();
if(p=="cam_gear") cam_gear();
if(p=="cam_rise") cam("rise");
if(p=="cam_set") cam("set");
if(p=="sunrise_arm") sunrise_arm();
if(p=="sunset_arm") sunset_arm();
if(p=="dst_lever") dst_lever();

if(p=="year_ring") year_ring();
if(p=="leap_star") leap_star();
if(p=="leap_spring") at([0,0],61.6) linear_extrude(1.4) leap_spring();
if(p=="leap_stop") leap_stop();
if(p=="midnight_lever") midnight_lever();
if(p=="ring_pawl") ring_pawl();
if(p=="mask") mask();
if(p=="index_finger") index_finger();
if(p=="detent0") detent(0);
if(p=="detent1") detent(1);
if(p=="detent2") detent(2);
if(p=="moon_disc") moon_disc();
if(p=="moon_spots") at([0,0],59.82) linear_extrude(0.4) moon_ink();
if(p=="week_star") week_star();

if(p=="minute_saw") minute_saw();
if(p=="notch_wake") notch_disc(1);
if(p=="notch_rewind") notch_disc(-1);
if(p=="lever_wake") lever(1);
if(p=="lever_rewind") lever(-1);
if(p=="pegs_wake") lever_pegs(1);
if(p=="pegs_rewind") lever_pegs(-1);
if(p=="latch_wake") latch(1);
if(p=="latch_rewind") latch(-1);
if(p=="stop_wake") stop_rod(1);
if(p=="stop_rewind") stop_rod(-1);
if(p=="anchor_pallets") anchor_pallets();
if(p=="anchor_arms") anchor_arms();
if(p=="strike_wheel") strike_wheel();
if(p=="click_m") at([0,0],click_z) mirror([1,0,0]) click();
if(p=="barrel_m") at([0,0],spool_z) mirror([1,0,0]) barrel9();
if(p=="hammer_lo") hammer("lo");
if(p=="hammer_hi") hammer("hi");

if(p=="dial") dial(1);
if(p=="dial_ink") dial(2);
if(p=="calendar_face") calendar_face(1);
if(p=="calendar_ink") calendar_face(2);
if(p=="numeral_disc") numeral_disc(1);
if(p=="numeral_ink") numeral_disc(2);
if(p=="hour_hand") hour_hand();
if(p=="minute_hand") minute_hand();
if(p=="sun_pointer") sun_pointer();
if(p=="marker_rise") marker("rise");
if(p=="marker_set") marker("set");
if(p=="week_hand") week_hand();
if(p=="hand_wake") alarm_hand("wake");
if(p=="hand_rewind") alarm_hand("rewind");
if(p=="collar") collar();
if(p=="motion") echo(consts=1);
