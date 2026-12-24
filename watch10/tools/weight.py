"""Pendulum and weight simulation for the 896:1 train. Run from watch10.

The tested escapement's impulse, hook and tongue geometry is read from watch8.scad.
Friction, air drag and train efficiency are assumptions, so the result is a range.
Usage: python tools/weight.py
"""
import json, subprocess as sp, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
sys.path.insert(0, "tools")
from check import SCAD


def table():
    d = Path(tempfile.mkdtemp())
    (d / "p.scad").write_text(f"include <{Path('../watch8/watch8.scad').resolve()}>\n"
        "echo(TAB=[for(p=[24:-0.1:-24]) [p,impulse_limit(p),hook_demand(p),flex_demand(p,false),flex_demand(p,true)]]);")
    sp.run([SCAD, "-o", str(d / "p.echo"), str(d / "p.scad")], check=True, capture_output=True)
    return (d / "p.echo").read_text()


t = table()
i=t.index('TAB = ')+6
T=np.array(json.loads(t[i:t.index(']]',i)+2]))[::-1]   # ascending p
P,WL,HK,_,FL=T.T
slip=P[np.where(FL<0)[0].max()]+0.1
D=np.pi/180; g=9.81
step=2*np.pi/7
# contact range of wheel limit (monotone part)
ok=(P>-13.7)&(P<13.7); Pc,Wc=P[ok],WL[ok]
wl=lambda p: np.interp(p,Pc,Wc)*D
slope=np.gradient(Wc,Pc); sl=lambda p: np.interp(p,Pc,slope)
# hook energy vs p (inbound): gravity + return spring
mh=(2.18*6.46+0.7)*1e-6*g       # N m per rad lift
k=2.938; 
def Uh(p):
    if p<8.169 or p>17.9: return 0.
    h=np.interp(p,P,HK)*D; x=0.032*h
    return mh*h+0.5*k*((x+1e-3)**2-1e-6)
Lf=0.0344; kt=0.833
def Ut(p):
    b=np.interp(p,P,FL)*D
    return 0.5*kt*(Lf*b)**2
UH=np.array([Uh(p) for p in P]); UT=np.array([Ut(p) for p in P])
dUH=np.gradient(UH,P*D); dUT=np.gradient(UT,P*D)
UHpk=UH.max(); UTpk=UT.max()
Ip=(1033454+4.6*(283.4**2+6.6**2)+2.4*261.65**2)*1e-9
Mg=(4217.5+4.6*283.4+2.4*261.65)*1e-6*g
mp=(18.75+2.76+4.6+2.4)*1e-3
Iw=1.67e-6
air=0.6*1.23e-5       # N m s^2 at Cd=1
def run(m,drop,eta,mu,cd,A0=28,cycles=60,dt=2e-4,Iw=Iw):
    tq=eta*m*g*drop/step         # torque at escape wheel
    fr=mu*mp*g*0.0008*0.85
    A=A0*D; hist=[]
    for c in range(cycles):
        # inbound from +A
        p,v=A,0.; w=0.; vw=0.; state=0; t=0; first=True
        while True:
            a=-Mg*np.sin(p)-air*cd*v*abs(v)-(fr*np.sign(v) if v else 0)
            pd=p/D
            if v<0 and 8.17<pd<17.9: a-=np.interp(pd,P,dUH)
            if state==0 and pd<=12.865 and v<0: state=1
            I=Ip
            if state==1:
                vw+=tq/Iw*dt; w+=vw*dt
                if pd>-13.6 and w>=wl(pd):
                    n=sl(pd); v=(Ip*v+n*Iw*vw)/(Ip+n*n*Iw); state=2
                elif w>=step: state=3
            elif state==2:
                n=sl(pd); I=Ip+n*n*Iw; a+=n*tq
                if pd<=-13.6: state=1; w=wl(-13.6); vw=n*v; 
            v+=a/I*dt; p+=v*dt; t+=dt
            if v>=0 and t>0.02: break
        # outbound from p<0
        if state==2: return None,'stuck in contact'
        while True:
            a=-Mg*np.sin(p)-air*cd*v*abs(v)-fr*np.sign(v or 1)
            pd=p/D
            if v>0 and 15.2<pd<slip: a-=np.interp(pd,P,dUT)
            v+=a/Ip*dt; p+=v*dt; t+=dt
            if v<=0: break
        A=p; hist.append((A/D,t))
        if A/D<slip: return None,'tongue not passed (%.1f deg, cycle %d)'%(A/D,c+1)
        if c>8 and abs(hist[-1][0]-hist[-2][0])<0.003: break
    return hist[-1]

DROP = 2 * np.pi * 0.02825 / (7 * 896)          # weight travel per swing cycle, m
CASES = [("low friction", .8, .15, .7), ("likely", .7, .2, 1.), ("likely, worse", .65, .25, 1.), ("high friction", .6, .3, 1.)]


def setup(pairs, clip_y, m=.0038):               # M6 nut pairs in the bob, clip with one nut at clip_y mm
    global Ip, Mg, mp
    ys = [283.4 - 14.5 * i for i in range(pairs)]
    m = m if clip_y else 0
    Ip = (1033454 + 4.6 * sum(y * y + 6.6**2 for y in ys) + 2.4 * 261.65**2) * 1e-9 + m * (clip_y * 1e-3)**2
    Mg = ((4217.5 + 4.6 * sum(ys) + 2.4 * 261.65) * 1e-6 + m * clip_y * 1e-3) * 9.81
    mp = (18.75 + 2.76 + 4.6 * pairs + 2.4) * 1e-3 + m


def eta(e, load=0):                              # one more mesh than the 3-stage watch 7, 3 % for the dial
    return e * .91 * .97 * (1 - load)


def least(c):
    setup(2, 190)
    lo, hi = 300, 3400
    while hi - lo > 20:
        mid = (lo + hi) / 2
        lo, hi = (lo, mid) if run(mid / 1e3, DROP, eta(c[1]), c[2], c[3])[0] else (mid, hi)
    return hi


def steady(a):
    c, m, load, y = a
    setup(2, y)
    r = run(m, DROP, eta(c[1], load), c[2], c[3])
    return f"{r[0]:.1f} deg, {r[1]:.4f} s" if r[0] else r[1]


if __name__ == "__main__":
    with ProcessPoolExecutor(6) as ex:
        for c, m in zip(CASES, ex.map(least, CASES)):
            print(f"{c[0]:14s} smallest weight that keeps it going {m / 1000:.2f} kg")
        jobs = [(c, m, l, 190) for c in CASES for m, l in ((1.2, 0), (1.5, 0), (1.5, .12), (1.8, 0), (1.8, .12))]
        for j, r in zip(jobs, ex.map(steady, jobs)):
            print(f"{j[0][0]:14s} {j[1]} kg{', alarm ringing' if j[2] else '':15s} {r}")
        jobs = [(CASES[1], 1.5, 0, y) for y in (0, 140, 165, 190, 210, 225)]
        for j, r in zip(jobs, ex.map(steady, jobs)):
            print(f"clip {'off' if not j[3] else str(j[3]) + ' mm'}: {r}   (target 1.0204 s)")
