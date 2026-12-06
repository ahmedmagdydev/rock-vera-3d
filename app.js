import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ROOMS,OPENINGS,ITEMS,H,fitItem,toRealX,toRealZ,toDesignX,toDesignZ,LAYOUT_VERSION,ALTS} from './plan.js';
import {FLOORS,MATS,floorMat} from './tex.js';
import {buildItem,TYPES,STYLES,WALLMOUNT} from './furn.js';
import {buildShell,walkable,roomAt,wallMats,cellAt,type as cellType,T,slideSide,doorRooms} from './world.js';
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const R2D=180/Math.PI,D2R=Math.PI/180;
const roomById=id=>ROOMS.find(r=>r.id===id);
const ldmsg=$('#ldmsg');ldmsg.textContent='Laying out walls and furniture';

// ---------- design state ----------
const ORIG={v:LAYOUT_VERSION,items:clone(ITEMS),rooms:Object.fromEntries(ROOMS.map(r=>[r.id,{floor:r.floor,wall:r.wall,note:''}])),note:''};
let S=clone(ORIG);let snaps=[];const hist=[];let readOnly=false;
const LS='rockvera-design-v2';
// Designs saved before the model was fitted to the architect's real plan are moved onto the real walls.
function migrate(st){if(!st||!st.items)return st;if((st.v||1)<2){st.items=st.items.map(fitItem);st.v=2}return st}
try{const l=migrate(JSON.parse(localStorage.getItem(LS)||'null')||JSON.parse(localStorage.getItem('rockvera-design-v1')||'null'));if(l&&l.items)S=l}catch(e){}

// ---------- renderer & scene ----------
const stage=$('#stage');
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.5:2));
renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1.0;
stage.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#dfe6ea');
const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;scene.environmentIntensity=0.75;
scene.add(new THREE.HemisphereLight('#fff7ec','#8d7b68',1.1));
// Sunlight from the terrace side casts real shadows: light comes in through the windows and doors only.
const sun=new THREE.DirectionalLight('#fff0d8',2.2);sun.position.set(8.8-10,12,6.7-3);sun.target.position.set(8.8,0,6.7);scene.add(sun,sun.target);
const lowEnd=matchMedia('(pointer:coarse)').matches;
ROOMS.forEach(R=>{const[x0,z0,x1,z1]=R.rects[0];const area=(x1-x0)*(z1-z0);const L=new THREE.PointLight('#ffe2bd',lowEnd?0:Math.min(11,3.5+area*0.15),Math.max(6,Math.sqrt(area)*2.2),1.4);L.position.set((x0+x1)/2,H-0.35,(z0+z1)/2);if(!lowEnd)scene.add(L)});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:'#cfc8bd',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-0.02;scene.add(ground);
const camera=new THREE.PerspectiveCamera(70,1,0.05,300);camera.rotation.order='YXZ';
const controls=new OrbitControls(camera,renderer.domElement);controls.enabled=false;controls.maxPolarAngle=1.38;controls.minDistance=3;controls.maxDistance=45;controls.screenSpacePanning=false;
let dirty=true;controls.addEventListener('change',()=>dirty=true);
if(!lowEnd){renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:40});sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.03}
let shadowDirty=true;const shadowsDirty=()=>{shadowDirty=true;dirty=true};
function updateShadows(){if(!shadowDirty||!renderer.shadowMap.enabled)return;shadowDirty=false;
  scene.traverse(o=>{if(o.isMesh){const m=Array.isArray(o.material)?o.material[0]:o.material;o.castShadow=!(m&&(m.transparent||m.transmission>0));o.receiveShadow=true}});renderer.shadowMap.needsUpdate=true}
// Soft shading in corners and under furniture (ambient occlusion). Off on phones and tablets.
const fxOn=!lowEnd;let composer=null,gtao=null;
if(fxOn){composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(2,2,{samples:4,type:THREE.HalfFloatType}));composer.addPass(new RenderPass(scene,camera));
  gtao=new GTAOPass(scene,camera,2,2);gtao.output=GTAOPass.OUTPUT.Default;gtao.blendIntensity=0.8;gtao.updateGtaoMaterial({radius:0.38,distanceExponent:1.5,thickness:1.5,scale:1.15,samples:12,distanceFallOff:1});gtao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:16});
  composer.addPass(gtao);composer.addPass(new OutputPass())}
function draw(){updateShadows();if(composer)composer.render();else renderer.render(scene,camera)}

let shell=null,cut=false;const clipTop=new THREE.Plane(new THREE.Vector3(0,-1,0),1.3);
function rebuildShell(){if(shell){scene.remove(shell);shell.traverse(o=>{if(o.geometry)o.geometry.dispose()})}builtDoors=JSON.stringify(S.doors||{});shell=buildShell(scene,cut,S.doors||{});applyRoomFinishes();shadowsDirty()}
function applyRoomFinishes(){if(!shell)return;shell.traverse(o=>{if(o.userData.kind==='floor'){const f=S.rooms[o.userData.room]?.floor;if(f)o.material=floorMat(f)}});ROOMS.forEach(R=>wallMats[R.id].color.set(S.rooms[R.id]?.wall||R.wall));dirty=true}

const itemsRoot=new THREE.Group();scene.add(itemsRoot);const groups=new Map();
function rebuildItem(it){const old=groups.get(it.id);if(old){itemsRoot.remove(old)}const g=buildItem(it);itemsRoot.add(g);groups.set(it.id,g);shadowsDirty();return g}
let builtDoors='{}';
function rebuildAll(){if(shell&&JSON.stringify(S.doors||{})!==builtDoors)rebuildShell();itemsRoot.clear();groups.clear();S.items.forEach(rebuildItem);applyRoomFinishes();updateSel()}

// ---------- modes & camera ----------
let mode='walk';const me={x:12.8,z:8.4,yaw:0,pitch:-4};
const EYE=1.6;
function applyWalkCam(){camera.position.set(me.x,EYE,me.z);camera.rotation.set(me.pitch*D2R,-me.yaw*D2R,0);dirty=true}
function setMode(m,quiet){mode=m;document.body.classList.toggle('bird',m==='bird');$('#mWalk').classList.toggle('on',m==='walk');$('#mBird').classList.toggle('on',m==='bird');
  const wantCut=m==='bird';if(wantCut!==cut){cut=wantCut;rebuildShell()}
  renderer.clippingPlanes=m==='bird'?[clipTop]:[];controls.enabled=m==='bird';$('#cross').style.display=m==='walk'?'block':'none';
  if(m==='bird'){if(!quiet){if(camera.aspect<0.9){const k=1/camera.aspect;controls.target.set(8.8,0,6.7);camera.position.set(8.8,13*k,6.7+8*k)}else{controls.target.set(me.x,0,me.z);camera.position.set(me.x+0.01,17,me.z+12)}}camera.up.set(0,1,0);controls.update()}else applyWalkCam();
  $('#hintTxt').textContent=m==='walk'?'Drag to look around · W and S to walk · A and D to turn · Q and E to step sideways · H hides the panels':'Drag to spin · right-drag or two fingers to slide · scroll to zoom · drag a selected piece to move it';
  $('#labels').style.display=m==='bird'?'block':'none';dirty=true}
$('#mWalk').onclick=()=>setMode('walk');$('#mBird').onclick=()=>setMode('bird');
function goRoom(R){if(mode==='walk'){me.x=R.view[0];me.z=R.view[1];me.yaw=R.view[2];me.pitch=-4;applyWalkCam()}else{const[x0,z0,x1,z1]=R.rects[0];const cx=(x0+x1)/2,cz=(z0+z1)/2;const d=Math.max(x1-x0,z1-z0)*1.3+4;controls.target.set(cx,0,cz);camera.position.set(cx,d*0.9,cz+d*0.7);controls.update()}curRoom=R;renderPane();dirty=true}
let curRoom=roomById('foyer');
$('#rooms').innerHTML=ROOMS.map(R=>`<button data-r="${R.id}">${esc(R.name)}</button>`).join('');
$('#rooms').onclick=e=>{const b=e.target.closest('button');if(b){sel=null;selRoom=null;selDoor=null;goRoom(roomById(b.dataset.r))}};

// room labels for bird's-eye
const labels=ROOMS.map(R=>{const d=document.createElement('div');d.textContent=R.name;$('#labels').appendChild(d);const[x0,z0,x1,z1]=R.rects[0];return{d,v:new THREE.Vector3((x0+x1)/2,1.3,(z0+z1)/2)}});
function placeLabels(){if(mode!=='bird')return;const w=innerWidth,h=innerHeight;labels.forEach(L=>{const p=L.v.clone().project(camera);const on=p.z<1&&Math.abs(p.x)<1.1&&Math.abs(p.y)<1.1;L.d.style.display=on?'block':'none';if(on){L.d.style.left=((p.x+1)/2*w)+'px';L.d.style.top=((1-p.y)/2*h)+'px'}})}

// ---------- walking ----------
const keys=new Set();
addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select'))return;const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();undo();return}
  if(k==='h'&&!e.ctrlKey&&!e.metaKey){foldAll();return}
  if(k==='escape'){if(moving)cancelMove();else{sel=null;selRoom=null;selDoor=null;updateSel();renderPane()}return}
  if(sel&&(k==='delete'||k==='backspace')){e.preventDefault();removeSel();return}
  if(sel&&k==='r'){turn(15);return}
  if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','q','e'].includes(k)){keys.add(k);if(k.startsWith('arrow'))e.preventDefault()}});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
const joy={x:0,y:0};
function tryMove(dx,dz){const r=0.22;const ok=(x,z)=>walkable(x,z)&&walkable(x+r,z)&&walkable(x-r,z)&&walkable(x,z+r)&&walkable(x,z-r);
  if(ok(me.x+dx,me.z+dz)){me.x+=dx;me.z+=dz}else if(ok(me.x+dx,me.z))me.x+=dx;else if(ok(me.x,me.z+dz))me.z+=dz}
let last=performance.now();
function step(dt){if(mode!=='walk')return;let f=0,s=0,t=0;
  if(keys.has('w')||keys.has('arrowup'))f+=1;if(keys.has('s')||keys.has('arrowdown'))f-=1;if(keys.has('e'))s+=1;if(keys.has('q'))s-=1;if(keys.has('arrowleft')||keys.has('a'))t-=1;if(keys.has('arrowright')||keys.has('d'))t+=1;
  f+=-joy.y;t+=joy.x;if(!f&&!s&&!t)return;const sp=(keys.has('shift')?3.4:1.7)*dt;me.yaw+=t*80*dt;const a=me.yaw*D2R;
  tryMove((Math.sin(a)*f+Math.cos(a)*s)*sp,(-Math.cos(a)*f+Math.sin(a)*s)*sp);const R=roomAt(me.x,me.z);if(R&&R!==curRoom){curRoom=R;if(!sel&&!selRoom)renderPane()}applyWalkCam()}

// ---------- pointer: look, select, drag ----------
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),floorPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
let selDoor=null;let down=null,sel=null,selRoom=null,moving=null,moveStart=null;
function setNdc(e){const r=renderer.domElement.getBoundingClientRect();ndc.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(ndc,camera)}
function pick(e){setNdc(e);const hits=ray.intersectObjects([itemsRoot,shell],true).filter(h=>h.object.visible&&h.object.userData.kind!=='ceiling'&&h.object.userData.kind!=='glass'&&(h.object.material?.opacity??1)>0.25);
  for(const h of hits){if(h.object.userData.itemId)return{item:h.object.userData.itemId};if(h.object.userData.door!==undefined)return{door:h.object.userData.door};if(h.object.userData.room)return{room:h.object.userData.room};if(h.object.userData.kind==='wallbody'){const R=roomAt(h.point.x,h.point.z);return R?{room:R.id}:null}}return null}
function floorPoint(e){setNdc(e);const p=new THREE.Vector3();return ray.ray.intersectPlane(floorPlane,p)?p:null}
const cvs=renderer.domElement;
cvs.addEventListener('pointerdown',e=>{cvs.setPointerCapture(e.pointerId);down={x:e.clientX,y:e.clientY,yaw:me.yaw,pitch:me.pitch,moved:false,btn:e.button};
  if(mode==='bird'&&sel&&!moving&&e.button===0){const p=pick(e);if(p&&p.item===sel){startMove(true);controls.enabled=false}}});
cvs.addEventListener('pointermove',e=>{if(moving){const p=floorPoint(e);if(p)moveTo(p.x,p.z);return}if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.hypot(dx,dy)>5)down.moved=true;
  if(mode==='walk'&&down.moved){me.yaw=down.yaw-dx*0.22;me.pitch=Math.max(-70,Math.min(60,down.pitch-dy*0.18));applyWalkCam()}});
cvs.addEventListener('pointerup',e=>{const d=down;down=null;if(moving){if(moving.drag||!d||!d.moved)endMove();if(mode==='bird')controls.enabled=true;return}if(!d||d.moved||d.btn!==0)return;
  const p=pick(e);selDoor=null;if(p?.item){sel=p.item;selRoom=null;tab('edit')}else if(p?.door!==undefined){sel=null;selRoom=null;selDoor=p.door;tab('edit')}else if(p?.room){sel=null;selRoom=p.room;tab('edit')}else{sel=null;selRoom=null}updateSel();renderPane()});
cvs.addEventListener('contextmenu',e=>e.preventDefault());

// joystick for touch screens
if(matchMedia('(pointer:coarse)').matches){const J=$('#joy'),k=J.querySelector('i');J.style.display='block';J.classList.add('panelbox');let jid=null;
  const upd=e=>{const r=J.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}joy.x=x;joy.y=y;k.style.transform=`translate(${x*36}px,${y*36}px)`};
  J.addEventListener('pointerdown',e=>{jid=e.pointerId;J.setPointerCapture(jid);upd(e)});J.addEventListener('pointermove',e=>{if(e.pointerId===jid)upd(e)});
  const end=()=>{jid=null;joy.x=joy.y=0;k.style.transform=''};J.addEventListener('pointerup',end);J.addEventListener('pointercancel',end)}

// selection outline
const selBox=new THREE.Box3Helper(new THREE.Box3(),new THREE.Color('#d9a441'));selBox.visible=false;scene.add(selBox);
function updateSel(){const g=sel&&groups.get(sel);if(g){selBox.box.setFromObject(g);selBox.box.expandByScalar(0.02);selBox.visible=true}else selBox.visible=false;dirty=true}

// ---------- editing ----------
const itemById=id=>S.items.find(i=>i.id===id);
// The starting point for the change list: the designer's concept, with any alternative room layout the person picked swapped in.
function baseItems(){let items=ORIG.items;for(const[room,id]of Object.entries(S.alts||{})){const L=ALTS[room]?.find(a=>a.id===id);if(L)items=items.filter(i=>i.r!==room).concat(L.items)}return items}
const origById=id=>baseItems().find(i=>i.id===id);
function applyAlt(room,id){commit();S.items=S.items.filter(i=>i.r!==room);const L=ALTS[room]?.find(a=>a.id===id);S.alts={...(S.alts||{})};
  if(L){S.alts[room]=id;S.items.push(...clone(L.items))}else{delete S.alts[room];S.items.push(...clone(ORIG.items.filter(i=>i.r===room)))}
  sel=null;rebuildAll();changed();renderPane();toast(L?`Layout ${L.id}: ${L.name}`:"Back to the designer's layout")}
function commit(){hist.push(JSON.stringify(S));if(hist.length>60)hist.shift()}
function changed(){save();renderPane(true)}
// ---------- doors ----------
const DOOR_STYLES=[['swing',"Hinged (designer's)"],['barn','Sliding, on the wall'],['pocket','Sliding, into the wall']];
const DOOR_WORDS={barn:'a sliding door that runs on a rail on the wall face (barn style)',pocket:'a pocket sliding door that slides inside the wall'};
const doorIds=()=>OPENINGS.map((o,i)=>o.k==='door'?i:-1).filter(i=>i>=0);
function doorName(oi){const o=OPENINGS[oi];if(o.front)return'Front door';const rs=doorRooms(o);return rs.length>1?`Door between ${rs[0].name} and ${rs[1].name}`:`Door of the ${(rs[0]?.name||'room').toLowerCase()}`}
function doorStyle(oi){return(S.doors?.[oi]||'swing').replace('-flip','')}
const doorFlipped=oi=>/-flip$/.test(S.doors?.[oi]||'');
const canFlip=oi=>{const o=OPENINGS[oi];return slideSide(o,false)!==slideSide(o,true)};
function flipDoor(oi){if(doorStyle(oi)==='swing')return;commit();S.doors={...S.doors};S.doors[oi]=doorStyle(oi)+(doorFlipped(oi)?'':'-flip');rebuildShell();changed();renderPane();toast('Door now slides the other way')}
function setDoor(oi,style,all){const can=i=>style==='swing'||slideSide(OPENINGS[i])!==0;const list=(all?doorIds().filter(i=>style==='swing'||!OPENINGS[i].front):[oi]).filter(can);if(!list.length){toast('There is not enough wall beside this door for it to slide');return}
  commit();S.doors={...(S.doors||{})};list.forEach(i=>{if(style==='swing')delete S.doors[i];else S.doors[i]=style+(doorFlipped(i)?'-flip':'')});rebuildShell();changed();renderPane();
  toast(all?`${list.length} doors changed`:`${doorName(oi)}: ${DOOR_STYLES.find(d=>d[0]===style)[1].toLowerCase()}`)}
function doorRow(oi){const cur=doorStyle(oi),ok=slideSide(OPENINGS[oi])!==0;return`<div class="grid3">${DOOR_STYLES.map(([k,n])=>`<button class="chipb${cur===k?' on':''}" data-door="${oi}|${k}"${k!=='swing'&&!ok?' disabled title="Not enough wall beside this door"':''}>${esc(n)}</button>`).join('')}</div>`}
function undo(){const s=hist.pop();if(!s){toast('Nothing to undo');return}S=JSON.parse(s);rebuildAll();save();renderPane();toast('Undone')}
function setProp(id,patch){const it=itemById(id);if(!it)return;commit();Object.assign(it,patch);rebuildItem(it);updateSel();changed()}
function turn(deg){const it=itemById(sel);if(it)setProp(sel,{rot:(((it.rot||0)+deg+540)%360)-180})}
function removeSel(){if(!sel)return;commit();const it=itemById(sel);S.items=S.items.filter(i=>i.id!==sel);const g=groups.get(sel);if(g)itemsRoot.remove(g);groups.delete(sel);sel=null;updateSel();changed();toast(`Removed ${it?.n||'piece'} · Ctrl+Z or Undo to bring it back`)}
function dup(){const it=itemById(sel);if(!it)return;commit();const n={...clone(it),id:'u'+Date.now().toString(36),x:it.x+0.4,z:it.z+0.4};S.items.push(n);rebuildItem(n);sel=n.id;updateSel();changed()}
// nearest wall: look outward in four directions from a point
function snapWall(x,z){let best=null;for(const[dx,dz,rot]of[[1,0,-90],[-1,0,90],[0,1,180],[0,-1,0]]){for(let s=0;s<4;s+=0.05){const k=cellAt(x+dx*s,z+dz*s);if(k<0)break;const t=cellType[k];if(t!==T.ROOM&&t!==T.DOOR&&t!==T.OPEN){if(!best||s<best.s)best={s,x:dx?x+dx*(s-0.025):x,z:dz?z+dz*(s-0.025):z,rot};break}}}return best}
function startMove(drag){const it=itemById(sel);if(!it)return;commit();moving={id:sel,drag,from:{x:it.x,z:it.z,rot:it.rot}};toast(drag?'Drag to move · let go to drop':'Move the pointer to place it · click to drop · Esc to cancel')}
function moveTo(x,z){const it=itemById(moving.id);if(!it)return;x=Math.round(x*20)/20;z=Math.round(z*20)/20;
  if(WALLMOUNT.has(it.t)){const w=snapWall(x,z);if(w){x=w.x;z=w.z;it.rot=w.rot}}it.x=x;it.z=z;const g=groups.get(it.id);g.position.set(x,0,z);g.rotation.y=it.rot*D2R;shadowsDirty();updateSel()}
function endMove(){const it=itemById(moving.id);moving=null;if(it){const R=roomAt(it.x,it.z);if(R)it.r=R.id}changed()}
function cancelMove(){const it=itemById(moving.id);if(it){Object.assign(it,moving.from);rebuildItem(it)}hist.pop();moving=null;updateSel();dirty=true}
function setRoom(id,patch){commit();Object.assign(S.rooms[id],patch);applyRoomFinishes();changed()}

// ---------- palettes ----------
const PAL=[['Ivory','#f1ece2'],['Cream','#e9e0d0'],['Sand','#d9c9b0'],['Camel','#b89670'],['Greige','#a59d92'],['Taupe','#8a7a68'],['Mocha','#6b5242'],['Walnut','#5c4436'],['Espresso','#3a2c24'],['Charcoal','#3a3a3a'],['Black','#1e1e1e'],['White','#f7f5f1'],['Burgundy','#6e2a26'],['Terracotta','#b5652d'],['Rust','#a24a2a'],['Mustard','#b8892f'],['Olive','#6f6b45'],['Sage','#9aa58f'],['Forest','#3e5a46'],['Dusty blue','#7d8fa0'],['Navy','#2b3a55'],['Blush','#d8b4a8'],['Gold','#c9a45c'],['Silver','#b8b8b8']];
const WPAL=[['Warm white','#efe9e0'],['Linen','#e9e3db'],['Soft beige','#e6dccd'],['Stone','#ebe4da'],['Greige','#d6cdc1'],['Mushroom','#bfb3a5'],['Taupe','#a39584'],['Clay','#c9a78f'],['Blush','#e7d3cb'],['Sage','#c5cbb8'],['Mist blue','#c9d2d8'],['Charcoal','#5a5652'],['Walnut panel','#8a6e5a'],['Sand stone','#dbc6a8']];
function cname(hex){if(!hex)return'';hex=hex.toLowerCase();const all=[...PAL,...WPAL];const ex=all.find(p=>p[1]===hex);if(ex)return`${ex[0]} (${hex})`;const c=new THREE.Color(hex);let b=null,bd=1e9;all.forEach(([n,h])=>{const d=new THREE.Color(h);const dd=(c.r-d.r)**2+(c.g-d.g)**2+(c.b-d.b)**2;if(dd<bd){bd=dd;b=n}});return`${b}-like (${hex})`}
const SOFT=new Set(['sofa','armchair','chair','bed','curtain']);
const HARD=['walnut','lightWood','lacquer','matte','blackMarble','whiteMarble','gold','metal','steel','glass'];
const matsFor=t=>t==='rug'||t==='plant'||t==='planter'?[]:SOFT.has(t)?['fabric','boucle','velvet','leather']:HARD;

// ---------- side panel ----------
let curTab='edit';
function tab(t){curTab=t;if(document.body.classList.contains('hide-side'))fold('side',false);document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));renderPane()}
$('#tabs').onclick=e=>{const b=e.target.closest('button[data-t]');if(b)tab(b.dataset.t)};
const pane=$('#pane');
function sw(list,cur,attr){return`<div class="row">${list.map(([n,h])=>`<button class="sw${cur===h?' on':''}" style="background:${h}" title="${esc(n)}" aria-label="${esc(n)}" data-${attr}="${h}"></button>`).join('')}<input type="color" value="${esc(cur)}" data-${attr}c aria-label="Custom colour"></div>`}
function refs(R){if(!R?.refs?.length)return'';return`<h3>The designer's pictures of this room</h3><div class="refs">${R.refs.map(n=>`<img src="${(window.__IMG&&window.__IMG['r'+n])||`img/r${n}.jpg`}" alt="Designer render of ${esc(R.name)}" data-zoom loading="lazy">`).join('')}</div>`}
function slider(lbl,key,val,min,max){return`<label class="sl">${lbl}<input type="range" min="${min}" max="${max}" step="0.05" value="${val}" data-size="${key}"><output>${Math.round(val*100)} cm</output></label>`}
function renderPane(soft){if(soft&&document.activeElement&&pane.contains(document.activeElement)&&document.activeElement.matches('textarea,input[type=text]'))return;
  let h='';
  if(curTab==='edit'){const it=sel&&itemById(sel);
    if(selDoor!==null&&!it){const ok=slideSide(OPENINGS[selDoor])!==0;h+=`<h2>${esc(doorName(selDoor))}</h2><div class="muted">Choose how this door opens. A sliding door needs a stretch of plain wall beside it as wide as the door.</div>`;
      h+=`<h3>Door type</h3>${doorRow(selDoor)}`;
      if(!ok)h+=`<p class="muted" style="margin-top:8px">There isn't enough plain wall beside this door for it to slide.</p>`;
      if(doorStyle(selDoor)!=='swing'&&canFlip(selDoor))h+=`<div class="row" style="margin-top:8px"><button data-act="flipdoor">Slide the other way</button></div>`;
      if(doorStyle(selDoor)==='pocket')h+=`<p class="muted" style="margin-top:8px">A door that slides into the wall needs a thicker wall (about 15 cm) on that side, so the builder adds a pocket frame.</p>`;
      if(doorStyle(selDoor)==='barn')h+=`<p class="muted" style="margin-top:8px">The door hangs on a rail and covers the wall beside the opening when open, so nothing can hang on that part of the wall.</p>`;
      h+=`<div class="row" style="margin-top:12px"><button data-door="${selDoor}|barn|all">Make every inside door slide on the wall</button><button data-door="${selDoor}|pocket|all">Make every inside door slide into the wall</button><button data-door="${selDoor}|swing|all">Put every door back to hinged</button></div>`}
    else if(it){const o=origById(it.id);const R=roomById(it.r);h+=`<h2>${esc(it.n)}</h2><div class="muted">${esc(R?.name||'')} · ${o?"from the designer's concept":'added by you'}</div>`;
      h+=`<h3>Colour</h3>${sw(PAL,it.c,'col')}`;
      const ms=matsFor(it.t);if(ms.length)h+=`<h3>Material</h3><div class="row">${ms.map(m=>`<button class="chipb${it.m===m?' on':''}" data-mat="${m}">${MATS[m].name}</button>`).join('')}</div>`;
      if(STYLES[it.t])h+=`<h3>Swap style</h3><div class="row">${STYLES[it.t].map(([k,n])=>`<button class="chipb${it.s===k?' on':''}" data-style="${k}">${esc(n)}</button>`).join('')}</div>`;
      h+=`<h3>Size</h3>${slider('Width','w',it.w,0.2,6)}${it.d>0.05?slider('Depth','d',it.d,0.2,4):''}${it.t!=='rug'?slider('Height','h',it.h,0.2,3):''}`;
      h+=`<h3>Position</h3><div class="grid3"><button data-act="move">Move</button><button data-act="l">Turn left</button><button data-act="r">Turn right</button></div>`;
      h+=`<h3>Note for the designer</h3><textarea data-note placeholder="e.g. I'd like this in a darker leather">${esc(it.note||'')}</textarea>`;
      h+=`<div class="grid3" style="margin-top:12px"><button data-act="dup">Duplicate</button><button data-act="del">Remove</button>${o?'<button data-act="reset">Reset</button>':'<span></span>'}</div>`;
      h+=refs(R)}
    else{const R=selRoom?roomById(selRoom):curRoom;const st=S.rooms[R.id];
      h+=`<h2>${esc(R.name)}</h2><div class="muted">${selRoom?'Room finishes':'Click any piece of furniture to change it, or a floor or wall for the room finishes below.'}</div>`;
      h+=`<h3>Floor</h3><div class="grid2">${Object.entries(FLOORS).map(([k,f])=>`<button class="chipb${st.floor===k?' on':''}" data-floor="${k}">${esc(f.name)}</button>`).join('')}</div>`;
      h+=`<h3>Wall paint</h3>${sw(WPAL,st.wall,'wall')}`;
      h+=`<h3>Note for the designer about this room</h3><textarea data-rnote placeholder="e.g. Can we add a window seat here?">${esc(st.note||'')}</textarea>`;
      h+=`<div class="row" style="margin-top:10px"><button data-act="walkhere">Walk here</button></div>`;
      const ds=doorIds().filter(i=>doorRooms(OPENINGS[i]).includes(R));if(ds.length)h+=`<h3>Doors</h3><div class="muted">You can also click a door to change it.</div>`+ds.map(i=>`<div style="margin-top:8px"><div class="muted" style="margin-bottom:4px">${esc(doorName(i))}</div>${doorRow(i)}</div>`).join('');
      if(ALTS[R.id]){const cur=S.alts?.[R.id]||'';h+=`<h3>Try another layout for this room</h3><div class="muted">Same room, same real size. Each layout replaces the furniture here; Undo brings it back.</div><div class="grid2" style="margin-top:8px"><button class="chipb${!cur?' on':''}" data-alt="${R.id}|">Designer's layout</button>${ALTS[R.id].map(a=>`<button class="chipb${cur===a.id?' on':''}" data-alt="${R.id}|${a.id}">${a.id}: ${esc(a.name)}</button>`).join('')}</div>`;
        const L=ALTS[R.id].find(a=>a.id===cur);if(L)h+=`<p class="muted" style="margin-top:8px">${esc(L.desc)}</p>`}
      h+=refs(R)}}
  if(curTab==='add'){const R=curRoom;h+=`<h2>Add a piece</h2><div class="muted">It appears in front of you${R?' in the '+esc(R.name.toLowerCase()):''}; then move the pointer to place it and click to drop.</div><div class="grid2" style="margin-top:12px">${CATALOG.map((c,i)=>`<button class="chipb" data-add="${i}">${esc(c[2])}</button>`).join('')}</div>`}
  if(curTab==='changes'){const ch=changes();h+=`<h2>Your changes</h2><div class="muted">${ch.count?`${ch.count} change${ch.count>1?'s':''} from the designer's concept.`:"Nothing changed yet: this is exactly the designer's concept."}</div>`;
    h+=`<div class="row" style="margin:10px 0"><button data-act="undo"${hist.length?'':' disabled'}>Undo</button><button data-act="resetall">Start over</button></div><div id="resetq"></div>`;
    ch.groups.forEach(g=>{h+=`<h3>${esc(g.room)}</h3>`+g.lines.map(l=>`<div class="chg"${l.id?` data-go="${l.id}"`:''} style="${l.id?'cursor:pointer':''}">${esc(l.t)}${l.note?`<div class="n">Note: ${esc(l.note)}</div>`:''}</div>`).join('')});
    h+=`<h3>Overall notes for the designer</h3><textarea data-gnote placeholder="Anything else you'd like to tell him">${esc(S.note||'')}</textarea>`}
  if(curTab==='send'){h+=`<h2>Send to the designer</h2><div class="muted">Take pictures of views you want to talk about, then make a PDF with every change, your notes and the pictures.</div>`;
    h+=`<div class="row" style="margin-top:12px"><button class="pri" data-act="snap">Take a picture of this view</button></div>`;
    if(snaps.length)h+=`<h3>Pictures (${snaps.length})</h3><div class="snaps">${snaps.map((s,i)=>`<div class="snap"><img src="${s.img}" alt="Snapshot ${i+1}"><button data-unsnap="${i}" aria-label="Remove picture">Remove</button><input type="text" value="${esc(s.cap)}" data-cap="${i}" placeholder="Caption"></div>`).join('')}</div>`;
    h+=`<h3>Report</h3><div class="grid2"><button class="pri" data-act="pdf">Make PDF</button><button data-act="copy">Copy change list</button></div><div id="sendst" class="muted" style="margin-top:8px"></div>`;
    h+=`<h3>Design file</h3><div class="muted">Keeps every change, so you can open it again later or on another device.</div><div class="grid2" style="margin-top:8px"><button data-act="savejson">Save design file</button><label class="chipb" style="display:flex;align-items:center;justify-content:center;border:1px solid var(--line);border-radius:10px;background:var(--chip);cursor:pointer">Open design file<input type="file" accept=".json,application/json" data-open hidden></label></div>`;
    h+=`<h3>About accuracy</h3><div class="muted">The concept book has no measurements, so room sizes were read off the designer's top-view picture and may be off by about 10%. Ceiling height (2.9 m) and the main entrance door position are guesses. Send me the floor plan with dimensions and I can make it exact.</div>`}
  pane.innerHTML=h}
pane.addEventListener('click',e=>{const b=e.target.closest('[data-door],[data-alt],[data-col],[data-mat],[data-style],[data-act],[data-floor],[data-wall],[data-add],[data-go],[data-zoom],[data-unsnap]');if(!b)return;const d=b.dataset;const it=sel&&itemById(sel);
  if(d.zoom!==undefined){$('#zoom img').src=b.src;$('#zoom').style.display='flex';return}
  if(d.col&&it){setProp(sel,{c:d.col});return}
  if(d.mat&&it){const def=MATS[d.mat].def;setProp(sel,{m:d.mat,...(def&&def!=='#ffffff'?{c:def}:d.mat==='blackMarble'?{c:'#2b2624'}:{})});return}
  if(d.style&&it){setProp(sel,{s:d.style,...(d.style==='sectional'?{chaise:it.chaise||1,cd:it.cd||1.8}:{})});return}
  if(d.floor){setRoom(selRoom||curRoom.id,{floor:d.floor});return}
  if(d.wall){setRoom(selRoom||curRoom.id,{wall:d.wall});return}
  if(d.add!==undefined){addPiece(+d.add);return}
  if(d.go){sel=d.go;selRoom=null;const i=itemById(sel);if(i){if(mode==='walk'){setMode('bird')}controls.target.set(i.x,0,i.z);camera.position.set(i.x,9,i.z+6);controls.update()}updateSel();tab('edit');return}
  if(d.door!==undefined){const[i,st,all]=d.door.split('|');setDoor(+i,st,!!all);return}
  if(d.alt!==undefined){const[room,id]=d.alt.split('|');applyAlt(room,id);return}
  if(d.unsnap!==undefined){snaps.splice(+d.unsnap,1);renderPane();return}
  const a=d.act;if(!a)return;
  if(a==='move'){startMove(false)}else if(a==='l')turn(15);else if(a==='r')turn(-15);else if(a==='dup')dup();else if(a==='del')removeSel();
  else if(a==='reset'&&it){const o=origById(it.id);commit();Object.assign(it,clone(o));delete it.note;rebuildItem(it);updateSel();changed()}
  else if(a==='flipdoor'&&selDoor!==null)flipDoor(selDoor);
  else if(a==='walkhere'){setMode('walk');goRoom(roomById(selRoom||curRoom.id))}
  else if(a==='undo')undo();
  else if(a==='resetall'){$('#resetq').innerHTML=`<div class="muted">Go back to the designer's original? Your changes and notes will be cleared (Undo still works).</div><div class="row" style="margin-top:6px"><button class="pri" data-act="resetyes">Yes, start over</button></div>`}
  else if(a==='resetyes'){commit();S=clone(ORIG);rebuildAll();changed();toast("Back to the designer's concept")}
  else if(a==='snap')takeSnap();else if(a==='pdf')makePdf();else if(a==='copy')copyList();else if(a==='savejson')saveJson()});
let inDrag=false;
pane.addEventListener('input',e=>{const t=e.target,d=t.dataset;const it=sel&&itemById(sel);
  if((d.size||d.colc!==undefined||d.wallc!==undefined)&&!inDrag){commit();inDrag=true}
  if(d.size&&it){const v=+t.value;t.nextElementSibling.textContent=Math.round(v*100)+' cm';it[d.size]=v;rebuildItem(it);updateSel()}
  if(d.colc!==undefined&&it){it.c=t.value;rebuildItem(it)}
  if(d.wallc!==undefined){S.rooms[selRoom||curRoom.id].wall=t.value;applyRoomFinishes()}
  if(d.note!==undefined&&it){it.note=t.value;save()}
  if(d.rnote!==undefined){S.rooms[selRoom||curRoom.id].note=t.value;save()}
  if(d.gnote!==undefined){S.note=t.value;save()}
  if(d.cap!==undefined)snaps[+d.cap].cap=t.value});
pane.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(d.size||d.colc!==undefined||d.wallc!==undefined){inDrag=false;changed()}
  if(d.open!==undefined&&t.files[0]){t.files[0].text().then(txt=>{const j=JSON.parse(txt);if(!j.items||!j.rooms)throw 0;commit();S=migrate(j);rebuildAll();changed();toast('Design opened')}).catch(()=>toast("That file isn't a Rock Vera design file"))}});
$('#zoom').onclick=()=>$('#zoom').style.display='none';

// ---------- add catalogue ----------
const CATALOG=[['sofa','modern','Sofa',2.2,0.95,0.85,'#d9d0c2','fabric'],['sofa','sectional','L-shaped sofa',3.0,0.95,0.8,'#a39885','fabric',{chaise:1,cd:1.8}],['armchair','tub','Round armchair',0.85,0.85,0.75,'#9a6a2e','velvet'],['armchair','classic','Classic armchair',0.75,0.75,0.98,'#ece4d6','fabric'],['chair','dining','Dining chair',0.5,0.52,0.86,'#efe7da','boucle'],['chair','stool','Bar stool',0.45,0.45,0.9,'#8a5a3c','leather'],['table','oval','Oval coffee table',1.3,0.75,0.38,'#ebe2d2','whiteMarble'],['table','round','Side table',0.5,0.5,0.55,'#2b2b2b','metal'],['table','rect','Table',1.6,0.9,0.76,'#cbb59a','lightWood'],['rug','rect','Rug',2.4,1.7,0.01,'#d8cfc2','rug'],['rug','round','Round rug',2.0,2.0,0.01,'#e3dbd0','rug'],['cabinet','fluted','Sideboard',1.8,0.45,0.75,'#5a4638','walnut'],['shelf','open','Bookshelf',1.2,0.4,2.2,'#5c4436','walnut'],['bed','double','Double bed',1.8,2.1,1.2,'#ece6dc','fabric',{frame:'#d5cbbd',throw:'#6b5242'}],['bed','single','Single bed',1.1,2.1,1.05,'#efe9e0','fabric',{frame:'#cfc6ba',throw:'#8c8076'}],['wardrobe','solid','Wardrobe',2.0,0.6,2.5,'#ece5da','matte'],['desk','study','Desk',1.4,0.6,0.75,'#c9ab88','lightWood'],['plant','leafy','Plant',0.7,0.7,1.3,'#4f6b3a','plant'],['plant','palm','Palm',0.9,0.9,1.6,'#4f6b3a','plant'],['light','pendant','Pendant light',0.45,0.3,2.1,'#e9d7b0','gold'],['art','abstract','Artwork',1.0,0.03,0.8,'#8a7a68','matte',{y:1.3}],['mirror','tall','Mirror',0.8,0.03,1.6,'#c9a45c','gold',{y:0.4}],['curtain','sheer','Curtain',2.0,0.12,2.85,'#d9cfc0','fabric'],['tv','wall','TV',1.6,0.04,0.9,'#111111','lacquer',{y:1.2}],['panel','slats','Wood slat wall',1.2,0.04,2.8,'#5c4436','walnut',{y:0}]];
function addPiece(i){const c=CATALOG[i];let x,z;if(mode==='walk'){const a=me.yaw*D2R;x=me.x+Math.sin(a)*1.6;z=me.z-Math.cos(a)*1.6;if(!walkable(x,z)){x=me.x;z=me.z}}else{x=controls.target.x;z=controls.target.z}
  const R=roomAt(x,z)||curRoom;const it={id:'u'+Date.now().toString(36),t:c[0],s:c[1],n:c[2],r:R.id,x:Math.round(x*20)/20,z:Math.round(z*20)/20,rot:mode==='walk'?Math.round(((me.yaw+180)%360+360)%360/15)*15:0,w:c[3],d:c[4],h:c[5],c:c[6],m:c[7],...(c[8]||{})};
  if(WALLMOUNT.has(it.t)){const w=snapWall(it.x,it.z);if(w)Object.assign(it,{x:w.x,z:w.z,rot:w.rot})}
  commit();S.items.push(it);rebuildItem(it);sel=it.id;selRoom=null;updateSel();save();tab('edit');moving={id:it.id,drag:false,from:{x:it.x,z:it.z,rot:it.rot}};hist.push(JSON.stringify(S));toast('Move the pointer to place it · click to drop')}

// ---------- change list ----------
const near=(a,b)=>Math.abs(a-b)<0.03;
function dirWord(dx,dz){const ax=Math.abs(dx),az=Math.abs(dz);const h=dx>0?'right':'left',v=dz>0?'down':'up';if(ax>az*2)return`to the ${h} on the plan`;if(az>ax*2)return`${v} on the plan`;return`${v} and to the ${h} on the plan`}
function changes(){const out={};let count=0;const add=(room,t,id,note)=>{(out[room]||(out[room]=[])).push({t,id,note});count++};
  const nm=r=>roomById(r)?.name||r;
  for(const[room,id]of Object.entries(S.alts||{})){const L=ALTS[room]?.find(a=>a.id===id);if(L)add(nm(room),`Use alternative layout ${L.id}, "${L.name}", instead of the designer's layout: ${L.desc}`)}
  for(const[i,st0]of Object.entries(S.doors||{})){const st=st0.replace('-flip','');const rs=doorRooms(OPENINGS[+i]);if(DOOR_WORDS[st])add(rs[0]?.name||'Doors',`Make the ${doorName(+i).replace(/^Door/,'door').replace(/^Front door/,'front door')} ${DOOR_WORDS[st]}, instead of a hinged door.`)}
  baseItems().forEach(o=>{const it=itemById(o.id);if(!it){add(nm(o.r),`Remove the ${o.n.toLowerCase()}.`);return}
    const L=[];const nmx=it.n.toLowerCase();
    if(it.s!==o.s)L.push(`Swap the ${nmx} for the "${(STYLES[it.t]||[]).find(s=>s[0]===it.s)?.[1]||it.s}" style.`);
    if(it.m!==o.m)L.push(`Change the ${nmx} material from ${MATS[o.m]?.name||o.m} to ${MATS[it.m]?.name||it.m}.`);
    if(it.c!==o.c)L.push(`Change the ${nmx} colour from ${cname(o.c)} to ${cname(it.c)}.`);
    if(!near(it.w,o.w)||!near(it.d,o.d)||!near(it.h,o.h))L.push(`Resize the ${nmx} to about ${Math.round(it.w*100)} x ${Math.round(it.d*100)} x ${Math.round(it.h*100)} cm (W x D x H; was ${Math.round(o.w*100)} x ${Math.round(o.d*100)} x ${Math.round(o.h*100)}).`);
    const dx=it.x-o.x,dz=it.z-o.z,dd=Math.hypot(dx,dz);if(dd>0.08)L.push(`Move the ${nmx}${it.r!==o.r?` to the ${nm(it.r).toLowerCase()}`:''} about ${Math.round(dd*100/5)*5} cm ${dirWord(dx,dz)}.`);
    const dr=((it.rot-o.rot)%360+540)%360-180;if(Math.abs(dr)>2)L.push(`Turn the ${nmx} about ${Math.abs(Math.round(dr))} degrees.`);
    L.forEach((t,i)=>add(nm(it.r),t,it.id,i===L.length-1?it.note:''));if(!L.length&&it.note)add(nm(it.r),`About the ${nmx}:`,it.id,it.note)});
  S.items.filter(i=>!origById(i.id)).forEach(it=>add(nm(it.r),`Add a ${it.n.toLowerCase()} (${(STYLES[it.t]||[]).find(s=>s[0]===it.s)?.[1]?.toLowerCase()||it.s} style, ${cname(it.c)}${MATS[it.m]?', '+MATS[it.m].name.toLowerCase():''}, about ${Math.round(it.w*100)} x ${Math.round(it.d*100)} cm).`,it.id,it.note));
  ROOMS.forEach(R=>{const o=ORIG.rooms[R.id],s=S.rooms[R.id];if(!s)return;if(s.floor!==o.floor)add(R.name,`Change the floor from ${FLOORS[o.floor].name} to ${FLOORS[s.floor].name}.`);if(s.wall!==o.wall)add(R.name,`Paint the walls ${cname(s.wall)} instead of ${cname(o.wall)}.`);if(s.note)add(R.name,'Room note:',null,s.note)});
  const order=ROOMS.map(r=>r.name);const groups=Object.keys(out).sort((a,b)=>order.indexOf(a)-order.indexOf(b)).map(room=>({room,lines:out[room]}));return{count,groups}}
function listText(){const ch=changes();let t=`Rock Vera: changes to the design concept\n${new Date().toLocaleDateString()}\n\n`;ch.groups.forEach(g=>{t+=`${g.room}\n`;g.lines.forEach(l=>{t+=`- ${l.t}${l.note?`\n  Note: ${l.note}`:''}\n`});t+='\n'});if(S.note)t+=`Overall notes:\n${S.note}\n`;if(!ch.count&&!S.note)t+='No changes: the concept is approved as it is.\n';return t}
async function copyList(){try{await navigator.clipboard.writeText(listText());toast('Change list copied')}catch(e){toast("Couldn't copy here; use Make PDF instead")}}

// ---------- pictures & export ----------
function grab(w=1600,h=1000){const old=new THREE.Vector2();renderer.getSize(old);const pr=renderer.getPixelRatio();renderer.setPixelRatio(1);renderer.setSize(w,h,false);if(composer){composer.setPixelRatio(1);composer.setSize(w,h)}camera.aspect=w/h;camera.updateProjectionMatrix();selBox.visible=false;draw();const url=renderer.domElement.toDataURL('image/jpeg',0.86);renderer.setPixelRatio(pr);renderer.setSize(old.x,old.y,false);if(composer)composer.setPixelRatio(pr);resize();updateSel();return url}
function takeSnap(){const R=mode==='walk'?roomAt(me.x,me.z):null;snaps.push({img:grab(),cap:R?R.name:"Bird's-eye view"});renderPane();toast('Picture added')}
function withView(fn){const keep={mode,me:{...me},cam:camera.position.clone(),tgt:controls.target.clone()};const r=fn();setMode(keep.mode,true);Object.assign(me,keep.me);if(keep.mode==='bird'){camera.position.copy(keep.cam);controls.target.copy(keep.tgt);controls.update()}else applyWalkCam();return r}
function overviewShot(){return withView(()=>{setMode('bird',true);controls.target.set(8.8,0,6.7);camera.position.set(8.8,16,17.5);controls.update();return grab()})}
function roomShot(R){return withView(()=>{setMode('walk',true);me.x=R.view[0];me.z=R.view[1];me.yaw=R.view[2];me.pitch=-6;applyWalkCam();return grab()})}
const latin=s=>String(s).replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/[^\x0A\x20-\x7E\xA0-\xFF]/g,'');
async function downloads(){try{return !window.__standalone&&window.claude?.use?await window.claude.use('downloads'):null}catch(e){return null}}
async function saveFile(name,data){const dl=await downloads();if(!dl){if(window.__standalone||!window.claude){const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);return true}toast('Saving files is not available in this view');return false}try{await dl.save({filename:name,data});return true}catch(e){if(e?.code!=='declined')toast("The file couldn't be saved here");return false}}
async function makePdf(){const st=$('#sendst');if(!window.jspdf){st.textContent="The PDF maker didn't load; use Copy change list instead.";return}st.textContent='Making the PDF…';await new Promise(r=>setTimeout(r,30));
  try{const{jsPDF}=window.jspdf;const pdf=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});const PW=297,PH=210,M=16;const ch=changes();
    pdf.setFont('helvetica','bold');pdf.setFontSize(26);pdf.text('Rock Vera',M,30);pdf.setFont('helvetica','normal');pdf.setFontSize(14);pdf.text('Client feedback on the Gravity Architects design concept',M,40);pdf.setFontSize(11);pdf.setTextColor(110);pdf.text(new Date().toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'}),M,48);pdf.setTextColor(30);
    pdf.setFontSize(12);const sum=ch.count?`${ch.count} requested change${ch.count>1?'s':''} in ${ch.groups.length} room${ch.groups.length>1?'s':''}, listed on the next pages.`:'No changes requested: the concept is approved as it is.';pdf.text(pdf.splitTextToSize(latin(sum),95),M,64);
    if(S.note){pdf.setFont('helvetica','bold');pdf.text('Overall notes',M,84);pdf.setFont('helvetica','normal');pdf.text(pdf.splitTextToSize(latin(S.note),95),M,91)}
    pdf.setFontSize(8.5);pdf.setTextColor(120);pdf.text(pdf.splitTextToSize('Made from a 3D walk-through built from the concept book. Room sizes in the model are estimated from the top-view render, so positions are approximate.',95),M,PH-22);pdf.setTextColor(30);
    pdf.addImage(overviewShot(),'JPEG',120,22,160,100);pdf.addImage($('#mapimg'),'JPEG',150,128,100,71.5);
    if(ch.count){pdf.addPage();let y=24;pdf.setFont('helvetica','bold');pdf.setFontSize(18);pdf.text('Requested changes',M,y);y+=10;
      for(const g of ch.groups){if(y>PH-30){pdf.addPage();y=22}pdf.setFont('helvetica','bold');pdf.setFontSize(12.5);pdf.text(latin(g.room),M,y);y+=6.5;pdf.setFont('helvetica','normal');pdf.setFontSize(10.5);
        for(const l of g.lines){const lines=pdf.splitTextToSize(latin('- '+l.t),PW-2*M);if(y+lines.length*5>PH-14){pdf.addPage();y=22}pdf.text(lines,M+2,y);y+=lines.length*5;if(l.note){pdf.setFont('helvetica','italic');const nl=pdf.splitTextToSize(latin('Note: '+l.note),PW-2*M-8);if(y+nl.length*5>PH-14){pdf.addPage();y=22}pdf.text(nl,M+8,y);y+=nl.length*5;pdf.setFont('helvetica','normal')}y+=1.2}y+=4}}
    const pics=[...snaps.map(s=>({img:s.img,cap:s.cap}))];const changedRooms=new Set(ch.groups.map(g=>g.room));ROOMS.forEach(R=>{if(changedRooms.has(R.name))pics.push({img:roomShot(R),cap:R.name+' (as changed)'})});
    for(let i=0;i<pics.length;i+=2){pdf.addPage();pdf.setFont('helvetica','bold');pdf.setFontSize(14);pdf.text(i<snaps.length?'Views':'Rooms with changes',M,18);
      for(let k=0;k<2&&i+k<pics.length;k++){const p=pics[i+k],x=M+k*136.5;pdf.addImage(p.img,'JPEG',x,26,128.5,80.3);pdf.setFont('helvetica','normal');pdf.setFontSize(10.5);pdf.text(pdf.splitTextToSize(latin(p.cap||''),128),x,113)}}
    const ok=await saveFile('Rock-Vera-design-feedback.pdf',pdf.output('blob'));st.textContent=ok?'PDF saved. Attach it to an email or WhatsApp to the designer.':'PDF not saved.'}
  catch(e){console.error(e);st.textContent='Something went wrong making the PDF. Copy the change list instead.'}}
async function saveJson(){await saveFile('Rock-Vera-design.json',JSON.stringify({...S,saved:new Date().toISOString()},null,1))}

// ---------- saving ----------
let db=null,saveT=null,writing=false,again=false;
function status(t){$('#savest').textContent=t}
function save(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}clearTimeout(saveT);saveT=setTimeout(flush,1200);status(db&&!readOnly?'Saving…':'Saved in this browser')}
async function flush(){if(!db||readOnly){status(readOnly?'View only: your changes stay in this browser':'Saved in this browser');return}if(writing){again=true;return}writing=true;
  try{await db.doc('designs/main').set({state:JSON.parse(JSON.stringify(S)),updated:Date.now()});status('All changes saved')}catch(e){if(e?.code==='invalid_argument'||e?.code==='not_granted'){readOnly=true;status('View only: your changes stay in this browser')}else status('Saved in this browser (online save failed)')}
  writing=false;if(again){again=false;flush()}}
(async()=>{try{if(!window.claude?.use)return status('Saved in this browser');db=await window.claude.use('db');if(!db)return status('Saved in this browser');
  const tm=setTimeout(()=>status('Saved in this browser (online copy not reachable yet)'),10000);const snap=await db.doc('designs/main').get();clearTimeout(tm);
  if(snap.exists){const d=snap.data();if(d?.state?.items&&d?.state?.rooms){S=migrate(clone(d.state));rebuildAll();renderPane();try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}}status('All changes saved')}catch(e){status('Saved in this browser')}})();

// ---------- plan map ----------
const MW=1510,MH=1080;const mapIn=$('#map .in');
function mapPos(x,z){return[(80+60*toDesignX(x))/MW*100,(10+60*toDesignZ(z))/MH*100]}
mapIn.addEventListener('click',e=>{const r=mapIn.getBoundingClientRect();const x=toRealX(((e.clientX-r.left)/r.width*MW-80)/60),z=toRealZ(((e.clientY-r.top)/r.height*MH-10)/60);const R=roomAt(x,z);
  if(mode==='walk'){if(walkable(x,z)){me.x=x;me.z=z;applyWalkCam()}else if(R)goRoom(R)}else{controls.target.set(x,0,z);controls.update()}if(R){curRoom=R;if(!sel)renderPane()}});
// ---------- collapsible panels (remembered in this browser) ----------
const UI_KEY='rockvera-ui';let UI={};try{UI=JSON.parse(localStorage.getItem(UI_KEY)||'{}')}catch(e){}
function fold(p,hide){document.body.classList.toggle('hide-'+p,hide);UI[p]=hide;try{localStorage.setItem(UI_KEY,JSON.stringify(UI))}catch(e){}
  if(p==='map')$('#mapHide').textContent=hide?'show map':'hide';setTimeout(()=>{resize();dirty=true},0)}
// on a phone, start with the edit panel and the map folded away so the 3D view gets the screen
if(!('side' in UI)&&matchMedia('(max-width:820px)').matches){UI.side=true;UI.map=true}
['side','top','map','hint'].forEach(p=>{if(UI[p])fold(p,true)});
$('#mapHide').onclick=e=>{e.stopPropagation();fold('map',!document.body.classList.contains('hide-map'))};
$('#sideHide').onclick=e=>{e.stopPropagation();fold('side',true)};$('#sideShow').onclick=()=>fold('side',false);
$('#topHide').onclick=()=>fold('top',true);$('#topShow').onclick=()=>fold('top',false);
$('#hintHide').onclick=()=>fold('hint',true);
function foldAll(){const anyOpen=['side','top','map','hint'].some(p=>!document.body.classList.contains('hide-'+p));['side','top','map','hint'].forEach(p=>fold(p,anyOpen));toast(anyOpen?'Panels hidden · press H to bring them back':'Panels back')}
function placeMe(){const x=mode==='walk'?me.x:controls.target.x,z=mode==='walk'?me.z:controls.target.z;const[l,t]=mapPos(x,z);const m=$('#me');m.style.left=l+'%';m.style.top=t+'%';m.style.transform=`rotate(${mode==='walk'?me.yaw:0}deg)`}

// ---------- misc ----------
let toastT;function toast(t){const el=$('#toast');el.textContent=t;el.style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>el.style.display='none',2600)}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);if(composer)composer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true}
addEventListener('resize',resize);
$('#start').onclick=()=>{$('#modal').style.display='none';try{localStorage.setItem('rockvera-seen','1')}catch(e){}};
try{if(!localStorage.getItem('rockvera-seen'))$('#modal').style.display='flex'}catch(e){$('#modal').style.display='flex'}

function loop(t){const dt=Math.min(0.05,(t-last)/1000);last=t;step(dt);if(mode==='bird')placeLabels();if(dirty||keys.size||joy.x||joy.y){draw();dirty=false;placeMe()}requestAnimationFrame(loop)}
rebuildShell();rebuildAll();resize();setMode('walk');goRoom(roomById('foyer'));me.x=toRealX(17.1);me.z=toRealZ(4.4);me.yaw=-100;applyWalkCam();renderPane();
$('#loading').remove();requestAnimationFrame(loop);
window.__rv={applyAlt,setDoor,flipDoor,selectDoor:i=>{sel=null;selRoom=null;selDoor=i;tab('edit')},doorIds,doorName,slideSide:i=>slideSide(OPENINGS[i]),OPENINGS,pick:(x,y)=>pick({clientX:x,clientY:y}),fx:()=>({composer,gtao,sun,renderer}),draw,pane:()=>document.querySelector('#pane'),makePdf,S:()=>S,setMode,goRoom,ROOMS,me,applyWalkCam,changes,camera,controls,grab,itemById,select:id=>{sel=id;updateSel();renderPane()}};
}
