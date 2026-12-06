import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ROOMS,OPENINGS,H} from './plan.js';
import {floorMat,FIX,mat} from './tex.js';

// ---------- occupancy grid (5 cm cells) ----------
export const G=0.05,OX=-0.8,OZ=-0.8,NX=Math.ceil((24.2-OX)/G),NZ=Math.ceil((18.6-OZ)/G);
export const T={VOID:0,ROOM:1,WALL:2,DOOR:3,OPEN:4,SLIDE:5,WIN:6,HIGH:7,RAIL:8};
export const type=new Uint8Array(NX*NZ),room=new Int8Array(NX*NZ).fill(-1),opn=new Int16Array(NX*NZ).fill(-1);
const ci=x=>Math.round((x-OX)/G),cj=z=>Math.round((z-OZ)/G);
ROOMS.forEach((R,ri)=>R.rects.forEach(([x0,z0,x1,z1])=>{for(let j=cj(z0);j<cj(z1);j++)for(let i=ci(x0);i<ci(x1);i++){type[j*NX+i]=T.ROOM;room[j*NX+i]=ri}}));
{const rad=6,tmp=new Uint8Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){let f=0;for(let k=-rad;k<=rad&&!f;k++){const ii=i+k;if(ii>=0&&ii<NX&&type[j*NX+ii]===T.ROOM)f=1}tmp[j*NX+i]=f}
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){if(type[j*NX+i])continue;let f=0;for(let k=-rad;k<=rad&&!f;k++){const jj=j+k;if(jj>=0&&jj<NZ&&tmp[jj*NX+i])f=1}if(f)type[j*NX+i]=T.WALL}}
const KT={door:T.DOOR,open:T.OPEN,slide:T.SLIDE,win:T.WIN,high:T.HIGH,rail:T.RAIL};
OPENINGS.forEach((o,oi)=>{const[x0,z0,x1,z1]=o.r;let b=[1e9,1e9,-1e9,-1e9];for(let j=cj(z0);j<cj(z1);j++)for(let i=ci(x0);i<ci(x1);i++){const k=j*NX+i;if(i<0||j<0||i>=NX||j>=NZ)continue;if(type[k]===T.WALL){type[k]=KT[o.k];opn[k]=oi;b=[Math.min(b[0],i),Math.min(b[1],j),Math.max(b[2],i+1),Math.max(b[3],j+1)]}}
  o.box=[OX+b[0]*G,OZ+b[1]*G,OX+b[2]*G,OZ+b[3]*G]});

export function cellAt(x,z){const i=Math.floor((x-OX)/G),j=Math.floor((z-OZ)/G);if(i<0||j<0||i>=NX||j>=NZ)return-1;return j*NX+i}
export function walkable(x,z){const k=cellAt(x,z);if(k<0)return false;const t=type[k];return t===T.ROOM||t===T.DOOR||t===T.OPEN||t===T.SLIDE}
export function roomAt(x,z){const k=cellAt(x,z);if(k<0)return null;if(room[k]>=0)return ROOMS[room[k]];
  for(let r=1;r<12;r++)for(const[a,b]of[[r,0],[-r,0],[0,r],[0,-r]]){const kk=cellAt(x+a*G,z+b*G);if(kk>=0&&room[kk]>=0)return ROOMS[room[kk]]}return null}

// greedy rectangle merge over cells matching pred → [i0,j0,i1,j1]
function rects(pred){const used=new Uint8Array(NX*NZ),out=[];for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i;if(used[k]||!pred(k))continue;let i1=i;while(i1<NX&&!used[j*NX+i1]&&pred(j*NX+i1))i1++;let j1=j+1;
  outer:while(j1<NZ){for(let x=i;x<i1;x++){const kk=j1*NX+x;if(used[kk]||!pred(kk))break outer}j1++}for(let y=j;y<j1;y++)for(let x=i;x<i1;x++)used[y*NX+x]=1;out.push([i,j,i1,j1])}return out}
function boxGeo(x0,z0,x1,z1,y0,y1){const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return g}
const W=r=>[OX+r[0]*G,OZ+r[1]*G,OX+r[2]*G,OZ+r[3]*G];

// vertical bands of solid wall for each cell kind (bottom, top)
function bands(t,cut){const top=cut?Math.min(H,1.25):H;const b={[T.WALL]:[[0,top]],[T.DOOR]:[[2.12,H]],[T.OPEN]:[[2.35,H]],[T.SLIDE]:[[2.45,H]],[T.WIN]:[[0,0.9],[2.3,H]],[T.HIGH]:[[0,1.55],[2.2,H]],[T.RAIL]:[[0,0.25]]}[t]||[];
  return b.map(([a,c])=>[a,Math.min(c,top)]).filter(([a,c])=>c-a>0.01&&!(cut&&a>=top))}

const bodyMat=new THREE.MeshStandardMaterial({color:'#e7e1d8',roughness:0.9});
const skirtMat=new THREE.MeshStandardMaterial({color:'#d9d1c4',roughness:0.6});
export const wallMats={};ROOMS.forEach(R=>wallMats[R.id]=new THREE.MeshStandardMaterial({color:R.wall,roughness:0.92}));

// Which way a door can slide: +1 or -1 along the wall when there is a full leaf of solid wall on that side, else 0.
export function slideSide(o,flip){if(!o.box)return 0;const[x0,z0,x1,z1]=o.box;const alongX=(x1-x0)>(z1-z0);const A0=alongX?x0:z0,A1=alongX?x1:z1,C=alongX?(z0+z1)/2:(x0+x1)/2,len=A1-A0;
  const ok=(start,dir)=>{for(let s=0.03;s<=len+0.05;s+=0.05){const a=start+dir*s;const k=alongX?cellAt(a,C):cellAt(C,a);if(k<0||type[k]!==T.WALL)return false}return true};
  const p=ok(A1,1),m=ok(A0,-1);return flip?(m?-1:p?1:0):(p?1:m?-1:0)}
// The rooms on the two sides of an opening.
export function doorRooms(o){if(!o.box)return[];const[x0,z0,x1,z1]=o.box;const alongX=(x1-x0)>(z1-z0);const cx=(x0+x1)/2,cz=(z0+z1)/2;
  const a=alongX?roomAt(cx,z0-0.3):roomAt(x0-0.3,cz),b=alongX?roomAt(cx,z1+0.3):roomAt(x1+0.3,cz);return[a,b].filter((r,i,l)=>r&&l.indexOf(r)===i)}
export function buildShell(scene,cut,doors={}){
  const grp=new THREE.Group();grp.name='shell';
  // wall bodies
  const geos=[];for(const t of[T.WALL,T.DOOR,T.OPEN,T.SLIDE,T.WIN,T.HIGH,T.RAIL])for(const r of rects(k=>type[k]===t)){const[x0,z0,x1,z1]=W(r);for(const[a,b]of bands(t,cut))geos.push(boxGeo(x0,z0,x1,z1,a,b))}
  if(geos.length){const m=new THREE.Mesh(mergeGeometries(geos),bodyMat);m.userData.kind='wallbody';grp.add(m)}
  // room-coloured skins on each wall face + skirting
  const per={};const push=(ri,q)=>(per[ri]||(per[ri]=[])).push(q);const skirt=[];
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  for(const[di,dj]of dirs){
    // walk lines perpendicular to direction, collect runs
    const alongI=dj!==0;const L1=alongI?NZ:NX,L2=alongI?NX:NZ;
    for(let a=0;a<L1;a++){let run=null;const flush=()=>{if(run){emit(run);run=null}};
      for(let b=0;b<=L2;b++){let key=null,ri=-1,t=0;if(b<L2){const i=alongI?b:a,j=alongI?a:b;const k=j*NX+i;const ni=i+di,nj=j+dj;if(type[k]===T.ROOM&&ni>=0&&nj>=0&&ni<NX&&nj<NZ){const nk=nj*NX+ni;t=type[nk];if(t>=T.WALL){ri=room[k];key=ri+':'+t}}}
        if(run&&run.key===key){run.b1=b+1;continue}flush();if(key)run={key,ri,t,a,b0:b,b1:b+1}}flush()}
    function emit(r){const R=ROOMS[r.ri];let x0,x1,z0,z1;const eps=0.004;
      if(alongI){x0=OX+r.b0*G;x1=OX+r.b1*G;const zf=OZ+(r.a+(dj>0?1:0))*G-dj*eps;z0=z1=zf}else{z0=OZ+r.b0*G;z1=OZ+r.b1*G;const xf=OX+(r.a+(di>0?1:0))*G-di*eps;x0=x1=xf}
      for(const[y0,y1]of bands(r.t,cut))push(r.ri,{x0,z0,x1,z1,y0,y1,nx:-di,nz:-dj});
      if(r.t===T.WALL){const e2=eps*3;push2(skirt,alongI?{x0,x1,z0:z0-dj*e2,z1:z1-dj*e2,y0:0,y1:0.08,nx:-di,nz:-dj}:{x0:x0-di*e2,x1:x1-di*e2,z0,z1,y0:0,y1:0.08,nx:-di,nz:-dj})}}
  }
  function push2(arr,q){arr.push(q)}
  for(const ri in per){const m=new THREE.Mesh(quads(per[ri]),wallMats[ROOMS[ri].id]);m.userData.room=ROOMS[ri].id;m.userData.kind='wall';grp.add(m)}
  if(skirt.length)grp.add(new THREE.Mesh(quads(skirt),skirtMat));
  // floors and ceilings per room
  ROOMS.forEach((R,ri)=>{const rs=rects(k=>room[k]===ri&&type[k]===T.ROOM).map(W);const f=new THREE.Mesh(plane(rs,0,1),floorMat(R.floor));f.userData.room=R.id;f.userData.kind='floor';f.name='floor-'+R.id;grp.add(f);
    const c=new THREE.Mesh(plane(rs,H,-1),new THREE.MeshStandardMaterial({color:'#f5f2ed',roughness:0.95}));c.userData.kind='ceiling';c.visible=!cut;grp.add(c)});
  const th=rects(k=>type[k]===T.DOOR||type[k]===T.OPEN||type[k]===T.SLIDE).map(W);grp.add(new THREE.Mesh(plane(th,0.001,1),floorMat('beigeMarble')));
  // doors, glass and railings
  OPENINGS.forEach((o,oi)=>{if(!o.box)return;const[x0,z0,x1,z1]=o.box;const alongX=(x1-x0)>(z1-z0);const len=alongX?x1-x0:z1-z0,th=alongX?z1-z0:x1-x0;const cx=(x0+x1)/2,cz=(z0+z1)/2;
    const flip=/-flip$/.test(doors[oi]||'');const style=o.k==='door'?(doors[oi]||'swing').replace('-flip',''):'';const sd=style!=='swing'&&style?slideSide(o,flip):0;
    if(o.k==='door'&&style!=='swing'&&sd){
      // sliding door: 'barn' runs on a rail on the wall face; 'pocket' slides into the wall. Both shown open.
      const A0=alongX?x0:z0,A1=alongX?x1:z1,C0=alongX?z0:x0,C1=alongX?z1:x1,C=(C0+C1)/2;const sw=o.swing||1;
      const P=(a,c,y)=>alongX?[a,y,c]:[c,y,a];const B=(la,h,tc)=>alongX?new THREE.BoxGeometry(la,h,tc):new THREE.BoxGeometry(tc,h,la);
      const dm=mat('walnut',o.front?'#3e2e24':'#5a4335');const add=(m)=>{m.userData.door=oi;grp.add(m);return m};
      if(style==='barn'){const face=sw>0?C1+0.035:C0-0.035,lw=len+0.1;const ac=sd>0?A1+lw/2-0.08:A0-lw/2+0.08;
        add(new THREE.Mesh(B(lw,2.14,0.04),dm)).position.set(...P(ac,face,1.09));
        const rl=len*2+0.25,rc=sd>0?A0-0.05+rl/2:A1+0.05-rl/2;const rail=add(new THREE.Mesh(B(rl,0.035,0.03),FIX.black));rail.position.set(...P(rc,face+(sw>0?0.015:-0.015),2.2));
        const pull=add(new THREE.Mesh(B(0.025,0.4,0.03),FIX.black));pull.position.set(...P(ac-sd*(lw/2-0.07),face+(sw>0?0.035:-0.035),1.0))}
      else{const lw=len,ac=sd>0?A1+lw/2-0.04:A0-lw/2+0.04;add(new THREE.Mesh(B(lw,2.08,0.04),dm)).position.set(...P(ac,C,1.04));
        const fl=add(new THREE.Mesh(B(0.012,0.18,0.05),FIX.black));fl.position.set(...P(ac-sd*(lw/2-0.01),C,1.0))}
      const fm=mat('walnut','#4a3a2e');const fr=alongX?[[x0,cz,0.04,th+0.04],[x1,cz,0.04,th+0.04]]:[[cx,z0,th+0.04,0.04],[cx,z1,th+0.04,0.04]];fr.forEach(([x,z,w,dd])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,2.12,dd),fm);m.position.set(x,1.06,z);m.userData.door=oi;grp.add(m)})}
    else if(o.k==='door'){const leaf=new THREE.Group();const lw=len-0.04;const geo=new THREE.BoxGeometry(lw,2.08,0.045);geo.translate(lw/2,1.04,0);const d=new THREE.Mesh(geo,mat('walnut',o.front?'#3e2e24':'#5a4335'));leaf.add(d);
      const hnd=new THREE.Mesh(new THREE.BoxGeometry(0.14,0.025,0.03),FIX.black);hnd.position.set(lw-0.08,1.0,0.04);leaf.add(hnd);const h2=hnd.clone();h2.position.z=-0.04;leaf.add(h2);
      const sw=o.swing||1;
      // swing open by 90° into the chosen side
      if(alongX){leaf.rotation.y=0;leaf.position.set(x0+0.02,0,sw>0?z1+0.02:z0-0.02);leaf.rotation.y=sw>0?-Math.PI/2:Math.PI/2}else{leaf.position.set(sw>0?x1+0.02:x0-0.02,0,z0+0.02);leaf.rotation.y=sw>0?0:Math.PI;if(sw<0){leaf.position.z=z1-0.02}}
      leaf.traverse(m=>m.userData.door=oi);grp.add(leaf);
      // frame
      const fm=mat('walnut','#4a3a2e');const fr=alongX?[[x0,cz,0.04,th+0.04],[x1,cz,0.04,th+0.04]]:[[cx,z0,th+0.04,0.04],[cx,z1,th+0.04,0.04]];fr.forEach(([x,z,w,dd])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,2.12,dd),fm);m.position.set(x,1.06,z);m.userData.door=oi;grp.add(m)})}
    if(o.k==='win'||o.k==='high'||o.k==='slide'){const[y0,y1]=o.k==='win'?[0.9,2.3]:o.k==='high'?[1.55,2.2]:[0.0,2.45];const g=new THREE.Mesh(new THREE.BoxGeometry(alongX?len:0.02,y1-y0,alongX?0.02:len),FIX.glass);g.position.set(cx,(y0+y1)/2,cz);g.userData.kind='glass';if(!cut||o.k!=='high')grp.add(g);
      const fm=FIX.black;const n=o.k==='slide'?4:Math.max(1,Math.round(len/1.0));for(let i=0;i<=n;i++){const t=-len/2+len*i/n;const m=new THREE.Mesh(new THREE.BoxGeometry(alongX?0.04:0.05,y1-y0,alongX?0.05:0.04),fm);m.position.set(alongX?cx+t:cx,(y0+y1)/2,alongX?cz:cz+t);if(!cut||y1<1.3)grp.add(m)}
      if(o.k==='slide'){grp.children[grp.children.length-1].visible=true}}
    if(o.k==='rail'){const top=new THREE.Mesh(new THREE.BoxGeometry(alongX?len:0.05,0.04,alongX?0.05:len),FIX.black);top.position.set(cx,1.05,cz);grp.add(top);
      const bars=[];for(let t=-len/2;t<=len/2;t+=0.12){const b=new THREE.BoxGeometry(0.018,0.8,0.018);b.translate(alongX?cx+t:cx,0.65,alongX?cz:cz+t);bars.push(b)}grp.add(new THREE.Mesh(mergeGeometries(bars),FIX.black))}
  });
  scene.add(grp);return grp}

function plane(rs,y,up){const pos=[],nor=[],uv=[],idx=[];rs.forEach(([x0,z0,x1,z1])=>{const b=pos.length/3;pos.push(x0,y,z0,x1,y,z0,x1,y,z1,x0,y,z1);for(let i=0;i<4;i++)nor.push(0,up,0);uv.push(x0,-z0,x1,-z0,x1,-z1,x0,-z1);up>0?idx.push(b,b+2,b+1,b,b+3,b+2):idx.push(b,b+1,b+2,b,b+2,b+3)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}
function quads(qs){const pos=[],nor=[],uv=[],idx=[];qs.forEach(q=>{const b=pos.length/3;pos.push(q.x0,q.y0,q.z0,q.x1,q.y0,q.z1,q.x1,q.y1,q.z1,q.x0,q.y1,q.z0);for(let i=0;i<4;i++)nor.push(q.nx,0,q.nz);const L=Math.hypot(q.x1-q.x0,q.z1-q.z0);uv.push(0,q.y0,L,q.y0,L,q.y1,0,q.y1);
  // wind so the face looks along its normal
  const ex=q.x1-q.x0,ez=q.z1-q.z0;const s=(-ez*q.nx+ex*q.nz);
  s>0?idx.push(b,b+1,b+2,b,b+2,b+3):idx.push(b,b+2,b+1,b,b+3,b+2)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}
