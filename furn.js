import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mat,itemMat,FIX,screenTex,artTex,rng} from './tex.js';
import {H} from './plan.js';

const geoCache={};
function rbox(w,h,d,r){const k=[w,h,d,r].map(v=>v.toFixed(3)).join();if(geoCache[k])return geoCache[k];r=Math.min(r,Math.min(w,h,d)*0.45);return geoCache[k]=r>0.004?new RoundedBoxGeometry(w,h,d,2,r):new THREE.BoxGeometry(w,h,d)}
// box with its bottom at y
function box(g,w,h,d,m,x=0,y=0,z=0,r=0){const o=new THREE.Mesh(rbox(w,h,d,r),m);o.position.set(x,y+h/2,z);g.add(o);return o}
function cyl(g,rt,rb,h,m,x=0,y=0,z=0,seg=32){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),m);o.position.set(x,y+h/2,z);g.add(o);return o}
function shapeMesh(g,shape,depth,m,y,bevel=0.01){const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:32});geo.rotateX(-Math.PI/2);const o=new THREE.Mesh(geo,m);o.position.y=y;g.add(o);return o}
function ellipse(w,d){const s=new THREE.Shape();s.absellipse(0,0,w/2,d/2,0,Math.PI*2);return s}
function stadium(w,d){const s=new THREE.Shape(),r=d/2,a=w/2-r;s.moveTo(-a,-r);s.lineTo(a,-r);s.absarc(a,0,r,-Math.PI/2,Math.PI/2);s.lineTo(-a,r);s.absarc(-a,0,r,Math.PI/2,Math.PI*1.5);return s}
function blob(w,d,seed){const s=new THREE.Shape(),r=rng(seed),p1=r()*6,p2=r()*6;for(let i=0;i<=64;i++){const t=i/64*Math.PI*2,k=1+0.14*Math.sin(2*t+p1)+0.07*Math.sin(3*t+p2);const x=Math.cos(t)*w/2*k*0.92,y=Math.sin(t)*d/2*k*0.92;i?s.lineTo(x,y):s.moveTo(x,y)}return s}
// curved shell back for round chairs: an arc of a stretched torus behind the seat
function shell(g,R,tube,y0,y1,m,arc=1.3*Math.PI){const geo=new THREE.TorusGeometry(R,tube,10,40,arc);const o=new THREE.Mesh(geo,m);o.rotation.set(-Math.PI/2,0,Math.PI/2-arc/2);o.scale.set(1,1,(y1-y0)/(tube*2));o.position.y=(y0+y1)/2;g.add(o);return o}
function legs(g,w,d,h,m,inset=0.05,r=0.018){for(const sx of[-1,1])for(const sz of[-1,1])cyl(g,r,r*0.8,h,m,sx*(w/2-inset),0,sz*(d/2-inset),10)}

const B={};
B.sofa=(g,it,M)=>{const{w,d,h}=it,cl=it.s==='classic',out=it.s==='outdoor';const legM=cl?FIX.gold:out?FIX.walnut:FIX.black;const P=mat('fabric',it.p||'#b0582f');
  const lh=out?0.08:0.1;legs(g,w,d,lh,legM,0.08);const frameM=out?FIX.walnut:M;const armW=cl?0.14:0.17,backD=0.2;
  box(g,w,0.24,d,frameM,0,lh,0,0.04);
  const n=Math.max(1,Math.round((w-2*armW)/0.8)),cw=(w-2*armW)/n;
  for(let i=0;i<n;i++)box(g,cw-0.015,0.13,d-backD-0.03,M,-w/2+armW+cw*(i+.5),lh+0.24,backD/2,0.05);
  box(g,w,h-lh-0.24,backD,frameM,0,lh+0.24,-d/2+backD/2,cl?0.08:0.05);
  for(const sx of[-1,1])box(g,armW,cl?0.36:0.4,d,frameM,sx*(w/2-armW/2),lh+0.24,0,0.05);
  if(!cl)for(let i=0;i<n;i++){const o=box(g,cw-0.03,0.42,0.16,M,-w/2+armW+cw*(i+.5),lh+0.38,-d/2+backD+0.06,0.06);o.rotation.x=-0.12}
  if(cl){const t=box(g,w-0.04,0.03,0.04,FIX.gold,0,h-0.03,-d/2+backD/2);for(const sx of[-1,1])box(g,0.03,0.03,d-0.04,FIX.gold,sx*(w/2-armW/2),lh+0.6,0)}
  for(const sx of[-1,1]){const o=box(g,0.42,0.4,0.12,P,sx*(w/2-armW-0.3),lh+0.4,-d/2+backD+0.18,0.05);o.rotation.set(-0.25,sx*0.25,sx*0.08)}
  if(it.s==='sectional'||it.chaise){const sd=it.chaise||1,cdd=(it.cd||1.8)-d,cw2=0.95,xc=sd*(w/2-cw2/2);box(g,cw2,0.24,cdd,M,xc,lh,d/2+cdd/2,0.04);box(g,cw2-0.03,0.13,cdd,M,xc,lh+0.24,d/2+cdd/2-0.01,0.05);legs(g,cw2,cdd,lh,legM,0.06);g.children[g.children.length-1].position.z+=0}
};
B.armchair=(g,it,M)=>{const{w,d,h}=it,s=it.s;
  if(s==='classic'){legs(g,w*0.9,d*0.9,0.24,FIX.gold,0.04,0.02);box(g,w,0.18,d,M,0,0.24,0,0.05);box(g,w*0.86,h-0.42,0.12,M,0,0.42,-d/2+0.09,0.06);for(const sx of[-1,1]){box(g,0.09,0.24,d*0.85,M,sx*(w/2-0.05),0.42,0.02,0.04);box(g,0.03,0.03,d*0.85,FIX.gold,sx*(w/2-0.05),0.66,0.02)}box(g,w*0.86,0.03,0.03,FIX.gold,0,h-0.02,-d/2+0.09);return}
  if(s==='lounge'){B.sofa(g,{...it,s:'modern',p:'#9b8f84'},M);return}
  const R=w/2;
  if(s==='shell'){legs(g,w*0.8,d*0.8,0.22,FIX.black,0.04,0.014);cyl(g,R*0.92,R*0.9,0.14,M,0,0.22,0.02);box(g,w*0.78,0.08,d*0.6,M,0,0.36,0.06,0.04);shell(g,R-0.07,0.07,0.3,h,M,1.15*Math.PI);return}
  if(s==='desk'){legs(g,w*0.85,d*0.85,0.44,FIX.walnut,0.03,0.016);box(g,w,0.06,d,M,0,0.44,0,0.03);shell(g,R-0.05,0.05,0.5,h,M,1.1*Math.PI);return}
  // tub
  cyl(g,R*0.95,R*0.92,0.42,M,0,0,0.02);box(g,w*0.8,0.08,d*0.65,M,0,0.42,0.05,0.04);shell(g,R-0.1,0.1,0.25,h,M,1.35*Math.PI)};
B.chair=(g,it,M)=>{const{w,d,h}=it,s=it.s;
  if(s==='stool'){const r=w/2;cyl(g,0.02,0.02,0.62,FIX.black,0,0,0,10);cyl(g,0.2,0.2,0.02,FIX.black,0,0,0);cyl(g,r*0.9,r*0.85,0.07,M,0,0.62);shell(g,r*0.8,0.035,0.72,h,M,Math.PI);return}
  if(s==='bistro'){for(const sx of[-1,1])for(const sz of[-1,1]){const o=cyl(g,0.012,0.012,0.47,FIX.black,sx*0.17,0,sz*0.17,8);o.rotation.set(sz*0.08,0,-sx*0.08)}cyl(g,w*0.45,w*0.45,0.08,M,0,0.45);shell(g,w*0.42,0.012,0.6,h,FIX.black,Math.PI);return}
  if(s==='desk'){B.armchair(g,{...it,s:'desk'},M);return}
  // dining chair with rounded back
  const legM=M===mat('velvet',it.c)?FIX.walnut:FIX.walnut;legs(g,w*0.85,d*0.85,0.42,legM,0.04,0.017);box(g,w,0.08,d,M,0,0.42,0,0.035);
  const b=box(g,w*0.96,h-0.48,0.07,M,0,0.48,-d/2+0.05,0.035);b.rotation.x=-0.08};
B.table=(g,it,M)=>{const{w,d,h}=it,s=it.s;
  if(s==='organic'){shapeMesh(g,blob(w*0.78,d*0.78,it.id.length*7+3),h-0.07,M,0,0.005);shapeMesh(g,blob(w,d,it.id.length*7+3),0.05,M,h-0.06,0.01);return}
  if(s==='nest'){cyl(g,w*0.36,w*0.36,h,M,-w*0.12,0,-d*0.08,48);cyl(g,w*0.36,w*0.36,0.012,FIX.graphite,-w*0.12,h,-d*0.08,48);cyl(g,w*0.27,w*0.27,h*0.78,M,w*0.24,0,d*0.18,48);cyl(g,w*0.27,w*0.27,0.012,FIX.graphite,w*0.24,h*0.78,d*0.18,48);return}
  if(s==='oval'){shapeMesh(g,stadium(w,d),0.05,M,h-0.06,0.008);if(h>0.6){for(const sx of[-1,1]){const p=box(g,0.36,h-0.08,0.36,FIX.walnut,sx*w*0.27,0,0,0.05);p.scale.set(1,1,1)}}else shapeMesh(g,stadium(w*0.7,d*0.6),h-0.07,FIX.walnut,0,0.005);return}
  if(s==='round'){cyl(g,w/2,w/2,0.03,M,0,h-0.03);cyl(g,0.025,0.025,h-0.03,FIX.black,0,0,0,10);cyl(g,w*0.32,w*0.34,0.02,FIX.black);return}
  if(s==='pouf'){const o=cyl(g,w/2,w/2*0.9,h,mat('fabric','#ffffff','check'),0,0);return}
  if(s==='bistro'){cyl(g,w/2,w/2,0.015,M,0,h-0.015,0,48);for(let i=0;i<3;i++){const a=i/3*Math.PI*2,o=cyl(g,0.012,0.012,h,FIX.chrome,Math.cos(a)*0.2,0,Math.sin(a)*0.2,8);o.rotation.set(Math.sin(a)*0.25,0,-Math.cos(a)*0.25)}return}
  box(g,w,0.04,d,M,0,h-0.04,0,0.01);legs(g,w,d,h-0.04,M,0.05,0.025)};
B.rug=(g,it,M)=>{if(it.s==='round'){cyl(g,it.w/2,it.w/2,0.012,M,0,0.001,0,64)}else box(g,it.w,0.012,it.d,M,0,0.001,0)};
B.bed=(g,it,M)=>{const{w,d,h}=it,F=mat('fabric',it.frame||'#d5cbbd'),T=mat('fabric',it.throw||'#6b5242');
  box(g,w+0.12,0.3,d,F,0,0.04,0,0.05);box(g,w-0.02,0.22,d-0.08,FIX.linen,0,0.33,0.02,0.07);
  box(g,w+0.04,0.07,d*0.7,M,0,0.53,d*0.15,0.035);box(g,w+0.06,0.075,0.55,T,0,0.535,d/2-0.4,0.03);
  const np=w>1.4?2:1;for(let i=0;i<np;i++){const px=np===1?0:(i-.5)*w*0.5;const o=box(g,np===1?w*0.7:w*0.42,0.17,0.38,FIX.linen,px,0.55,-d/2+0.28,0.07);o.rotation.x=-0.35}
  if(np===2){const o=box(g,0.45,0.32,0.12,T,0,0.6,-d/2+0.45,0.05);o.rotation.x=-0.3}
  box(g,w+(np===2?0.4:0.12),h,0.12,F,0,0,-d/2-0.06,0.05);
  if(np===2)for(let i=-2;i<=2;i++)box(g,0.012,h-0.5,0.01,mat('fabric','#c2b8aa'),i*(w+0.4)/5,0.45,-d/2+0.005)};
B.cabinet=(g,it,M)=>{const{w,d,h}=it,s=it.s,y=it.y||0;const lh=(s==='float'||s==='console'||s==='fluted'||y)?0:0.08;
  if(s==='console'){box(g,w,0.05,d,M,0,y+h-0.05,0,0.01);box(g,w*0.92,h-0.05,d*0.8,M,0,y,0,0.01);return}
  if(lh)legs(g,w,d,lh,FIX.black,0.04,0.012);
  box(g,w,h-lh,d,s==='fluted'?mat(it.m,it.c):M,0,y+lh,0,0.01);
  if(s==='fluted'){const f=box(g,w-0.04,h-lh-0.05,0.01,mat(it.m,it.c,'flute'),0,y+lh+0.025,d/2);f.material.map.repeat.set(w*3,1)}
  else{const nd=s==='night'?2:Math.max(2,Math.round(w/0.6));for(let i=1;i<nd;i++)box(g,0.006,h-lh-0.04,0.006,FIX.graphite,-w/2+w*i/nd,y+lh+0.02,d/2);if(s==='night'||s==='dresser')box(g,w-0.04,0.006,0.006,FIX.graphite,0,y+lh+(h-lh)*0.5,d/2)}
  if(s==='float')box(g,w-0.1,0.01,0.01,FIX.warm,0,y-0.005,d/2-0.05)};
B.desk=(g,it,M)=>{const{w,d,h}=it;box(g,w,0.035,d,M,0,h-0.035,0,0.008);for(const sx of[-1,0,1])box(g,0.03,h-0.035,d-0.04,M,sx*(w/2-0.015),0,0);box(g,w,0.25,0.02,M,0,h+0.25,-d/2+0.01);box(g,w*0.9,0.025,0.25,M,0,h+0.55,-d/2+0.125)};
B.wardrobe=(g,it,M)=>{const{w,d,h}=it;
  if(it.s==='glass'){box(g,w,h,0.02,M,0,0,-d/2+0.01);for(const sx of[-1,1])box(g,0.03,h,d,M,sx*(w/2-0.015),0,0);box(g,w,0.03,d,M,0,h-0.03,0);box(g,w,0.08,d,M,0,0,0);
    const nd=Math.max(2,Math.round(w/0.55));for(let i=1;i<nd;i++)box(g,0.02,h,d-0.02,M,-w/2+w*i/nd,0,0);
    box(g,w-0.06,0.02,d-0.05,M,0,0.95,0);box(g,w-0.06,0.02,d-0.05,M,0,2.05,0);cyl(g,0.012,0.012,w-0.08,FIX.gold,0,1.85,0).rotation.z=Math.PI/2;
    const r=rng(w*100|0),cols=['#d9d1c4','#3b3f4a','#8a7a68','#f1ede6','#5e6b55','#b7a08a'];for(let x=-w/2+0.1;x<w/2-0.1;x+=0.07+r()*0.05)box(g,0.03,0.7+r()*0.3,d*0.7,mat('fabric',cols[Math.floor(r()*cols.length)]),x,1.0+0.15*r(),0,0.01);
    box(g,w-0.06,0.015,0.015,FIX.warm,0,h-0.06,d/2-0.06);box(g,w,h-0.1,0.01,FIX.darkglass,0,0.08,d/2-0.005);return}
  box(g,w,h,d,M,0,0,0,0.006);const nd=Math.max(1,Math.round(w/0.5));for(let i=1;i<nd;i++)box(g,0.005,h-0.04,0.005,FIX.graphite,-w/2+w*i/nd,0.02,d/2);
  for(let i=0;i<nd;i++){const x=-w/2+w*(i+(i%2?0.12:0.88))/nd;box(g,0.015,0.45,0.02,FIX.black,x,h*0.42,d/2+0.01)}};
B.shelf=(g,it,M)=>{const{w,d,h}=it;box(g,w,h,0.02,M,0,0,-d/2+0.01);for(const sx of[-1,1])box(g,0.035,h,d,M,sx*(w/2-0.017),0,0);const n=5;for(let i=0;i<=n;i++){box(g,w,0.03,d,M,0,i*(h-0.03)/n,0);if(i<n&&i>0)box(g,w-0.08,0.01,0.01,FIX.warm,0,i*(h-0.03)/n-0.012,d/2-0.04)}
  const r=rng(9),deco=['#d8cbb6','#2b2b2b','#c9a45c','#efe9df','#8a5a3c'];for(let i=0;i<n;i++){let x=-w/2+0.12;while(x<w/2-0.2){const dw=0.08+r()*0.18,dh=0.1+r()*0.22;r()<.5?box(g,dw,dh,d*0.5,mat('matte',deco[Math.floor(r()*5)]),x+dw/2,i*(h-0.03)/n+0.03,0,0.01):cyl(g,dw/2,dw/2.4,dh,mat('lacquer',deco[Math.floor(r()*5)]),x+dw/2,i*(h-0.03)/n+0.03,0,16);x+=dw+0.06+r()*0.15}}};
B.tv=(g,it)=>{const{w,h}=it,y=it.y||1.2;box(g,w,h,0.04,FIX.graphite,0,y,0.03);const s=new THREE.Mesh(new THREE.PlaneGeometry(w-0.03,h-0.03),new THREE.MeshStandardMaterial({color:'#000',emissive:'#fff',emissiveMap:screenTex(Math.round(w*10)),emissiveIntensity:0.8,roughness:0.2}));s.position.set(0,y+h/2,0.051);g.add(s)};
B.art=(g,it,M)=>{const{w,h}=it,y=it.y||1.2;const t=artTex(it.s,it.c,it.id.length*13+Math.round(w*7));
  if(it.s==='mural'){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:0.9}));p.position.set(0,y+h/2,0.006);g.add(p);return}
  box(g,w,h,0.035,FIX.black,0,y,0.0175);const p=new THREE.Mesh(new THREE.PlaneGeometry(w-0.05,h-0.05),new THREE.MeshStandardMaterial({map:t,roughness:0.85}));p.position.set(0,y+h/2,0.036);g.add(p)};
B.mirror=(g,it,M)=>{const{w,h}=it,y=it.y||1;if(it.s==='lit'){box(g,w+0.04,h+0.04,0.02,FIX.warm,0,y-0.02,0.01)}else box(g,w,h,0.03,M,0,y,0.015,0.005);const p=new THREE.Mesh(new THREE.PlaneGeometry(w-0.04,h-0.04),FIX.mirror);p.position.set(0,y+h/2,0.032);g.add(p)};
B.panel=(g,it,M)=>{const{w,h}=it,y=it.y||0,s=it.s;
  if(s==='drop'){const sh=new THREE.Shape(),r=w/2;sh.moveTo(-r,h);sh.lineTo(r,h);sh.lineTo(r,r);sh.absarc(0,r,r,0,Math.PI,true);sh.lineTo(-r,h);const geo=new THREE.ExtrudeGeometry(sh,{depth:0.04,bevelEnabled:false,curveSegments:24});const o=new THREE.Mesh(geo,M);o.position.set(0,y,0.0);g.add(o);return}
  if(s==='slats'){box(g,w,h,0.02,M,0,y,0.01);for(let x=-w/2+0.04;x<w/2;x+=0.08)box(g,0.035,h,0.025,M,x,y,0.03);return}
  box(g,w,h,0.03,M,0,y,0.015);if(it.glow){box(g,w-0.06,0.012,0.012,FIX.warm,0,y+h-0.03,0.04);box(g,w-0.06,0.012,0.012,FIX.warm,0,y+0.42,0.04)}};
B.curtain=(g,it,M)=>{const{w,h}=it;const seg=Math.max(8,Math.round(w*30));const geo=new THREE.PlaneGeometry(w,h-0.04,seg,1);const p=geo.attributes.position;for(let i=0;i<p.count;i++){p.setZ(i,0.035*Math.sin(p.getX(i)*Math.PI*2/0.14))}geo.computeVertexNormals();
  const m=M.clone();m.side=THREE.DoubleSide;m.transparent=true;m.opacity=0.9;const o=new THREE.Mesh(geo,m);o.position.set(0,(h-0.04)/2+0.02,0.12);g.add(o);box(g,w+0.1,0.03,0.03,FIX.black,0,h-0.05,0.12)};
B.ac=(g,it,M)=>{const y=it.y||2.35;box(g,it.w,it.h,it.d,M,0,y,it.d/2,0.03);box(g,it.w-0.08,0.01,0.01,FIX.graphite,0,y+0.06,it.d+0.002)};
B.light=(g,it,M)=>{const s=it.s;
  if(s==='table'){const y=it.y||0;cyl(g,0.07,0.09,0.25,mat('lacquer','#d8cfc2'),0,y);cyl(g,0.12,0.16,0.22,FIX.warm,0,y+0.26);return}
  const yb=it.h;if(s==='lantern'){cyl(g,0.004,0.004,H-yb,FIX.black,0,yb);const o=new THREE.Mesh(new THREE.SphereGeometry(0.17,24,16),FIX.warm);o.position.y=yb-0.1;o.scale.y=1.25;g.add(o);return}
  const n=Math.max(1,Math.round(it.w/0.45));for(let i=0;i<n;i++){const x=n===1?0:-it.w/2+it.w*(i+.5)/n;cyl(g,0.004,0.004,H-yb,M,x,yb,0,6);const o=new THREE.Mesh(new THREE.SphereGeometry(0.11,20,14),FIX.warm);o.position.set(x,yb-0.08,0);g.add(o)}};
B.plant=(g,it)=>{const{w,h}=it,r=rng(it.id.length*31+Math.round(it.x*13+it.z*7));
  if(it.s==='pampas'){cyl(g,0.12,0.09,0.4,mat('matte','#d8cfc2'),0,0);for(let i=0;i<9;i++){const a=r()*Math.PI*2,t=0.1+r()*0.35;const st=cyl(g,0.004,0.004,h-0.4,FIX.walnut,0,0.38,0,5);st.rotation.set(Math.cos(a)*t,0,Math.sin(a)*t);const pl=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.3,8),mat('fabric','#e3cfa8'));pl.position.set(Math.sin(a)*t*(h-0.4),h-0.05,-Math.cos(a)*t*(h-0.4)+0);pl.rotation.copy(st.rotation);g.add(pl)}return}
  const ph=Math.min(0.45,h*0.32);cyl(g,w*0.28,w*0.22,ph,FIX.pot,0,0);cyl(g,w*0.26,w*0.26,0.01,FIX.soil,0,ph-0.02);
  const n=it.s==='palm'?10:18;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+r()*0.4,tilt=0.25+r()*0.9,len=(h-ph)*(0.55+r()*0.45);
    const L=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),r()<.5?FIX.leaf:FIX.leaf2);const lw=it.s==='palm'?0.12:0.09;L.scale.set(lw,len/2,0.02);
    const pivot=new THREE.Group();pivot.position.y=ph;pivot.rotation.set(0,a,0);const inner=new THREE.Group();inner.rotation.x=tilt;L.position.y=len/2;inner.add(L);pivot.add(inner);g.add(pivot)}};
B.planter=(g,it,M)=>{const{w,d,h}=it;box(g,w,h,d,M,0,0,0,0.02);box(g,w-0.06,0.02,d-0.06,FIX.soil,0,h-0.03,0);const r=rng(77);
  for(let x=-w/2+0.2;x<w/2-0.1;x+=0.28){const s=0.22+r()*0.25;const o=new THREE.Mesh(new THREE.SphereGeometry(s,12,10),r()<.5?FIX.leaf:FIX.leaf2);o.position.set(x,h+s*0.7+r()*0.6,(r()-.5)*0.2);o.scale.y=1.3;g.add(o);
    if(r()<.6){const f=new THREE.Mesh(new THREE.SphereGeometry(0.05,8,6),mat('matte',['#c77dc9','#e8e1f0','#8f6ad1','#f2c4d6'][Math.floor(r()*4)]));f.position.set(x+0.1,h+s*1.4+0.3*r(),0.15);g.add(f)}}};
B.kitchen=(g,it,M)=>{const{w,d,h}=it,s=it.s;
  if(s==='fridge'){box(g,w,h,d,M,0,0,0,0.01);box(g,0.006,h-0.1,0.006,FIX.graphite,0,0.05,d/2);for(const sx of[-1,1])box(g,0.02,0.9,0.03,FIX.chrome,sx*0.05,0.8,d/2+0.015);return}
  if(s==='washer'){box(g,w,h,d,M,0,0,0,0.02);const o=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.025,10,32),FIX.chrome);o.position.set(0,0.42,d/2+0.01);g.add(o);const gl=new THREE.Mesh(new THREE.CircleGeometry(0.16,32),FIX.darkglass);gl.position.set(0,0.42,d/2+0.012);g.add(gl);return}
  if(s==='oven'||s==='pantry'){box(g,w,h,d,M,0,0,0,0.006);if(s==='oven'){box(g,w-0.08,0.58,0.01,FIX.graphite,0,0.82,d/2);box(g,w-0.08,0.42,0.01,FIX.graphite,0,1.46,d/2);box(g,w-0.2,0.02,0.02,FIX.chrome,0,1.34,d/2+0.02)}else{box(g,0.005,h-0.04,0.005,FIX.graphite,0,0.02,d/2);for(const sx of[-1,1])box(g,0.015,0.6,0.02,FIX.black,sx*0.05,0.9,d/2+0.01)}return}
  if(s==='upper'){const y=it.y||1.5;box(g,w,h,d,M,0,y,d/2,0.006);const nd=Math.max(2,Math.round(w/0.5));for(let i=0;i<nd;i++){const x=-w/2+w*(i+.5)/nd;if(i%2)box(g,w/nd-0.06,h-0.08,0.01,FIX.darkglass,x,y+0.04,d+0.001);else box(g,0.005,h-0.04,0.005,FIX.graphite,x+w/nd/2,y+0.02,d)}box(g,w-0.04,0.012,0.02,FIX.warm,0,y-0.012,d-0.06);return}
  // base run
  box(g,w-0.02,0.08,d-0.06,FIX.graphite,0,0,-0.03);box(g,w,0.78,d,M,0,0.08,0,0.004);box(g,w+0.02,0.04,d+0.03,FIX.quartz,0,0.86,0.01);
  box(g,w-0.02,0.006,0.006,FIX.graphite,0,0.62,d/2);const nd=Math.max(2,Math.round(w/0.6));for(let i=1;i<nd;i++)box(g,0.006,0.78,0.006,FIX.graphite,-w/2+w*i/nd,0.08,d/2);
  if(it.hob){box(g,0.8,0.008,0.5,FIX.graphite,0,0.9,0);for(const[x,z]of[[-.2,-.12],[.2,-.12],[-.2,.12],[.2,.12]]){const o=new THREE.Mesh(new THREE.TorusGeometry(0.08,0.006,6,24),FIX.black);o.rotation.x=Math.PI/2;o.position.set(x,0.91,z);g.add(o)}}
  if(it.sink){box(g,0.75,0.012,0.42,FIX.graphite,0,0.895,0.02);const t=cyl(g,0.015,0.015,0.32,FIX.chrome,0,0.9,-d/2+0.08,10);const sp=cyl(g,0.012,0.012,0.2,FIX.chrome,0,1.2,-d/2+0.18,10);sp.rotation.x=Math.PI/2}};
B.toilet=(g,it,M)=>{const{w,d}=it;box(g,w*0.95,0.06,0.16,FIX.white,0,0,-d/2+0.08);box(g,w,0.3,d-0.06,M,0,0.13,0.03,0.12);box(g,w*0.95,0.03,d-0.1,M,0,0.43,0.04,0.1);box(g,0.24,0.16,0.01,FIX.chrome,0,0.95,-d/2+0.005)};
B.vanity=(g,it,M)=>{const{w,d}=it;box(g,w,0.42,d,M,0,0.42,0,0.008);box(g,w+0.02,0.03,d+0.02,FIX.quartz,0,0.84,0.01);const nb=it.s==='double'?2:1;for(let i=0;i<nb;i++){const x=nb===1?0:(i-.5)*w*0.5;box(g,0.42,0.12,0.34,FIX.white,x,0.87,0.04,0.04);cyl(g,0.012,0.012,0.22,FIX.chrome,x,0.87,-d/2+0.06,10)}box(g,w-0.06,0.01,0.01,FIX.warm,0,0.41,d/2-0.04)};
B.shower=(g,it,M)=>{const{w,h}=it;box(g,w,h,0.01,FIX.glass,0,0.02,0);box(g,w,0.025,0.025,M,0,h,0);box(g,0.025,h,0.025,M,-w/2,0.02,0);box(g,0.025,h,0.025,M,w/2,0.02,0);box(g,w,0.02,0.02,M,0,1.05,0)};

export const TYPES={sofa:'Sofa',armchair:'Armchair',chair:'Chair',table:'Table',rug:'Rug',bed:'Bed',cabinet:'Cabinet',desk:'Desk',wardrobe:'Wardrobe',shelf:'Shelving',tv:'TV',art:'Artwork',mirror:'Mirror',panel:'Wall panel',curtain:'Curtain',ac:'Air conditioner',light:'Light',plant:'Plant',planter:'Planter',kitchen:'Kitchen unit',toilet:'Toilet',vanity:'Vanity',shower:'Shower glass'};
// styles a piece can be swapped between
export const STYLES={sofa:[['modern','Modern'],['classic','Classic with gold trim'],['sectional','L-shaped sectional'],['outdoor','Outdoor']],armchair:[['classic','Classic'],['tub','Round tub'],['shell','Shell with legs'],['lounge','Boxy lounge']],chair:[['dining','Dining chair'],['stool','Bar stool'],['bistro','Bistro chair'],['desk','Desk chair']],table:[['organic','Organic shape'],['oval','Oval'],['nest','Round nesting pair'],['round','Round pedestal'],['rect','Rectangular'],['pouf','Pouf']],rug:[['rect','Rectangular'],['round','Round']],bed:[['double','Double / king'],['single','Single']],cabinet:[['fluted','Fluted front'],['console','Stone console'],['float','Floating'],['dresser','Dresser'],['night','Nightstand']],wardrobe:[['solid','Solid doors'],['glass','Glass doors']],panel:[['flat','Flat'],['drop','Arch drop'],['slats','Wood slats']],light:[['pendant','Pendant'],['lantern','Lantern'],['table','Table lamp']],plant:[['leafy','Leafy'],['palm','Palm'],['pampas','Pampas vase']],art:[['abstract','Abstract'],['lines','Line art']],mirror:[['tall','Framed'],['lit','Backlit']]};
export const WALLMOUNT=new Set(['tv','art','mirror','panel','curtain','ac']);

export function buildItem(it){const g=new THREE.Group();const M=itemMat(it);try{(B[it.t]||B.cabinet)(g,it,M)}catch(e){console.error('build',it,e);box(g,it.w||0.5,it.h||0.5,it.d||0.5,M)}
  g.position.set(it.x,0,it.z);g.rotation.y=(it.rot||0)*Math.PI/180;g.userData.itemId=it.id;g.traverse(o=>{if(o.isMesh)o.userData.itemId=it.id});return g}
