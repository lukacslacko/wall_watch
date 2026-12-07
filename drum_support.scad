// Local X follows the short back web from the upper-right frame post to the
// mounting eye. Local +Z is still toward the viewer, along the drum spindle.
support_shim = 5;
support_eye = mounts[2];
web = support_eye-post[4];
web_angle = atan2(web.y,web.x);
support_origin = [drum_axis.x, post[4].y+(drum_axis.x-post[4].x)*web.y/web.x];
eye_local = rot2(-web_angle,support_eye-support_origin);
pilot_local = rot2(-web_angle,drum_axis-support_origin);

pilot_tip = key_tip_z+1;
pilot_length = 5;
pilot_root = pilot_tip+pilot_length;
arm_near = pilot_root+3.2; // relief for the rotating flange and its thread knot
arm_far = arm_near+6.4;
anchor_half = 8;
slide_stop = cover_front+1.2;
slide_end = slide_stop+20;
slide_lo = 8.2;
slide_hi = slide_lo+12;
slide_clearance = 0.18; // per face, upper rectangular sliding joint only
sleeve_half = anchor_half+3;
sleeve_lo = slide_lo-3;
sleeve_hi = slide_hi+3;
cross_pin_z = (slide_stop+slide_end)/2;
cross_pin_d = 3.5;
cross_pin_h = 2.4;

module support_coords() {
    at(support_origin) rotate([0,0,web_angle]) children();
}

module cross_pin_hole() {
    translate([0,sleeve_hi+eps,cross_pin_z]) rotate([90,0,0])
        cylinder(d=4.1,h=sleeve_hi-sleeve_lo+2*eps,$fn=48);
}

module support_anchor() {
    rear = stand_back-support_shim;
    difference() {
        union() {
            translate([0,0,rear]) linear_extrude(support_shim) hull() {
                translate([-anchor_half,-7]) square([2*anchor_half,14]);
                translate(eye_local) circle(d=14);
            }
            // This inverted U straddles the 10 x 5 mm back web. The front
            // cheek reacts the overturning moment at a second bearing surface.
            translate([-anchor_half,-7,rear]) cube([2*anchor_half,slide_hi+10,support_shim]);
            translate([-anchor_half,5.25,rear])
                cube([2*anchor_half,slide_hi+3-5.25,slide_stop-rear]);
            translate([-anchor_half,-2.5,back_face+0.25])
                cube([2*anchor_half,8,3.0]);
            translate([-anchor_half,slide_lo,slide_stop-eps])
                cube([2*anchor_half,slide_hi-slide_lo,slide_end-slide_stop+eps]);
        }
        at(eye_local,rear-eps) cylinder(d=4.5,h=support_shim+2*eps);
        cross_pin_hole();
    }
}

module support_arm() {
    difference() {
        union() {
            translate([-sleeve_half,sleeve_lo,slide_stop])
                cube([2*sleeve_half,sleeve_hi-sleeve_lo,arm_far-slide_stop]);
            translate([0,0,arm_near]) linear_extrude(arm_far-arm_near) hull() {
                translate([-sleeve_half,sleeve_lo]) square([2*sleeve_half,4]);
                translate(pilot_local) circle(d=14);
            }
            at(pilot_local,pilot_root) cylinder(d=14,h=arm_near-pilot_root+eps);
            at(pilot_local,pilot_tip) {
                cylinder(d1=support_pilot_d-0.8,d2=support_pilot_d,h=0.4);
                translate([0,0,0.4-eps])
                    cylinder(d=support_pilot_d,h=pilot_length-0.4+2*eps);
            }
        }
        // The sleeve seats on the shoulder. Its closed end clears the rail tip.
        translate([-anchor_half-slide_clearance,slide_lo-slide_clearance,slide_stop-eps])
            cube([2*(anchor_half+slide_clearance),slide_hi-slide_lo+2*slide_clearance,
                  slide_end-slide_stop+0.6+eps]);
        cross_pin_hole();
    }
}

module support_pin() {
    length = sleeve_hi-sleeve_lo+0.8;
    cylinder(d=8,h=cross_pin_h);
    translate([0,0,cross_pin_h-eps]) cylinder(d=cross_pin_d,h=length-0.5+eps);
    translate([0,0,cross_pin_h+length-0.5-eps])
        cylinder(d1=cross_pin_d,d2=cross_pin_d-0.8,h=0.5+eps);
}

module support_spacer() {
    difference() {
        cylinder(d=14,h=support_shim);
        translate([0,0,-eps]) cylinder(d=4.5,h=support_shim+2*eps);
    }
}

module anchor_print() {
    // Cantilever and saddle lie in the plane of each layer.
    translate([0,0,anchor_half]) rotate([0,-90,0]) support_anchor();
}
module arm_print() {
    // Flat front face down. The round bearing surface builds vertically.
    translate([0,0,arm_far]) rotate([180,0,0]) support_arm();
}
module drum_support_kit() {
    anchor_print();
    translate([44,0,0]) arm_print();
    translate([18,59,0]) support_pin();
    for(x=[-25,-7,11]) translate([x,40,0]) support_spacer();
}
module drum_support_assembly() {
    support_coords() {
        color("#687f84") support_anchor();
        color("#af7750") support_arm();
        color("#e3ad63") translate([0,sleeve_hi+cross_pin_h,cross_pin_z])
            rotate([90,0,0]) support_pin();
    }
    for(i=[0,1,3]) color("#687f84") at(mounts[i],stand_back-support_shim) support_spacer();
}
