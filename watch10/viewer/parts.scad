// Every piece of watch 10 for the simulation, each about its own arbor at its installed height.
// Moving pieces are drawn at angle 0. viewer/pack.py exports them by name.
include <../layout.scad>
use <../../watch8/watch8.scad>
use <../movement.scad>
use <../works.scad>
use <../date.scad>
use <../alarm.scad>
use <../frame.scad>
use <../dial.scad>
use <../watch10.scad>
p = "";
Xa = O+[55.0852,-7.39325]; Ph = O+[40,-100];

if(p=="base") base();
if(p=="lower_front") lower_front();
if(p=="upper_plate") upper_plate();
if(p=="dst_hump") dst_hump();
if(p=="works_plate") works_plate();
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
if(p=="day_wheel") day_wheel();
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
if(p=="season_ring") season_ring();
if(p=="rollers") at(O) for(q=roll_points()) at(q) roller();
if(p=="click_arm") click_arm();
if(p=="date_star") date_star();
if(p=="date_fingers") date_fingers();
if(p=="date_idler") date_idler();
if(p=="ones") digit_disc("ones",1);
if(p=="ones_ink") digit_disc("ones",2);
if(p=="tens") digit_disc("tens",1);
if(p=="tens_ink") digit_disc("tens",2);
if(p=="month_star") month_star();
if(p=="month_wheel") month_wheel();
if(p=="moon_star") moon_star();
if(p=="moon_disc") moon_disc();
if(p=="moon_spots") at([0,0],disc_z[1]-0.38) linear_extrude(0.4) moon_ink();
if(p=="week_star") week_star();
if(p=="spring0") star_spring(0);
if(p=="spring1") star_spring(1);
if(p=="spring2") star_spring(2);
if(p=="spring3") star_spring(3);
if(p=="spring4") star_spring(4);

if(p=="minute_saw") minute_saw();
if(p=="notch_disc") notch_disc();
if(p=="lever") lever();
if(p=="lever_pegs") lever_pegs();
if(p=="latch") latch();
if(p=="stop_rod") stop_rod();
if(p=="anchor_pallets") anchor_pallets();
if(p=="anchor_arms") anchor_arms();
if(p=="strike_wheel") strike_wheel();
if(p=="click_m") at([0,0],click_z) mirror([1,0,0]) click();
if(p=="barrel_m") at([0,0],spool_z) mirror([1,0,0]) barrel9();
if(p=="hammer") hammer();

if(p=="dial") dial(1);
if(p=="dial_ink") dial(2);
if(p=="numeral_disc") numeral_disc(1);
if(p=="numeral_ink") numeral_disc(2);
if(p=="hour_hand") hour_hand();
if(p=="minute_hand") minute_hand();
if(p=="sun_pointer") sun_pointer();
if(p=="marker_rise") marker("rise");
if(p=="marker_set") marker("set");
if(p=="week_hand") week_hand();
if(p=="alarm_hand") alarm_hand();

// Fixed sleeves, washers, collars and caps. The two collars that move ride along in model.js.
if(p=="collars") {
    for(q=[O,Xa,Ph,G,H]) at(q) sleeve9(mid_front,mid_front+0.8);
    at(T) { sleeve9(mid_front,mid_front+2); sleeve9(17.1,19.1); }
    at(D7) sleeve9(works_z,pl_e[0]-0.2); for(q=[J,Q]) at(q) sleeve9(works_z,pl_c[0]-0.2);
    for(q=[Xm,R]) at(q) sleeve_pin(); at(Cx) { sleeve9(46.65,50.15); sleeve_date(); }
    for(q=[W,Z]) at(q) sleeve9(works_z,works_z+0.4);
    at(Ph,gear_z+4.4) collar(); at(Z,46.6) collar(); at(W,71.4+up) collar(); at(Q,52.6) collar();
    at(N1,ga_z[0]-1.25) cap(); at(N10,gb_z[0]-1.25) cap(); at(S,57.55) cap(); at(Xm,54.2) cap();
}
