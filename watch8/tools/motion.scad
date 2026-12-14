include <../watch8.scad>
function sample(t)=let(p=-amp*cos(360*t), out=t<0.5, h=lift_at(p,out), b=out?flex_demand(p,true):h>0 && p>=release_p ? bmax : p>=release_p ? flex_demand(p,false) : 0)
  [p,h,b,wheel_at(p,out)];
echo([for(i=[0:1440]) sample(i/1440)]);
