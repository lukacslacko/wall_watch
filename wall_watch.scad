// Wall watch. Dimensions in mm, angles in degrees. The front is viewed from +Z.
// Assembly: View > Animate, 30 FPS, 240 steps. F5 shows motion; individual parts export at rest.
// The cover is hidden initially. Scrub manual_phase with use_animation off.
// For an assembled watch7, print only the hook clip to add the pallet guide.
// For a new build, the cover includes the same guide. See README.md for mounting.
// Print the pendulum alone, centred in its exported diagonal orientation, with brim off.
// Fill the bob symmetrically with up to eight ordinary M6 nuts. Fit the keeper with two
// M3 x 12 screws from the front and nuts at the back. Start the pendulum by hand.
// Insert the passing tongue into the front of the hook and the return leaf into the base pocket.
// Set the hook against the banking pin and lift the return leaf onto the hook's upper pad.
// Put one radial tooth face against the hook at 12 o'clock; the escape wheel turns CCW.
// Fit six M3 x 20 socket-head screws FROM THE BACK before mounting the base to the board;
// their heads sit in counterbores. Fasten the four separate 4.5 mm mounting eyes to the board.
// Drive order: 98 -> 14 on the 84 wheel -> 14 on the 70 wheel -> 14 on the escape wheel.
// Fit the flanged bearing through the cover from inside; install the cover and six nuts.
// Press the drum onto the hex until it seats on the rotating spindle shoulder.
// Use the optional labelled fit strip on the actual spindle to choose the drum socket.
// Tie a stopper knot through the small flange hole. Lead the hanging strand off the RIGHT
// tangent as viewed from the front; the weight must turn the drum clockwise.
// To rewind, support the weight, pull the drum off, wind the thread, then push the drum home.

/* [Display] */
part = "assembly"; // [assembly,base,cover,hook clip,wall spacer,table stand,drum support kit,support anchor,support arm,support pin,support spacer,spacer,compound,drum wheel,drum bearing,drum,fit strip,pendulum,bob keeper,hook,passing tongue,return leaf,escape wheel,driver]
show_cover = false;
// Select the cover hardware shown when show_cover is enabled.
cover_style = "integrated"; // [integrated,original with clip,original]
mounting = "none"; // [none,table stand,wall spacers]
show_drum_support = false;
show_axles = true;
show_thread = true;
use_animation = true;
manual_phase = 0; // [0:0.002:1]
// One swing for inspection, or multiple swings to see the slower gears advance.
swings_per_loop = 1; // [1,35]
show_measurements = false;

/* [Plate spacing and rods] */
// Total axial travel of a 6 mm moving part between the small thrust pads.
endshake = 0.4; // [0.2:0.1:1]
pad_height = 0.6;
// Printer-tested watch4 fits: the moving parts and cover use the loose wire
// diameter. The blind sockets in the base use the smaller diameter.
running_bore = 1.60;
axle_socket = 1.30;
screw_bore = 3.4;

/* [Pendulum bob] */
nut_flats = 10;       // Measured across opposite flats of an M6 nut
nut_height = 5.2;     // Maximum thickness of the nuts to be fitted
nut_fit = 0.45;       // Added across flats; separate from the calibrated axle fits
loaded_pairs = 4; // [0:1:4]

/* [Drum] */
// Diameter at the first layer of thread.
drum_diameter = 36; // [30:2:42]
// New 12 mm rotating journal in a removable printed bearing (diametral clearance).
journal_clearance = 0.60;
// Female hex across flats. The male hex is 10.00 mm. Smaller sockets grip tighter.
drum_socket_af = 10.00; // [9.70:0.05:10.60]

/* [Springs] */
// With these parts in their supplied print orientation, layer count sets blade thickness.
layer_height = 0.2;
passing_layers = 2; // [2:1:4]
return_layers = 2; // [2:1:4]
// The steel axle to free end distance along the passing tongue, in its local Y direction.
tongue_reach = 60.6; // [60.4:0.1:61.1]
// Lateral space before the passing tongue hits the rigid backing arm.
backing_gap = 0.25;
// Free leaf underside sits this far below the banked hook pad.
return_preload = 1.0; // [0.4:0.2:1.8]
// Width along the axle. Increase if the hook returns late, decrease for a lighter
// release. Changing width alone requires reprinting only the return leaf.
return_width = 2.4; // [1.2:0.4:4.0]

/* [Hook guide and mounting] */
// Clear space ahead of the nominal front face of the hook, at its locking end.
guide_gap = 0.40; // [0.2:0.2:1.0]
// Total interference across the 6 mm beam. Larger grips tighter.
clip_grip = 0.12; // [0:0.02:0.26]
// Distance from the back of the base to the wall.
wall_spacing = 8; // [4:1:16]

/* [Front drum support] */
// Measured from the front drum face to the hex axle tip. Assembly preview only.
support_recess = 3.5; // [3:0.1:4]
// Stationary round pin inside the rotating drum hex. A smaller pin runs looser.
support_pilot_d = 9.6; // [9.2:0.05:9.8]

/* [Hidden] */
$fn = 96;
eps = 0.02;
rotor_h = 6;
base_h = 5;
cover_h = 4;
back_face = -endshake/2-pad_height;
front_face = rotor_h+endshake/2+pad_height;
plate_gap = front_face-back_face;
socket_depth = 3; // measured from the raised bearing face
wheel_axis = [0,0];
mesh_angle = 10;
driver_axis = 4/PI*14*3*[cos(mesh_angle),sin(mesh_angle)];
hook_axis = [-29,30];
pend_axis = [0,-76]; // wheel-to-pendulum clearance increased 0.4 mm
compound_n = 84;
compound_pin = 14;
drum_n = 98;
function gear_step(n1,n2,angle) = 2*(n1+n2)/PI*[cos(angle),sin(angle)];
compound_mesh_dir = -32;
drum_mesh_dir = 18;
compound_axis = driver_axis+gear_step(14,compound_n,compound_mesh_dir);
drum_axis = compound_axis+gear_step(compound_pin,drum_n,drum_mesh_dir);
train_ratio = (70/14)*(compound_n/14)*(drum_n/compound_pin);
post = [[-27,-66],[-33,48],[69,62],[77,-80],[150,68],[172,-75]];
mounts = [[-41,-74],[-41,69],[190,69],[190,-74]];
axes = [wheel_axis,driver_axis,hook_axis,pend_axis,compound_axis];
bank = [3,33];
pad = [3,37];
lock_depth = 2;
lock_radius = -hook_axis.x;
unlock_lift = asin(lock_depth/lock_radius);
tooth_step = 360/7;
driver_home = mesh_angle+90-360/70*(0.5-(mesh_angle-90)/(360/14));
function meshed(a,n,m,dir) = dir+90-360/m*(0.5-(dir-90-a)/(360/n));
compound_home = meshed(driver_home,14,compound_n,compound_mesh_dir);
drum_home = meshed(compound_home,compound_pin,drum_n,drum_mesh_dir);
// The drum wheel occupies the front tooth plane only. A pedestal supports its
// underside; the cover bearing carries the journal up to the winding channel.
wheel_back_z = 4;
journal_d = 12;
bush_flats = 16;
drum_z = front_face+cover_h+1.2;
shoulder_z = drum_z+8.6;
bush_front_z = shoulder_z-0.8;
drum_h = 18;
key_tip_z = drum_z+drum_h-0.45;
spindle_key = 10;
hex_depth = drum_z+drum_h-shoulder_z;
drum_r = drum_diameter/2;
flange_r = drum_r+3;
// Diagonal placement on the 256 mm bed with a 3 mm minimum edge margin.
bob_dx = 6.6;
bob_pitch = 14.5;
bob_r = 8.2;
bob_last = floor(5*((256-2*3-bob_r)*sqrt(2)-51.8-bob_dx))/5;
bob_floor = 1.2;
bob_h = bob_floor+nut_height+0.4;
keeper_h = 1.6;
function bob_y(row) = -bob_last+(3-row)*bob_pitch;
bob_centres = [for(row=[0:3],side=[-1,1]) [side*bob_dx,bob_y(row)]];
keeper_screws = [for(row=[0,2]) [0,(bob_y(row)+bob_y(row+1))/2]];
passing_t = passing_layers*layer_height;
return_t = return_layers*layer_height;
tongue_angle = 15;
tongue_root = 9;
backing_reach = 58;
tongue_z = 3.2;
tongue_width = 2.6;
key_slop = 0.16;
return_root = [-30,pad.y-return_preload];
return_key_length = 12;
return_end = 36;
return_z = 3-return_width/2;
amp = 30;
// The unchanged pendulum nose from watch4, in coordinates about its steel axle.
nose = [[0,50],[2,49.8],[2,48],[2,25],[-2,25],[-2,45],[0,45]];

function rot2(a,p) = [cos(a)*p.x-sin(a)*p.y,sin(a)*p.x+cos(a)*p.y];
function limit(x,a,b) = min(b,max(a,x));
function bend_profile(u) = u*u*(3-u)/2;
function pend_nose(a) = [for(p=nose) pend_axis+rot2(a,p)];
function around_hook(a,p) = hook_axis+rot2(a,p-hook_axis);
function from_down(p) = atan2(p.x,-p.y);

// Vertices and edge/circle intersections of a polygon clipped to a contact radius.
// Radial-face contact can start on an edge even when both end vertices lie outside.
function circle_hits(a,b,r) =
    let(v=b-a, aa=v*v, av=a*v, disc=av*av-aa*(a*a-r*r))
    disc<0 || aa==0 ? [] :
    [for(s=[-1,1]) let(t=(-av+s*sqrt(disc))/aa) if(t>0 && t<1) a+t*v];
function inside_radius(points,origin,r) =
    let(q=[for(p=points) p-origin])
    [for(i=[0:len(q)-1]) each concat(norm(q[i])<=r ? [q[i]] : [],
        circle_hits(q[i],q[(i+1)%len(q)],r))];

// A smooth flexing root meets a straight distal portion at the same tangent.
// The equivalent pivot also defines the contact geometry used by the animation.
virtual_y = tongue_root+(tongue_reach-tongue_root)/3;
virtual_p = [passing_t/2,-virtual_y];
free_radius = tongue_reach-virtual_y;
blend_len = virtual_y-tongue_root;
function backed_x(b) = (backing_reach-virtual_y)*tan(b)+passing_t/2*(1/cos(b)-1);
function backing_angle(lo=0,hi=5,k=18) = k==0 ? (lo+hi)/2 :
    let(m=(lo+hi)/2) backed_x(m)>backing_gap ?
    backing_angle(lo,m,k-1) : backing_angle(m,hi,k-1);
bmax = backing_angle();
function leaf_side(b) = rot2(tongue_angle+b,[1,0]);
virtual_world = hook_axis+rot2(tongue_angle,virtual_p);
backed_dir = tongue_angle+bmax;
backed_offset = (virtual_world-hook_axis)*leaf_side(bmax)-passing_t/2;
backed_tip = virtual_world+rot2(backed_dir,[-passing_t/2,-free_radius]);
backed_radius = norm(backed_tip-hook_axis);
function flex_demand(p,outbound) =
    let(q=inside_radius(pend_nose(p),virtual_world,free_radius))
    len(q)==0 ? 0 : outbound ?
        min(0,min([for(v=q) from_down(v)-tongue_angle-asin(passing_t/2/norm(v))])) :
        limit(max([for(v=q) from_down(v)-tongue_angle+asin(passing_t/2/norm(v))]),0,bmax);
function hook_demand(p) =
    let(q=inside_radius(pend_nose(p),hook_axis,backed_radius))
    len(q)==0 ? 0 : max(0,max([for(v=q)
        from_down(v)-backed_dir-asin(backed_offset/norm(v))]));
function release_edge(lo=0,hi=15,k=17) = k==0 ? hi :
    let(m=(lo+hi)/2) len(inside_radius(pend_nose(m),hook_axis,backed_radius))>0 ?
    release_edge(lo,m,k-1) : release_edge(m,hi,k-1);
release_p = release_edge();
release_lift = hook_demand(release_p+0.002);
// Small-angle free return: I*h'' = -k*r*(preload+r*h), h in radians.
// 2750 MPa is Bambu's nominal XY bending modulus for PLA Basic. The solid CAD
// mass properties give ~1015 g mm^2 for the hook and tongue.
// Gravity assists this particular hook when upright. Pivot stiction, banking
// rebound, print variation and drive torque are unmeasured and omitted.
// Solid printed pendulum and keeper, then two nominal 2.3 g steel nuts per
// loaded row (outermost rows first). Hardware and infill affect the actual period.
bob_nut_ys = [for(row=[0:3]) if(row>=4-loaded_pairs) -bob_y(row)];
function sum_values(a,i=0) = i==len(a) ? 0 : a[i]+sum_values(a,i+1);
pend_moment = 4249 + 4.6*sum_values(bob_nut_ys); // g mm, nominal printed first moment
pend_inertia = 999103 + 4.6*sum_values([for(y=bob_nut_ys) y*y+bob_dx*bob_dx]);
pend_period = 2*PI*sqrt(pend_inertia/(9810*pend_moment))*(1+pow(amp*PI/180,2)/16);
leaf_span = pad.x-return_root.x;
lever = pad.x-hook_axis.x;
leaf_k = 2750*return_width*pow(return_t,3)/(4*pow(leaf_span,3));
omega = sqrt(leaf_k*lever*lever/(1015e-6)); // rad/s
preload_angle = return_preload/lever*180/PI;
dp_dt = -2*PI/pend_period*sqrt(amp*amp-release_p*release_p);
lift_velocity = dp_dt*(hook_demand(release_p+0.022)-release_lift)/0.02;
free_cos = release_lift+preload_angle;
free_sin = lift_velocity/omega;
bank_time = (atan2(free_sin,free_cos)+acos(preload_angle/norm([free_cos,free_sin])))*PI/180/omega;
function free_return(p) = let(dt=(acos(limit(p/amp,-1,1))-acos(release_p/amp))/360*pend_period,
    a=omega*dt*180/PI) dt>=bank_time ? 0 :
    max(0,free_cos*cos(a)+free_sin*sin(a)-preload_angle);
function lift_at(p,outbound) = outbound ? 0 : p>=release_p ? hook_demand(p) :
    free_return(p);
function unlock_edge(lo=release_p+0.01,hi=23,k=17) = k==0 ? (hi+lo)/2 :
    let(m=(hi+lo)/2) hook_demand(m)>unlock_lift ?
    unlock_edge(m,hi,k-1) : unlock_edge(lo,m,k-1);
unlock_p = unlock_edge();

// The leading radial tooth face can advance only as far as the pendulum nose.
// The acceleration of the weight train is represented by an advance
// limit; geometric contact with the pendulum then controls the impulse tooth.
function impulse_limit(p) =
    let(q=inside_radius(pend_nose(p),wheel_axis,30))
    len(q)==0 ? tooth_step : limit(min([for(v=q) from_down(v)])+tooth_step/2,0,tooth_step);
function wheel_at(p,outbound) = outbound || p>=unlock_p ? 0 :
    min(tooth_step,4*(unlock_p-p),impulse_limit(p));

swings = use_animation ? swings_per_loop*$t : manual_phase;
finished_swings = floor(swings);
phase = swings-finished_swings;
pa = -amp*cos(360*phase);
outbound = phase<0.5;
ha = lift_at(pa,outbound);
ba = outbound ? flex_demand(pa,true) : ha>0 && pa>=release_p ? bmax :
    pa>=release_p ? flex_demand(pa,false) : 0;
wa = wheel_at(pa,outbound);

function involute_point(
    pitch_diameter, pressure_angle, angle
) = let(
    pitch_radius = pitch_diameter/2,
    base_radius = pitch_radius * cos(pressure_angle),
    circle_angle = angle + pressure_angle,
    circle_point = base_radius * [-sin(circle_angle), cos(circle_angle)],
    zero_rope_length = pitch_radius * sin(pressure_angle),
    rope_length = zero_rope_length + base_radius * angle * PI / 180,
    rope_direction = [cos(circle_angle), sin(circle_angle)]
) circle_point + rope_length * rope_direction;

module involute_arc(
    pitch_diameter, pressure_angle, angle_range
) {
   polygon(concat(
        [[0,0]], 
        [for (angle=angle_range) 
            involute_point(pitch_diameter, pressure_angle, angle)]
    ));
}    

module one_tooth(pitch_diameter, pressure_angle, tooth_width_angle) {
    intersection() {
        rotate(-tooth_width_angle/2) involute_arc(
            pitch_diameter, pressure_angle, 
            [-pressure_angle:2:2*pressure_angle]);
        mirror([1,0])
        rotate(-tooth_width_angle/2) involute_arc(
            pitch_diameter, pressure_angle, 
            [-pressure_angle:2:2*pressure_angle]);
    }
}

function d_outer(n_tooth, pitch=4, addendum=1) 
    = 2*addendum + pitch * n_tooth / PI;

module gear(
    n_tooth, 
    pitch=4, 
    addendum=1, dedendum=1.5, pressure_angle=25, d_inner=0, backlash=0, spoke_width=undef
) {
    pitch_diameter = pitch * n_tooth / PI;
    difference() {
        union() {
            intersection() {
                for (i=[1:n_tooth]) {
                    rotate(360/n_tooth*i) 
                    one_tooth(pitch_diameter, pressure_angle, 180/n_tooth - 360*backlash/(PI*pitch_diameter));
                }
                circle(d=pitch_diameter + 2*addendum);
            }
            circle(d=pitch_diameter - 2*dedendum);
        }
        spoke_holes(pitch_diameter - 2*dedendum, is_undef(spoke_width) ? pitch : spoke_width, d_inner);
    }
}

module spoke_holes(d, w, d_inner=0) {
    for (a = [90:90:360]) rotate(a) {
        offset(w) offset(-w)
        difference() {
            intersection() {
                translate([w/2, w/2]) square(d);
                circle(d=d-2*w);
            }
            circle(d=d_inner);
        }
    }
}

module at(p,z=0) { translate([p.x,p.y,z]) children(); }
module beam(p,q,r,h) {
    linear_extrude(h) hull() {
        translate(p) circle(r);
        translate(q) circle(r);
    }
}
module bore(h) {
    $fn = 60;
    lead = 0.4;
    translate([0,0,-eps]) cylinder(d=running_bore,h=h+2*eps);
    cylinder(d1=running_bore+3*lead,d2=running_bore,h=lead);
    translate([0,0,h-lead]) cylinder(d1=running_bore,d2=running_bore+3*lead,h=lead);
}
module escape_wheel() {
    difference() {
        union() {
            linear_extrude(2) {
                circle(r=23);
                for(i=[0:6]) rotate(i*tooth_step)
                    polygon([[0,0],[0,30],[0.6,29.8],[20,0]]);
            }
            linear_extrude(rotor_h) gear(14);
        }
        bore(rotor_h);
    }
}
module driver() {
    difference() {
        union() {
            linear_extrude(rotor_h) gear(14);
            translate([0,0,4]) linear_extrude(2) gear(70,backlash=0.14);
        }
        bore(rotor_h);
    }
}
module hexagon(af,h) {
    rotate([0,0,30]) cylinder(d=af/cos(30),h=h,$fn=6);
}
module compound() {
    difference() {
        union() {
            linear_extrude(2) gear(compound_n,d_inner=d_outer(compound_pin)+3,backlash=0.14,spoke_width=5);
            translate([0,0,2-eps]) linear_extrude(rotor_h-2+eps) gear(compound_pin);
        }
        bore(rotor_h);
    }
}
module drum_wheel() {
    difference() {
        union() {
            translate([0,0,wheel_back_z]) linear_extrude(2)
                gear(drum_n,d_inner=24,backlash=0.14,spoke_width=6);
            translate([0,0,wheel_back_z]) cylinder(d=journal_d,h=shoulder_z-wheel_back_z);
            translate([0,0,shoulder_z-eps])
                hexagon(spindle_key,key_tip_z-shoulder_z-0.5+eps);
            hull() {
                translate([0,0,key_tip_z-0.5-eps]) hexagon(spindle_key,eps);
                translate([0,0,key_tip_z-eps]) hexagon(spindle_key-1,eps);
            }
        }
        // The fixed steel pin ends inside the round journal. The hex tip is solid.
        translate([0,0,wheel_back_z-eps]) cylinder(d=running_bore,h=12,$fn=60);
        translate([0,0,wheel_back_z]) cylinder(d1=running_bore+1.2,d2=running_bore,h=0.4,$fn=60);
    }
}
module drum_bearing() {
    rear_z = front_face-pad_height;
    difference() {
        union() {
            translate([0,0,rear_z]) cylinder(d=23,h=pad_height+eps);
            translate([0,0,front_face]) hexagon(bush_flats,cover_h);
            translate([0,0,front_face+cover_h-eps])
                cylinder(d=bush_flats-0.2,h=bush_front_z-front_face-cover_h+eps);
        }
        translate([0,0,rear_z-eps]) cylinder(d=journal_d+journal_clearance,h=bush_front_z-rear_z+2*eps);
    }
}
// Local Z=0 is the spindle entry. The short relief at the opposite end
// keeps first-layer spread outside the working flats when printed front down.
module hex_socket(af) {
    translate([0,0,-eps]) hexagon(af,hex_depth+2*eps);
    hull() {
        translate([0,0,-eps]) hexagon(af+0.8,eps);
        translate([0,0,0.55]) hexagon(af,eps);
    }
    hull() {
        translate([0,0,hex_depth-0.35-eps]) hexagon(af,eps);
        translate([0,0,hex_depth]) hexagon(af+0.6,eps);
    }
}
module fit_strip() {
    difference() {
        linear_extrude(hex_depth) offset(r=2) translate([-25,-9]) square([50,18]);
        for(i=[-1:1]) {
            af = drum_socket_af+i*0.15;
            at([17*i,1.5],hex_depth) rotate([180,0,0]) hex_socket(af);
            at([17*i,-7],hex_depth-0.4) linear_extrude(0.4+eps)
                text(str(af),size=3,halign="center",valign="center");
        }
    }
}
module drum() {
    difference() {
        rotate_extrude() polygon([[0,0],[flange_r,0],[flange_r,1.6],
            [drum_r,4.6],[drum_r,drum_h-4.6],[flange_r,drum_h-1.6],
            [flange_r,drum_h],[0,drum_h]]);
        translate([0,0,-eps]) cylinder(d=bush_flats+2,h=shoulder_z-drum_z+eps);
        translate([0,0,shoulder_z-drum_z]) hex_socket(drum_socket_af);
        at([drum_r+1.5,0],drum_h-4.6) cylinder(d=1.8,h=4.6+eps);
    }
}
module bob_outline() {
    hull() for(p=bob_centres) translate(p) circle(r=bob_r);
}
module keeper() {
    difference() {
        linear_extrude(keeper_h) bob_outline();
        for(p=bob_centres) at(p,-eps) cylinder(d=7,h=keeper_h+2*eps);
        for(p=keeper_screws) at(p,-eps) cylinder(d=screw_bore,h=keeper_h+2*eps);
    }
}
module pendulum() {
    difference() {
        union() {
            linear_extrude(rotor_h) polygon(nose);
            linear_extrude(rotor_h) polygon([[-2,25],[2,25],[2,-18],[3,-38],
                [3,bob_y(0)],[-3,bob_y(0)],[-3,-38],[-2,-18]]);
            linear_extrude(bob_h) bob_outline();
        }
        bore(rotor_h);
        for(p=bob_centres) at(p,bob_floor) hexagon(nut_flats+nut_fit,bob_h-bob_floor+eps);
        for(p=keeper_screws) at(p,-eps) cylinder(d=screw_bore,h=bob_h+2*eps);
    }
}

// Local +X backs the passing tongue on the unlocking stroke. The bay is open
// on the front for insertion. The small cover rib above it retains the key.
key_min = [0,-tongue_root];
key_size = [4.6,5];
module tongue_key(z,h,clearance=0) {
    at(key_min-[clearance,clearance],z)
        cube([key_size.x+2*clearance,key_size.y+2*clearance,h]);
}
module hook() {
    difference() {
        union() {
            cylinder(d=9,h=rotor_h);
            linear_extrude(rotor_h) translate(-hook_axis) {
                // Circular locking face has constant radius about the hook axle.
                intersection() {
                    translate(hook_axis) circle(r=lock_radius,$fn=360);
                    polygon([[hook_axis.x+sqrt(lock_radius*lock_radius-lock_depth*lock_depth),30-lock_depth],
                        [0.2,30-lock_depth],[0.2,35.6],[-2,35.6],
                        [-2,32],[-29,32],[-29,30],[-2,30]]);
                }
                polygon([[-2,34.5],[-0.6,34.5],[-0.6,35],[3,35],
                    [3.6,35.6],[3.6,36.8],pad,[-2,35.8]]);
            }
            difference() {
                rotate([0,0,tongue_angle]) at([-1.4,-tongue_root-1.3])
                    cube([7.4,tongue_root+1.3,rotor_h]);
                at(-hook_axis,-eps) cylinder(r=30.7,h=rotor_h+2*eps);
            }
            rotate([0,0,tongue_angle]) {
                at([passing_t+backing_gap,-backing_reach],tongue_z)
                    cube([3,backing_reach-tongue_root+1,rotor_h-tongue_z]);
            }
        }
        bore(rotor_h);
        rotate([0,0,tongue_angle]) {
            tongue_key(tongue_z-0.12,rotor_h,key_slop);
            at([-1.5,-tongue_root-1.35],tongue_z-0.12)
                cube([1.5+passing_t+backing_gap,1.5,rotor_h]);
        }
    }
}

// Quadratic centreline through a flexing root with a tangent straight end.
// Both printed blade faces lie flat along the length at zero deflection.
function blend_side(u,b,side) =
    let(start=virtual_p+[0,blend_len], finish=virtual_p+rot2(b,[0,-blend_len]),
        c=(1-u)*(1-u)*start+2*u*(1-u)*virtual_p+u*u*finish,
        v=(1-u)*(virtual_p-start)+u*(finish-virtual_p))
    c+side*passing_t/2*[-v.y,v.x]/norm(v);
function passing_edge(b,side) = concat(
    [for(i=[0:16]) blend_side(i/16,b,side)],
    [virtual_p+rot2(b,[side*passing_t/2,-free_radius])]);
module passing_tongue(b=0) {
    linear_extrude(tongue_width)
        union() {
            polygon(concat(passing_edge(b,-1),
                [let(e=passing_edge(b,1)) for(i=[len(e)-1:-1:0]) e[i]]));
            translate(key_min) square(key_size);
        }
}

function return_contact(a) = around_hook(a,pad)-return_root;
function leaf_y(x,c) = x<=0 ? 0 : x<=c.x ? c.y*bend_profile(x/c.x) :
    c.y*(1+1.5*(x-c.x)/c.x);
module return_leaf(a=0,installed=false) {
    c = installed ? return_contact(a) : [pad.x-return_root.x,0];
    xs = concat([-0.1],[for(i=[0:24]) c.x*i/24],[return_end]);
    union() {
        at([-return_key_length,0],back_face+0.10) cube([return_key_length,3,plate_gap-0.30]);
        at([0,0],return_z) linear_extrude(return_width)
            polygon(concat([for(x=xs) [x,leaf_y(x,c)]],
                [for(i=[len(xs)-1:-1:0]) [xs[i],leaf_y(xs[i],c)+return_t]]));
    }
}
module return_socket() {
    // The loaded key rests on its lower left and upper right lands. Relief on
    // the opposite corners leaves insertion clearance without consuming preload.
    l = return_key_length;
    s = key_slop;
    at(return_root,back_face-eps) difference() {
        translate([-l-1.5,-1.5,0]) cube([l+3,6,plate_gap-0.20]);
        translate([0,0,-eps]) linear_extrude(plate_gap+eps)
            polygon([[-l-s,0],[-l+2,0],[-2,-s],[2,-s],[2,return_t+s],
                [s,return_t+s],[s,3],[-2,3],[-l+2,3+s],[-l-s,3+s]]);
        at(hook_axis-return_root,-eps) cylinder(r=5.3,h=plate_gap+eps);
    }
}

// Build both frame pieces in assembly coordinates. Only the small circular
// pads can touch rotating parts at either end of their axial travel.
module frame(front) {
    h = front ? cover_h : base_h;
    z = front ? front_face : back_face-h;
    r = front ? 3 : 6;
    key_centre = return_root+[-return_key_length/2,1.5];
    difference() {
        union() {
            translate([0,0,z]) {
                beam(pend_axis,post[0],r,h);
                beam(wheel_axis,driver_axis,r,h);
                beam(wheel_axis,hook_axis,r,h);
                beam(wheel_axis,pend_axis,r,h);
                beam(hook_axis,post[1],r,h);
                beam(hook_axis,key_centre,r,h);
                beam(driver_axis,post[2],r,h);
                beam(driver_axis,compound_axis,r,h);
                beam(compound_axis,drum_axis,r,h);
                beam(compound_axis,post[3],r,h);
                beam(compound_axis,post[4],r,h);
                beam(drum_axis,post[4],r,h);
                beam(drum_axis,post[5],r,h);
                beam(post[2],post[4],r,h);
                beam(post[3],post[5],r,h);
                beam(pend_axis,post[3],r,h);
                at(drum_axis) cylinder(d=front ? 27 : 13,h=h);
                if(front) {
                    beam(hook_axis,post[0],3,h);
                    beam(post[1],post[2],3,h);
                    beam(hook_axis,hook_axis+rot2(tongue_angle+5,[2,-7]),4,h);
                } else {
                    beam(hook_axis,driver_axis,5,h);
                    beam(wheel_axis,bank,5,h);
                    for(i=[0:3]) {
                        beam(mounts[i],post[[0,1,4,5][i]],5,h);
                        at(mounts[i]) cylinder(d=13,h=h);
                    }
                    at(return_root+[-return_key_length-1.5,-1.5])
                        cube([return_key_length+3,6,h]);
                }
                for(p=post) at(p) cylinder(d=10,h=h);
            }
            for(p=axes) at(p,front ? front_face-pad_height : back_face-eps)
                cylinder(d=3.6,h=pad_height+eps);
            if(!front) {
                at(bank,back_face-eps) cylinder(d=4,h=rotor_h-back_face+eps);
                return_socket();
                at(drum_axis,back_face-eps) cylinder(d=7,h=wheel_back_z+pad_height+eps);
            }
        }
        for(p=post) at(p,z-eps) cylinder(d=screw_bore,h=h+2*eps);
        if(front) at(drum_axis,z-eps) hexagon(bush_flats+0.45,h+2*eps);
        else {
            for(p=post) at(p,z-eps) cylinder(d=6.3,h=3.3+eps);
            for(p=mounts) at(p,z-eps) cylinder(d=4.5,h=h+2*eps);
            at(drum_axis,back_face+pad_height+wheel_back_z-socket_depth)
                cylinder(d=axle_socket,h=socket_depth+eps,$fn=120);
        }
        for(p=axes) {
            face = front ? front_face-pad_height : back_face+pad_height;
            if(front) at(p,face-eps)
                cylinder(d=running_bore,h=cover_h+pad_height+2*eps,$fn=120);
            else at(p,face-socket_depth)
                cylinder(d=axle_socket,h=socket_depth+eps,$fn=120);
        }
    }
}
module spacer() {
    difference() {
        cylinder(d=9,h=plate_gap);
        translate([0,0,-eps]) cylinder(d=screw_bore,h=plate_gap+2*eps);
    }
}

include <mounts.scad>
include <drum_support.scad>

module assembly() {
    total = finished_swings*tooth_step+wa;
    da = drum_home-total/train_ratio;
    spool_z = show_drum_support ? key_tip_z+support_recess-drum_h : drum_z;
    mount_offset = show_drum_support ? support_shim : 0;
    color("#566d80") render(convexity=12) frame(false);
    for(p=post) color("#8b9eaa") at(p,back_face) spacer();
    color("#dfa443") rotate([0,0,wa]) render(convexity=12) escape_wheel();
    color("#cb8543") at(driver_axis) rotate([0,0,driver_home-(finished_swings*tooth_step+wa)/5])
        render(convexity=12) driver();
    color("#b7874a") at(compound_axis) rotate([0,0,compound_home+total/5*14/compound_n]) render() compound();
    color("#d29b52") at(drum_axis) rotate([0,0,da]) render() drum_wheel();
    color("#8199a3") at(drum_axis) render() drum_bearing();
    color("#a85837") at(drum_axis,spool_z) rotate([0,0,da]) render() drum();
    if(show_thread) color("#524941")
        at(drum_axis+[drum_r+0.25,0],spool_z+drum_h/2) rotate([90,0,0])
            cylinder(d=0.5,h=200+PI*drum_diameter*total/(360*train_ratio),$fn=16);
    at(pend_axis) rotate([0,0,pa]) {
        color("#408c91") render() pendulum();
        for(row=[0:3]) if(row>=4-loaded_pairs) for(side=[-1,1])
            color("silver") at([side*bob_dx,bob_y(row)],bob_floor)
                difference(){ hexagon(nut_flats,nut_height); translate([0,0,-eps]) cylinder(d=6,h=nut_height+2*eps); }
        color("#397579") translate([0,0,bob_h]) render() keeper();
    }
    at(hook_axis) rotate([0,0,ha]) {
        color("#c4553f") render(convexity=8) hook();
        color("#f4cf48") rotate([0,0,tongue_angle]) translate([0,0,tongue_z])
            passing_tongue(ba);
    }
    color("#a5cf67") at(return_root) return_leaf(ha,true);
    if(show_axles) for(p=axes) color("silver")
        at(p,back_face+pad_height-socket_depth+0.2)
            cylinder(d=1,h=rotor_h+endshake+2*socket_depth-0.4);
    if(show_axles) color("silver") at(drum_axis,back_face+pad_height+wheel_back_z-socket_depth)
        cylinder(d=1,h=rotor_h+endshake+2*socket_depth-0.4);
    if(show_cover) {
        color("#9baebf",0.75) render(convexity=12) watch_cover(cover_style=="integrated");
        if(cover_style=="original with clip") color("#cf7651") hook_clip();
    }
    if(show_drum_support) drum_support_assembly();
    if(mounting=="table stand") translate([0,0,-mount_offset]) table_stand();
    if(mounting=="wall spacers") for(p=mounts)
        color("#a57b62") at(p,back_face-base_h-wall_spacing-mount_offset) wall_spacer();
}

assert(release_lift>unlock_lift,"Tongue releases before pallet clears the tooth");
assert(return_width<rotor_h && return_t<2 && endshake>0);
if(show_measurements)
    echo(pendulum_deg=pa,hook_deg=ha,passing_bend_deg=ba,wheel_deg=wa,
        tooth_clear_at_pend_deg=unlock_p,tongue_slips_off_at_pend_deg=release_p,
        release_lift_deg=release_lift,required_lift_deg=unlock_lift,
        spring_only_return_ms=1000*bank_time,return_leaf_N_per_mm=leaf_k,
        plate_gap_mm=plate_gap,screw_grip_mm=base_h+cover_h+plate_gap,
        drum_to_esc_ratio=train_ratio,pendulum_period_estimate_s=pend_period,
        first_layer_mm_per_swing=PI*drum_diameter/(7*train_ratio),
        rod_cut_mm=rotor_h+endshake+2*socket_depth-0.4);
if(part=="assembly") assembly();
else if(part=="base") translate([0,0,base_h-back_face]) frame(false);
else if(part=="cover") translate([0,0,front_face+cover_h]) rotate([180,0,0]) watch_cover();
else if(part=="hook clip") translate([0,0,clip_front]) rotate([180,0,0])
    translate([-clip_anchor.x,-clip_anchor.y,0]) hook_clip();
else if(part=="wall spacer") wall_spacer();
else if(part=="table stand") stand_print();
else if(part=="drum support kit") drum_support_kit();
else if(part=="support anchor") anchor_print();
else if(part=="support arm") arm_print();
else if(part=="support pin") support_pin();
else if(part=="support spacer") support_spacer();
else if(part=="spacer") spacer();
else if(part=="hook") translate([0,0,rotor_h]) rotate([180,0,0]) hook();
else if(part=="passing tongue") rotate([0,-90,0]) passing_tongue();
else if(part=="return leaf") rotate([90,0,0]) return_leaf();
else if(part=="escape wheel") escape_wheel();
else if(part=="driver") translate([0,0,rotor_h]) rotate([180,0,0]) driver();
else if(part=="compound") compound();
else if(part=="drum wheel") translate([0,0,-wheel_back_z]) drum_wheel();
else if(part=="drum bearing") translate([0,0,-front_face+pad_height]) drum_bearing();
else if(part=="drum") translate([0,0,drum_h]) rotate([180,0,0]) drum();
else if(part=="fit strip") fit_strip();
else if(part=="pendulum") rotate([0,0,45]) pendulum();
else if(part=="bob keeper") translate([0,-(bob_y(0)+bob_y(3))/2,0]) keeper();
else assert(false,str("Unknown part: ",part));



