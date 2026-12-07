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
cheek_w = 10;
foot_depth = 205;
foot_h = 20;
rail_h = 10;
rail_width = 24;
rail_depths = [57,185];
rail_end = 9.2;       // outboard of each mounting-hole centre
rail_screw_w = 5;
rail_pitch = 12;
lap_slop = 0.20;      // each side of rail, in the depth direction
head_depth = 3.4;     // M3 socket head below the book-bearing face
nut_depth = 4.6;      // DIN 985 pocket recessed above the table
stand_screw_bore = 3.5;

// Local axes are depth onto table, height above table and distance outboard.
module stand_side() {
    top = mount_levels[1]+9;
    difference() {
        union() {
            linear_extrude(cheek_w) polygon([
                [2,top],[16,top],[16,75],[43,foot_h],
                [foot_depth-2,foot_h],[foot_depth,foot_h-2],[foot_depth,0],
                [6,0],[2,5]
            ]);
            for(v=mount_levels)
                translate([0,v-8,-7]) cube([12,16,cheek_w+7]);
        }
        for(v=mount_levels) {
            translate([-eps,v,0]) rotate([0,90,0]) cylinder(d=4.5,h=12+2*eps);
            // Rear access for washer, nut and driver, including at the lower gusset.
            translate([12,v,0]) rotate([0,90,0]) cylinder(d=12,h=48);
        }
        for(u=rail_depths) {
            translate([u-rail_width/2-lap_slop,foot_h-rail_h,-eps])
                cube([rail_width+2*lap_slop,rail_h+eps,cheek_w+2*eps]);
            for(du=[-rail_pitch/2,rail_pitch/2])
                translate([u+du,-eps,rail_screw_w]) rotate([-90,0,0]) {
                    cylinder(d=stand_screw_bore,h=foot_h+2*eps);
                    hexagon(5.8,nut_depth+eps);
                }
        }
    }
}

// Both STLs place the uninterrupted outboard side on the print bed.
module stand_print(side) {
    translate([0,0,cheek_w]) scale([-side,1,-1]) stand_side();
}

// Centred in X and Y, bottom on the print bed. One print fits either lap.
module crossbar() {
    span = mount_span+2*rail_end;
    difference() {
        linear_extrude(rail_h) offset(r=1.2)
            square([span-2.4,rail_width-2.4],center=true);
        for(s=[-1,1], du=[-rail_pitch/2,rail_pitch/2])
            translate([s*(mount_span/2+rail_screw_w),du,-eps]) {
                cylinder(d=stand_screw_bore,h=rail_h+2*eps);
                translate([0,0,rail_h-head_depth+eps])
                    cylinder(d=6.2,h=head_depth+eps);
            }
    }
}

module installed_side(side) {
    x = side<0 ? mounts[0].x : mounts[3].x;
    multmatrix([[0,0,side,x],[0,1,0,table_y],[-1,0,0,stand_back],[0,0,0,1]])
        stand_side();
}
module installed_rail(u) {
    translate([(mounts[0].x+mounts[3].x)/2,table_y+foot_h-rail_h,stand_back-u])
        rotate([-90,0,0]) crossbar();
}
module table_stand() {
    for(side=[-1,1]) color("#587277") installed_side(side);
    for(u=rail_depths) color("#80989c") installed_rail(u);
}
