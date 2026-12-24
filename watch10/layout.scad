// Watch 10 layout. Front is +Z, millimetres, degrees. Included by every file here.
// The escape wheel is the origin, as in watch 7 and 8.
$fn = 96;
eps = 0.02;

/* Fits. The user's gauge test: a 3 mm brass rod fits the 3.40 mm hole best. */
rod_socket = 3.40;     // fixed 3 mm rods in the plates
rod_bore   = 3.60;     // rotating parts, as in the tested ratchet
pin_socket = 1.30;     // 1 mm steel pins, blind sockets, unchanged
pin_bore   = 1.60;     // 1 mm steel pins, moving parts, unchanged
screw_bore = 3.40;
gap = 0.30;            // radial clearance between nested printed tubes

/* Tested escapement, watch 8 coordinates */
E0 = [0,0];
hook_at = [-29,30];
pend_at = [0,-76];
back_face = -0.8;
front_face = 6.8;
base_h = 5;
plate_h = 4;
mid_front = front_face+plate_h;           // 10.8
function dir(a) = [cos(a),sin(a)];
function pr(n,p=4) = n*p/(2*PI);          // pitch radius
function meet(P,rp,Q,rq,s) =              // point at rp from P and rq from Q
    let(d=norm(Q-P), u=(Q-P)/d, a=(rp*rp-rq*rq+d*d)/(2*d), h=sqrt(rp*rp-a*a))
    P+a*u+s*h*[-u.y,u.x];

/* Going train: 70/14 x 84/14 x 98/14 x 64/15 = 896 */
A = (pr(70)+pr(14))*dir(10);              // driver, angle unchanged
Cx = [0,108];                             // 25 minutes per turn
B = meet(A,pr(84)+pr(14),Cx,pr(98)+pr(14),-1);
G = Cx+[-45,sqrt(pow(pr(64)+pr(15),2)-45*45)];   // winding drum, left
H = [45,G.y];                             // alarm drum, right
O = G+[45,sqrt(pow(pr(64)+pr(36),2)-45*45)];     // centre of the dial
drum_r = 28;
flange_r = 32;
barrel_h = 15.2;
gear_z = mid_front+1.0;                   // 11.8, 0.8 washer and 0.2 gap
click_z = gear_z+4.8;
spool_z = gear_z+9.2;                     // 21
front_z = spool_z+barrel_h+0.8;           // 37, rear of the front plate
works_z = front_z+plate_h;                // 41, front of the front plate

/* Dial works, module 0.9. Hour wheel 48, day wheels 96, all 64.8 apart. */
wm = 0.9;
wp = wm*PI;                               // circular pitch
sub_r = 72*wm;                            // 64.8
T = O+sub_r*dir(90);                      // sun dial, 24 h pointer
W = O+sub_r*dir(-30);                     // wake alarm, 4 o'clock
R = O+sub_r*dir(210);                     // month, 8 o'clock
M = O+sub_r*dir(150);                     // moon, 10 o'clock
D7 = O+sub_r*dir(30);                     // weekday, 2 o'clock
J = O+meet([0,0],30*wm,[0,sub_r],54*wm,1);  // motion work, 3 h per turn
Z = O+[0,-22];                            // pivot of the alarm lever

/* Planes in front of the works plate: [rear, front] */
pl_d = [41.6,46.4];    // alarm lever, notch disc, minute saw
pl_c = [47.0,50.0];    // year ring, motion wheel
mon_z = [47.0,48.6];   // month gears
pl_a = [50.6,53.6];    // hour wheel, alarm day wheel
pl_b = [54.2,57.2];    // sun day wheel
pl_e = [57.8,61.0];    // weekday star
snap_z = [60.8,62.4];  // spring level of the ones, tens and month stars
disc_z = [62.4,64.4];  // moon disc
num_z = [63.0,64.4];   // ones and tens discs, thin and on 1 mm pins, so a soft spring can turn them
sun_z = [19,22.6,26.2,29.8];   // sunrise cam, sunset cam, sunset arm, gear
dial_z = 65.2;
dial_h = 3;
up = dial_z-61.6;       // the dial sits this much higher than in watch 9

/* Date works. The date wheel turns once a month, 31 steps, clockwise, on the 25-minute rod. */
P0 = Cx;                                  // axis of the date wheel
step31 = 360/31;
gd_z = [50.4,52.4];    // its gear, drives the year ring
gc_z = [52.4,54.1];    // month finger
gf_z = [54.2,56.4];    // 31-day star, pushed by the wake day wheel
gb_z = [57.2,59.1];    // tens fingers
ga_z = [59.1,60.7];    // ones fingers
cd_num = 28.4;                            // date wheel to ones and tens
tilt = step31*3/4;                        // both axes hang 8.7 degrees low, so tens and ones fingers line up
N1 = P0+cd_num*dir(-tilt);                // ones disc
N10 = P0+cd_num*dir(180+tilt);            // tens disc
Xm = meet(P0,30,R,43*wm,-1);              // month star, geared 43 to 43 to the month hand
wm_q = 1.0;                               // module of 32 to 28 teeth
Q = meet(P0,30*wm_q,O,89*wm,1);           // idler between date wheel and year ring
S = M+38.5*0.8*dir(30);                   // moon star, 13 to 64 teeth of module 0.8
star31 = 22.4;                            // radius of the 31-day star

/* Outline: arch above, half ellipse below */
rim_r = 121;
rim_w = 9;
tip_y = pend_at.y-16;
shoulder_y = 60;
function oval(o=0,n=72) = concat(
    [for(i=[0:n]) O+(rim_r-o)*dir(180*i/n)],
    [for(i=[0:n]) let(a=180+180*i/n)
        [0,shoulder_y]+[(rim_r-o)*cos(a),(shoulder_y-tip_y-o)*sin(a)]]);

// Angle of an m-tooth gear meshing with an n-tooth gear at angle a, seen along direction d.
function mesh(a,n,m,d) = d+90-360/m*(0.5-(d-90-a)/(360/n));
function heading(p,q) = atan2(q.y-p.y,q.x-p.x);
// Tooth phases that put every hand upright at 00:00 with the seats at 0 degrees.
j0 = mesh(0,15,45,heading(O,J));
h0 = mesh(j0,12,48,heading(J,O));
t0 = mesh(j0,12,96,heading(J,T));
w0 = mesh(h0,48,96,heading(O,W));
rw0 = mesh(h0,48,96,heading(O,R));
winter = 187.5; summer = 172.5;           // sun cam direction for the two lever positions
grip = 140-180;                           // handle direction relative to the cam line
c0 = mesh(0,18,72,winter)-(winter-180);

/* Year ring: 372 steps, twelve months of 31. Seven of them do not exist and are skipped.
   It turns counterclockwise and carries the sun cams and the picture of the seasons. */
len = [31,28,31,30,31,30,31,31,30,31,30,31];
day = 360/372;
function slot(m,d) = 31*(m-1)+d-1;        // m = 1..12
ring_n = 192;                             // internal teeth, module 0.9: 48-tooth sun idler and 14-tooth date idler
function turn2(p,a) = [p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a)];
/* Weighted click on the edge of the ring. Its nose rests in a notch every day and slides over
   the missing days at the end of a short month. Every 1st stands on the same level but 1 March,
   which lies lower because February drops three steps. March climbs back. Positions relative to O. */
nose_r = 1.0;
edge0 = 112.2;                            // nose centre on 1 March, the lowest place
slope = 35;                               // flanks of the daily notches
slide = 50;                               // the drop past the missing days
catch = [40,52];                          // steeper notch on the 1st after that drop stops the ring, the second for 1 March
arc1 = 117*day*PI/180;                    // one step along the edge
notch = 0.5*arc1*tan(slope);
function notch_h(m,d) = 0.5*arc1*tan(d>=1 || lost((m+10)%12+1)==0 ? slope : catch[m==3 ? 1 : 0]);
nose_a = 335;
click_n = edge0*dir(nose_a);              // nose in its innermost position
click_p = click_n-22*dir(nose_a+90);      // pivot square to the radius, behind the nose, so the ring drags it along
click_l = norm(click_n-click_p);
function lost(m) = 31-len[m-1];           // days missing at the end of month m
unit = arc1*tan(slide)+0.3;               // drop of one missing day
function first(m) = m==3 ? 0 : 2*unit;    // level of the 1st
function last(m) = lost(m)>0 ? 3*unit : 2*unit;       // level of the last day
// Distance of the nose centre from O when the ring stands at u steps.
function edge(u) = let(v=u-372*floor(u/372), m=floor(v/31)+1, d=v-31*(m-1), n=len[m-1]-1,
        base=edge0+first(m)+(last(m)-first(m))*min(d,n)/n, f=d-floor(d), low=edge0+first(m%12+1))
    d<=n ? base+notch_h(m,d)*(1-abs(2*f-1)) :
    let(e=(d-n)) e<0.5 ? edge0+last(m)+2*notch*e : edge0+last(m)+notch-(edge0+last(m)+notch-low)*(e-0.5)/(lost(m)+0.5);     // lost+0.5 steps down to the 1st
// Lever angle that puts the nose at distance r. Clockwise is negative and lifts the weight.
function click_at(r) = let(p=norm(click_p), g=acos((p*p+click_l*click_l-r*r)/(2*p*click_l)), g0=acos((p*p+click_l*click_l-edge0*edge0)/(2*p*click_l))) g0-g;

module at(p,z=0) { translate([p.x,p.y,z]) children(); }
module slab(z) { translate([0,0,z[0]]) linear_extrude(z[1]-z[0]) children(); }
module rib(p,q,w=6) { hull() { translate(p) circle(d=w); translate(q) circle(d=w); } }
module rod(d,h) { translate([0,0,-eps]) cylinder(d=d,h=h+2*eps,$fn=60); }
// Curved rib: circular arc from p to q with sagitta s, left of p to q positive.
module arc_rib(p,q,s,w=6,n=20) {
    c = norm(q-p)/2; u = (q-p)/(2*c); v = [-u.y,u.x];
    function f(t) = p+u*c*(1+t)+v*s*(1-t*t);
    for(i=[0:n-1]) rib(f(-1+2*i/n),f(-1+2*(i+1)/n),w);
}
// Involute gear for the dial works, same construction as the tested gear().
function inv(r,b,t) = let(a=b+t) r*(cos(b)*[-sin(a),cos(a)]+(sin(b)+t*PI/180*cos(b))*[cos(a),sin(a)]);
module tooth(r,b,w) {
    intersection() {
        rotate(-w/2) polygon(concat([[0,0]],[for(t=[-b:4:2*b]) inv(r,b,t)]));
        mirror([1,0]) rotate(-w/2) polygon(concat([[0,0]],[for(t=[-b:4:2*b]) inv(r,b,t)]));
    }
}
module fine(n,m=wm,back=0.10,add=0.9,ded=1.15) {
    r = n*m/2;
    intersection() {
        union() {
            for(i=[0:n-1]) rotate(360/n*i) tooth(r,25,180/n-back/r*180/PI);
            circle(r=r-ded*m);
        }
        circle(r=r+add*m);
    }
}
