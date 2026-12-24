// Date works of watch 10: date wheel, two digit discs, month, weekday, moon and the year ring.
// Every module is centred on its own arbor, at its installed height, and stands at 1 January.
include <layout.scad>
use <works.scad>

/* A star is pushed by a finger for 0.7 to 1 step. A light spring on its snap star settles it. */
module arms(n,r,w,hub) offset(-0.3) offset(0.3) { for(i=[0:n-1]) rotate(360/n*i) hull() { circle(d=w,$fn=32); translate([r-w/2,0]) circle(d=w,$fn=32); } circle(r=hub); }
module finger(r,root,w0,w1) hull() { translate([root,-w0/2]) square([0.1,w0]); translate([r-w1/2,0]) circle(d=w1,$fn=32); }
slope7 = 35;                              // flank of every snap star
// Flanks of the snap star. The finger pushes past three quarters of a step, so the tips may be
// cut round, at the fraction `cut` of a step from the valley. That spares the clock some work.
function snap_at(n,rv,t,cut) = rv*exp(tan(slope7)*min(t,360/n*cut)*PI/180);
module snap(n,rv,cut=0.5) offset(0.3) offset(-0.3) polygon([for(i=[0:n-1]) each concat(
    [for(k=[0:11]) snap_at(n,rv,180/n*k/12,cut)*dir(360/n*i+180/n*k/12)],[for(k=[12:-1:1]) snap_at(n,rv,180/n*k/12,cut)*dir(360/n*(i+1)-180/n*k/12)])]);
// Spring for the star at C, with its foot at F. s = 1 for a star that turns clockwise, -1 for the other way.
// Drawn free: the nose stands `pre` deeper than the valley, so the spring always presses.
nose_t = 1.0;
function run_dir(C,F,s,rv) = heading(F,C)+s*asin((rv+2.3)/norm(C-F));
function nose_dir(C,F,s,rv) = run_dir(C,F,s,rv)+s*90;
module spring(C,F,s,rv,t,pre) { r = run_dir(C,F,s,rv); n = nose_dir(C,F,s,rv); foot = C+(rv+2.3)*dir(n);
    rib(F,foot+3*dir(r),t);
    hull() { translate(C+(rv+nose_t/cos(slope7)-pre)*dir(n)) circle(r=nose_t,$fn=40);
        for(q=[-2.4,2.4]) translate(foot+q*dir(r)) circle(d=t,$fn=24); } }

/* Date wheel. Two prints: 31-day star with month finger and gear, and the two finger plates. */
psi1 = -tilt; psi10 = 180+tilt; psix = heading(P0,Xm); psiw = heading(P0,W);
tens_days = [8,18,28,30];                 // after the 9th, 19th, 29th and 31st
module star31() difference() { circle(r=star31,$fn=180);
    for(i=[0:30]) rotate(step31*(i+0.5)) hull() { translate([star31-2.6+1.5,0]) circle(r=1.5,$fn=32); translate([star31+4,0]) circle(r=1.5,$fn=32); } }
qa = mesh_in(0,ring_n,14,heading(O,Q));   // idler at 1 January
da = mesh(0,28,32,heading(Q,P0));         // gear of the date wheel
function mesh_in(a,n,m,d) = d-90-360/m*((d-90-a)/(360/n)-floor((d-90-a)/(360/n)));
module date_pins(z,h) for(a=[0:120:240]) at(12*dir(a+20),z) cylinder(d=1.2,h=h,$fn=20);
module date_star() difference() {         // prints front down
    union() {
        slab(gf_z) rotate(psiw+2.0) star31();
        slab([gc_z[0],gf_z[0]+eps]) { circle(r=17.5); rotate(psix+4.59+step31*30) finger(23.7,15,3.4,1.4); }
        slab([gd_z[0],gd_z[1]+eps]) rotate(da) fine(32,wm_q,back=0.12);
    }
    translate([0,0,gd_z[0]]) rod(rod_bore,10); date_pins(gf_z[1]-3,4);
}
module date_fingers() difference() {      // prints front down
    union() {
        slab(ga_z) { circle(r=18.2); for(k=[0:29]) rotate(psi1+4.5+step31*k) finger(22.9,17,2.6,1.4); }
        slab([gb_z[0],gb_z[1]+eps]) { circle(r=17.8); for(k=tens_days) rotate(psi10+4.41+step31*k) finger(23.9,15,3.2,1.4); }
        slab([gf_z[1],gb_z[0]+eps]) circle(r=16.5);
    }
    translate([0,0,gf_z[1]]) rod(rod_bore,10); date_pins(gf_z[1]-1,4);
    at([0,15],ga_z[1]-1) cylinder(d=2,h=2,$fn=20);                        // points at the centre of the dial on the 1st
}
// Idler that takes the date wheel's turn to the year ring, 12 to 1.
module date_idler() difference() {
    union() { slab([pl_c[0],gd_z[0]+eps]) { rotate(qa) fine(14,back=0.12); } slab([gd_z[0],gd_z[1]-0.3]) fine(28,wm_q,back=0.12);
        slab([pl_c[1]-eps,gd_z[0]+eps]) circle(r=5.1); }
    translate([0,0,pl_c[0]]) rod(rod_bore,10);
}

/* Digit discs. The digits pass the windows 7.9 mm left and right of the middle. */
num_x = 7.9; num_r = N1.x-O.x-num_x; disc_r = 25.0;       // digits pass their windows level with the axis
num_y = N1.y-O.y;                                                           // height of the windows
om1 = heading(N1-O,[num_x,num_y]); om10 = heading(N10-O,[-num_x,num_y]);
rv1 = 6.0; rv10 = 5.2; rvm = 6.6; rvs = 8.2; rv7 = 8;                       // valley radii of the snap stars
face = "Liberation Sans Narrow:style=Bold";
module digit(g) text(str(g),size=10.4,font=face,halign="center",valign="center",$fn=24);
module ones_ink() for(g=[0:9]) let(a=-36*(g-1)) rotate(a) translate(num_r*dir(om1)) digit(g);
module tens_ink() for(i=[0:7]) let(a=-45*i) if(i%4>0) rotate(a) translate(num_r*dir(om10)) digit(i%4);
root1 = [18.1,-43.8]; root10 = [-18.1,-43.8];                               // feet of their springs, relative to O
function n_of(which) = which=="ones" ? 10 : 8;
module digit_disc(which,part) { one = which=="ones"; ink=0.6;
    n = n_of(which); psi = one ? psi1 : psi10; rv = one ? rv1 : rv10;
    s0 = nose_dir(one ? N1-O : N10-O,one ? root1 : root10,-1,rv);
    module art() if(one) ones_ink(); else tens_ink();
    if(part!=2) difference() {
        union() {
            slab(num_z) circle(r=disc_r,$fn=180);
            slab([snap_z[0]-eps,num_z[0]+eps]) rotate(s0) snap(n,rv,one ? 0.4 : 0.33);
            if(one) slab([ga_z[0]+0.1,ga_z[1]+0.1+eps]) rotate(psi+180-2) arms(n,6.4,1.7,3.4);
            else { slab([gb_z[0]+0.1,gb_z[1]-0.1]) rotate(psi+180-2) arms(n,5.6,1.7,3.4); slab([gb_z[1]-0.1-eps,snap_z[0]]) circle(r=5.0); }
        }
        translate([0,0,gb_z[0]]) rod(pin_bore,10);
        slab([disc_z[1]-0.7,disc_z[1]+1]) circle(r=4.2);                    // room for the boss of the dial
        translate([0,0,disc_z[1]-ink]) linear_extrude(1) art();
    }
    if(part!=1) translate([0,0,disc_z[1]-ink]) linear_extrude(ink) art();
}

/* Month: a 12-arm star beside the date wheel, geared 43 to 43 to the hand at 8 o'clock */
xg = 0; rg = mesh(xg,43,43,heading(Xm,R));
module mark_web() { web(16.6,6,5,3.4); translate([11.5,0]) circle(d=1.6,$fn=20); }     // the holes of both wheels face each other in January
module month_star() difference() {
    union() { slab(mon_z) difference() { rotate(xg) fine(43); rotate(heading(Xm,R)) mark_web(); } slab([pl_c[0],gc_z[0]+0.2]) circle(r=4.6);
        translate([0,0,gc_z[0]-1.9]) cylinder(r1=4.6,r2=6.4,h=2+eps);
        slab([gc_z[0]+0.1,gc_z[1]-0.1]) rotate(psix+180-2) arms(12,7,1.7,4.6); }
    translate([0,0,pl_c[0]]) rod(pin_bore,10);
}
root_m = R-O+31*dir(14);
module month_wheel() difference() {
    union() { slab(mon_z) difference() { rotate(rg) fine(43); rotate(heading(R,Xm)) mark_web(); } tube(0,3,pl_c[0],dial_z); tube(0,4,dial_z-1,dial_z+dial_h+3.4);
        translate([0,0,dial_z-2]) cylinder(r1=3,r2=4,h=1+eps);
        translate([0,0,snap_z[0]-3.6]) cylinder(r1=3,r2=6.6,h=3.6+eps);
                slab([snap_z[0],62.2]) rotate(nose_dir(R-O,root_m,1,rvm)) snap(12,rvm,0.33);
        for(i=[1:5]) slab([62.2-eps,62.2+0.2*i]) offset(delta=-0.5*i) rotate(nose_dir(R-O,root_m,1,rvm)) snap(12,rvm,0.33); }
    translate([0,0,pl_c[0]]) rod(pin_bore,dial_z+1.2-pl_c[0]);
    flats(4,dial_z+dial_h+1,dial_z+dial_h+4);
}

/* Moon: a finger on the 24 h wheel pushes a 12-arm star once a day, 13 teeth turn the 64 of the disc */
moon_z = [60.9,62.4]; sf_z = [57.5,59.0]; ss_z = [59.0,60.5];
psis = heading(T,S); root_s = S-O+30*dir(-42);
ms = mesh(0,64,13,heading(M,S));
module moon_star() difference() {
    union() { slab(sf_z) rotate(psis+180-2) arms(12,11,2,5); slab([sf_z[1]-eps,ss_z[1]]) rotate(nose_dir(S-O,root_s,-1,rvs)) snap(12,rvs);
        slab([ss_z[1]-eps,moon_z[1]]) rotate(ms) fine(13,0.8); }
    translate([0,0,sf_z[0]]) rod(pin_bore,8);
    slab([sf_z[0]-1,sf_z[0]+1.3]) circle(r=2.6);                         // cap sits in here
}
module moon_disc() difference() {
    union() { slab([moon_z[0],moon_z[1]+eps]) fine(64,0.8); slab(disc_z) circle(r=26.9,$fn=180); tube(0,4,moon_z[0],dial_z+dial_h+2.4); }
    translate([0,0,moon_z[0]]) rod(rod_bore,20);
    slab([disc_z[1]-0.4,disc_z[1]+0.01]) for(s=[-1,1]) translate([15.2*s,0]) circle(d=17.9);      // seats for moon_spots
    translate([0,0,dial_z+dial_h+0.8]) for(a=[0:45:135]) rotate(a) cube([12,0.8,4],center=true);
}

/* Weekday, as in watch 9: finger on the wake day wheel, 45 mm spring */
star7 = 25.6; w7_z = [59.0,61.2];
module star_outline() offset(0.8) offset(-0.8) difference() { circle(r=star7);
    for(i=[0:6]) rotate(280+360/7*(i+0.5)) translate([star7+3.5,0]) circle(r=9.4); }
root7 = [18.1,8];
module week_star() difference() {
    union() {
        slab([pl_e[0],w7_z[0]]) star_outline();
        slab([w7_z[0]-eps,w7_z[1]-0.8]) rotate(nose_dir(D7-O,root7,1,rv7)) snap(7,rv7);
        for(i=[1:4]) slab([w7_z[1]-0.8-eps,w7_z[1]-0.8+0.2*i]) offset(delta=-0.35*i) rotate(nose_dir(D7-O,root7,1,rv7)) snap(7,rv7);
        tube(0,4,pl_e[0],dial_z+dial_h+3.4);
    }
    translate([0,0,pl_e[0]]) rod(rod_bore,20);
    flats(4,dial_z+dial_h+1,dial_z+dial_h+4);
}

/* Springs. Each plugs into the back of the dial with two pegs. [star, foot, second peg, sense, valley, blade, preload, z] */
SPRINGS = [
    ["week",D7-O,root7,[18.1,0],1,rv7,1.8,1.2,[59.6,61.2]],
    ["ones",N1-O,root1,root1+[0,7.5],-1,rv1,0.8,2.2,[61.2,62.0]],
    ["tens",N10-O,root10,root10+[0,7.5],-1,rv10,0.8,2.2,[61.2,62.0]],
    ["month",R-O,root_m,root_m+[7.5,0],1,rvm,0.8,2.2,[61.0,62.0]],
    ["moon",S-O,root_s,root_s+[7,-2.5],-1,rvs,1.0,1.6,[59.1,60.3]]];
module star_spring(k) { q = SPRINGS[k];
    slab(q[8]) spring(q[1],q[2],q[4],q[5],q[6],q[7]);
    slab([q[8][0],dial_z-0.1]) rib(q[2],q[3],5);
    for(p=[q[2],q[3]]) at(p,dial_z-0.2) cylinder(d=2.1,h=1.7,$fn=24);
}
function spring_pegs() = [for(q=SPRINGS) each [q[2],q[3]]];
function roll_points() = roll_at;
function cups() = cups_at;
function date_window_y() = num_y;
function spring_z(k) = SPRINGS[k][8][0];

/* Year ring: internal gear, wall and the notched edge for the click */
wall = [110,112.6];
function nose_at(u) = let(a=click_at(edge(u)), p=click_p+turn2(click_n-click_p,a)) turn2(p,-day*u);
module ring_edge() offset(r=-nose_r,$fn=16) polygon([for(i=[0:372*8-1]) nose_at(i/8)]);
module inner_gear() fine(ring_n,back=-0.12,add=1.15,ded=0.75);   // the hole of an internal gear
module year_ring() {
    slab(pl_c) difference() { ring_edge(); inner_gear(); for(i=[0:35]) rotate(10*i) rib([90.5,0],[94,0],5); for(i=[0:35]) rotate(10*i) rib([104.6,0],[107.4,0],5); }
    slab([pl_c[1]-eps,season_z[0]]) difference() { circle(r=wall[1],$fn=240); circle(r=wall[0],$fn=240); }
    for(i=[0:5]) rotate(30+60*i+(i==0 ? 6 : 0)) at([wall[0]+1.3,0],season_z[0]-eps) cylinder(d=2,h=1.4,$fn=24);   // one odd peg, so it fits one way
}
/* Season ring: pushed on the pegs after the day wheels are in, because they reach under it.
   Carries the printed picture. Its knurled rim sets the date. */
season_z = [60.4,62.0]; season_r = [98.5,rim_r];
module season_ring() difference() {
    union() { slab(season_z) difference() { circle(r=season_r[1]-0.9,$fn=372); circle(r=season_r[0],$fn=240); }
        slab(season_z) for(i=[0:123]) rotate(360/124*i) translate([season_r[1]-0.9,0]) circle(r=0.9,$fn=16); }
    for(i=[0:5]) rotate(30+60*i+(i==0 ? 6 : 0)) at([wall[0]+1.3,0],season_z[0]-eps) cylinder(d=2.15,h=1.55,$fn=24);
    slab([season_z[1]-0.3,season_z[1]+1]) translate([0,118.6]) square([1,4],center=true);                          // 1 January
}
module season_paper() slab([season_z[1],season_z[1]+0.2]) difference() { circle(r=117.7,$fn=240); circle(r=99.2,$fn=240); }   // seasons.pdf
// Four rollers on the back of the dial carry the ring. An M3 x 6 is the axle.
roll_r = 7; roll_at = [for(a=[4,62,118,215]) (season_r[0]-roll_r-0.15)*dir(a)];
module roller() difference() { union() { slab([season_z[0]-0.2,season_z[1]+0.45]) circle(r=roll_r); slab([season_z[1]+0.45-eps,season_z[1]+1.35]) circle(r=roll_r+1.6); }
    translate([0,0,season_z[0]-1]) rod(3.4,6); slab([season_z[0]-1,season_z[0]+0.5]) circle(r=3.1); }

module sleeve_pin() tube(0.8,2.5,works_z,pl_c[0]-0.2);
module sleeve_date() tube(1.7,2.6,60.9,dial_z-0.2);      // date wheel to dial
module cap() tube(0.62,2.2,0,1.2);         // glued on the end of a 1 mm pin in the dial

/* Weighted click. The ring in front of it keeps it on its rod. Drawn on its pivot, nose in the innermost position. Eight M10 nuts sit in the two cups. */
cups_at = [[7,-173],[26.1,-169.6]];        // they swing up to the edge of the dial at the end of February
cup_h = 35;                                // four nuts
cup_z = 41.5;
module click_arm() difference() {
    q = click_n-click_p; c = cups_at[0]-click_p;
    union() {
        slab([41.5,46.4]) { circle(r=5); rib([0,0],q+1.5*dir(nose_a),5); arc_rib([0,0],c,6,6); for(e=cups_at) translate(e-click_p) circle(r=11.6); }
        slab([46.4-eps,49.8]) { hull() { translate(q) circle(r=nose_r,$fn=32); translate(q+2.4*dir(nose_a)) circle(r=1.9); } }
        for(e=cups_at) at(e-click_p,cup_z) { cylinder(r=11.6,h=cup_h); translate([0,0,cup_h-eps]) cylinder(r1=11.6,r2=10.6,h=1); }
    }
    translate([0,0,41.5]) rod(rod_bore,8);
    for(e=cups_at) at(e-click_p,cup_z+1.2) rotate(10) cylinder(d=17.4/cos(30),h=50,$fn=6);
}
