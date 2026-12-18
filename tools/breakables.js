// --- Android port: breakable palms + respawn for palms and lamp/signal poles ---
const rtAnalog={stick:0,tilt:0};
const RESPAWN_AFTER=75, RESPAWN_FAR=90;
function hitPalm(v,x,z){
 for(let P of treesDyn){
  if(P.dead||abs(x-P.x)>3.4||abs(z-P.z)>3.4)continue;
  let dx=P.x-x,dz=P.z-z;
  if(abs(dx*cos(v.r)-dz*sin(v.r))>1.25||abs(dx*sin(v.r)+dz*cos(v.r))>2.55)continue;
  if(hypot(dx,dz)>=dist(v,P))continue;
  if(abs(v.speed)<3.3)return true;
  P.dead=elapsed;P.dir=v.r+(v.speed<0?PI:0);P.col.w=P.col.d=-99;
  burst(P.x,1.1,P.z);burst(P.x,P.h*.8,P.z);
  collision(abs(v.speed)*.25,null);v.speed*=.84
 }
 return false
}
function palmMatrix(P,t){
 let u=clamp((t-P.dead)/.95,0,1),angle=u*u*1.47+(u>=1?0:0);
 if(u>=1)angle=1.47+.05*Math.exp(-(t-P.dead-.95)*7)*sin((t-P.dead)*26);
 return matmul(model(P.x,0,P.z,P.dir,-angle),matmul(model(0,0,0,-P.dir),model(-P.x,0,-P.z)))
}
function renderPalms(s,t){
 let ex=s.eye[0],ez=s.eye[2];
 for(let P of treesDyn){
  if(P.dead&&t-P.dead>RESPAWN_AFTER&&hypot(P.x-ex,P.z-ez)>RESPAWN_FAR){P.dead=0;P.col.w=P.col.d=.62}
  if(!s.inView([P.x,4,P.z],9,640))continue;
  s.draw(P.mesh.body,P.dead?palmMatrix(P,t):identity)
 }
 for(let p of poles)if(p.dead&&t-p.dead>RESPAWN_AFTER&&hypot(p.x-ex,p.z-ez)>RESPAWN_FAR)p.dead=0;
}
function palmShadows(s){
 for(let P of treesDyn)if(!P.dead&&hypot(P.x-s.eyeShadow[0],P.z-s.eyeShadow[2])<290)s.draw(P.mesh.body);
}
function uploadPalms(s){
 for(let P of treesDyn){P.mesh=P.g.upload(s.gl);P.g=null;[P.x,P.z]=town(P.lx,P.lz)}
}
