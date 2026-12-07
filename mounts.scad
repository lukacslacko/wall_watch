// Included by wall_watch.scad. All installed parts use the movement's coordinates.
beam_vec = post[2]-post[1];
beam_unit = beam_vec/norm(beam_vec);
beam_angle = atan2(beam_vec.y,beam_vec.x);
clip_anchor = post[1]+beam_unit*((bank-post[1])*beam_unit);
cover_front = front_face+cover_h;
clip_front = cover_front+1.6;
guide_face = rotor_h+guide_gap;

module beam_coords() {
    at(clip_anchor) rotate([0,0,beam_angle]) children();
}

// The broad foot overlaps the locking end of the hook through its lift.
// Only the small round boss reaches the end face of the stationary banking pin.
module guide(front_z) {
    translate([0,0,guide_face]) linear_extrude(front_z-guide_face) hull() {
        beam_coords() translate([-4,-2]) square([8,2]);
        translate(bank+[-3,-1]) circle(r=3.6);
        translate(bank) circle(r=2.2);
    }
    at(bank,rotor_h) cylinder(d=2.4,h=guide_gap+eps);
}

module watch_cover(integrated=true) {
    frame(true);
    if(integrated) guide(cover_front);
}

module hook_clip() {
    difference() {
        guide(clip_front);
        // Keep the tongue clear of the beam during straight-on installation.
        beam_coords() translate([-7,-4.4,guide_face-eps])
            cube([14,11,cover_front-guide_face+eps]);
    }
    beam_coords() {
        translate([-5,-4.9,cover_front]) cube([10,9.4,clip_front-cover_front]);
        // Jaw section in local (beam-normal, axial) coordinates. The lower
        // jaw locates the clip. The thin upper jaw takes up the interference.
        for(side=[-1,1]) {
            throat = side==1 ? 3-clip_grip : 3;
            outside = side==1 ? 4.35 : 4.85;
            multmatrix([[0,0,1,-5],[side,0,0,0],[0,1,0,0],[0,0,0,1]])
                linear_extrude(10) polygon([
                    [3.2,cover_front+eps],[outside,cover_front+eps],
                    [outside,front_face+0.1],[3.3,front_face+0.1],
                    [throat,front_face+1.0],[throat,cover_front-0.8]
                ]);
        }
    }
}

module wall_spacer() {
    difference() {
        cylinder(d=14,h=wall_spacing);
        translate([0,0,-eps]) cylinder(d=4.5,h=wall_spacing+2*eps);
    }
}

stand_back = back_face-base_h;
table_y = mounts[0].y-37;
mount_levels = [mounts[0].y-table_y,mounts[1].y-table_y];
mount_span = mounts[3].x-mounts[0].x;
cheek_w = 9;
foot_depth = 205;
foot_front = 6;
foot_h = 20;
rail_width = 24;

// One continuous footprint. The two crossbars share both faces with the feet.
module stand_floor() {
    span = mount_span+2*cheek_w;
    length = foot_depth-foot_front;
    translate([0,(foot_front+foot_depth)/2,0]) linear_extrude(foot_h)
        difference() {
            offset(r=2) square([span-4,length-4],center=true);
            offset(r=7) square([mount_span-14,length-2*rail_width-14],center=true);
        }
}

// Local axes are depth onto the table, height, and distance outboard.
module stand_upright() {
    top = mount_levels[1]+10;
    difference() {
        union() {
            linear_extrude(cheek_w) polygon([
                [foot_front,0],[2,5],[2,top],[16,top],[16,75],
                [43,foot_h],[43,foot_h-1],[16,foot_h-1],[16,0]
            ]);
            // The inward-projecting pads grow from ramps when printed upright.
            for(v=mount_levels) hull() {
                translate([2,v-17,0]) cube([10,1,cheek_w]);
                translate([0,v-8,-7]) cube([12,16,cheek_w+7]);
            }
        }
        for(v=mount_levels) {
            translate([-eps,v,0]) rotate([0,90,0]) cylinder(d=4.5,h=12+2*eps);
            // The 45-degree roof over the nut and tool clearance prints upright.
            translate([12,v,0]) rotate([0,90,0]) linear_extrude(48) union() {
                circle(d=12);
                polygon([[-6/sqrt(2),6/sqrt(2)],[0,6*sqrt(2)],[6/sqrt(2),6/sqrt(2)]]);
            }
        }
    }
}

// X is left-to-right, Y extends onto the table and Z is height above it.
module stand() {
    union() {
        stand_floor();
        for(side=[-1,1])
            multmatrix([[0,0,side,side*mount_span/2],[1,0,0,0],
                        [0,1,0,0],[0,0,0,1]]) stand_upright();
    }
}

module stand_print() {
    // Put the 249 mm width along bed Y to clear the P1S front-left exclusion.
    rotate([0,0,-90]) translate([0,-foot_depth/2,0]) stand();
}

module table_stand() {
    color("#587277") translate([(mounts[0].x+mounts[3].x)/2,table_y,stand_back])
        rotate([-90,0,0]) stand();
}
