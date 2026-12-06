import * as THREE from 'three';

export function rng(seed){let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
function tex(c,rep=1,color=true){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=8;if(color)t.colorSpace=THREE.SRGBColorSpace;return t}

function veins(g,S,r,col,n,alpha){
  g.save();g.strokeStyle=col;g.lineCap='round';
  for(let i=0;i<n;i++){
    let x=r()*S,y=r()*S,a=(r()-.5)*1.2+0.6;g.globalAlpha=alpha*(0.4+r()*0.8);g.lineWidth=0.5+r()*2.2;g.beginPath();g.moveTo(x,y);
    const steps=40+r()*60;for(let s=0;s<steps;s++){a+=(r()-.5)*0.5;x+=Math.cos(a)*12;y+=Math.sin(a)*12;g.lineTo(x,y)}g.stroke();
  }g.restore();
}
function clouds(g,S,r,cols,n,alpha){for(let i=0;i<n;i++){const x=r()*S,y=r()*S,R=40+r()*220;const gr=g.createRadialGradient(x,y,0,x,y,R);const c=cols[Math.floor(r()*cols.length)];gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=alpha;g.fillStyle=gr;g.fillRect(x-R,y-R,R*2,R*2)}g.globalAlpha=1}
function grout(g,S,nx,ny,col,lw=2){g.strokeStyle=col;g.lineWidth=lw;for(let i=0;i<=nx;i++){g.beginPath();g.moveTo(i*S/nx,0);g.lineTo(i*S/nx,S);g.stroke()}for(let j=0;j<=ny;j++){g.beginPath();g.moveTo(0,j*S/ny);g.lineTo(S,j*S/ny);g.stroke()}}

// Floors: each canvas covers `size` metres
function marbleFloor(base,veinc,cloudc,seed,tiles=2){const S=1024,[c,g]=cv(S),r=rng(seed);g.fillStyle=base;g.fillRect(0,0,S,S);clouds(g,S,r,cloudc,60,0.25);g.filter='blur(2px)';veins(g,S,r,veinc,22,0.28);g.filter='blur(0.6px)';veins(g,S,r,veinc,26,0.12);g.filter='none';grout(g,S,tiles,tiles,'rgba(110,90,70,.28)',2);return c}
function woodFloor(base,seed,dark=0){const S=1024,[c,g]=cv(S),r=rng(seed);g.fillStyle=base;g.fillRect(0,0,S,S);const pw=S/12;
  for(let i=0;i<12;i++){let y=-r()*S;while(y<S){const L=S*(0.35+r()*0.4);const v=(r()-.5)*28;g.fillStyle=`rgba(${v>0?255:0},${v>0?240:0},${v>0?220:0},${Math.abs(v)/255})`;g.fillRect(i*pw,y,pw,L);
      g.globalAlpha=0.18;for(let k=0;k<14;k++){g.strokeStyle=r()<.5?'rgba(60,40,25,.6)':'rgba(255,245,230,.5)';g.lineWidth=0.5+r()*1.4;const gx=i*pw+r()*pw;g.beginPath();g.moveTo(gx,y);let xx=gx;for(let s=0;s<L;s+=20){xx+=(r()-.5)*2;g.lineTo(Math.min(Math.max(xx,i*pw),i*pw+pw),y+s)}g.stroke()}g.globalAlpha=1;
      g.fillStyle='rgba(40,25,15,.35)';g.fillRect(i*pw,y,pw,2);y+=L}
    g.fillStyle='rgba(40,25,15,.35)';g.fillRect(i*pw,0,1.5,S)}
  if(dark){g.fillStyle=`rgba(30,20,15,${dark})`;g.fillRect(0,0,S,S)}return c}
function stoneFloor(base,seed,nx=2,ny=4,cloudc=['#fff6e8','#cdb79a']){const S=1024,[c,g]=cv(S),r=rng(seed);g.fillStyle=base;g.fillRect(0,0,S,S);clouds(g,S,r,cloudc,90,0.18);
  const id=g.getImageData(0,0,S,S),d=id.data;for(let i=0;i<d.length;i+=4){const n=(r()-.5)*14;d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(id,0,0);grout(g,S,nx,ny,'rgba(120,100,80,.3)',2);return c}

export const FLOORS={
  beigeMarble:{name:'Beige marble',size:2.4,rough:0.18,gen:()=>marbleFloor('#e8dac3',['#b99a73','#cbb08b'],['#f6ecdc','#d9c4a3'],11)},
  whiteMarble:{name:'White marble',size:2.4,rough:0.15,gen:()=>marbleFloor('#efede9',['#9a9a9e','#b9b7b5'],['#ffffff','#dcd9d5'],12)},
  greyPorcelain:{name:'Grey porcelain',size:2.4,rough:0.35,gen:()=>stoneFloor('#bdb8b1',13,2,2,['#d6d2cc','#a29d96'])},
  beigeStone:{name:'Beige stone',size:2.4,rough:0.4,gen:()=>stoneFloor('#e2d2b8',14,2,4)},
  terraceTile:{name:'Light stone tile',size:2.4,rough:0.6,gen:()=>stoneFloor('#e5dfd6',15,4,4,['#f3eee8','#cfc6b8'])},
  lightOak:{name:'Light oak',size:2.4,rough:0.55,gen:()=>woodFloor('#c9ad8c',16)},
  greigeOak:{name:'Greige oak',size:2.4,rough:0.55,gen:()=>woodFloor('#a8937c',17)},
  walnutGrey:{name:'Smoked walnut',size:2.4,rough:0.5,gen:()=>woodFloor('#7d6a5a',18,0.08)},
  darkWalnut:{name:'Dark walnut',size:2.4,rough:0.45,gen:()=>woodFloor('#5a4335',19,0.1)},
};
const floorMatCache={};
export function floorMat(key){if(floorMatCache[key])return floorMatCache[key];const f=FLOORS[key]||FLOORS.beigeMarble;const t=tex(f.gen(),1);t.repeat.set(1/f.size,1/f.size);
  return floorMatCache[key]=new THREE.MeshStandardMaterial({map:t,roughness:f.rough,metalness:0})}


// Surface relief: turn a grey height picture into a normal map, so fabric weave, bouclé loops and wood grain catch the light.
function normalTex(src,strength,rep){const w=src.width,h=src.height;const sd=src.getContext('2d').getImageData(0,0,w,h).data;const[c,g]=cv(w,h);const id=g.createImageData(w,h),d=id.data;
  const H=(x,y)=>sd[(((y+h)%h)*w+((x+w)%w))*4]/255;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(H(x+1,y)-H(x-1,y))*strength,dy=(H(x,y+1)-H(x,y-1))*strength;const l=Math.hypot(dx,dy,1);const i=(y*w+x)*4;d[i]=(-dx/l*.5+.5)*255;d[i+1]=(dy/l*.5+.5)*255;d[i+2]=(1/l*.5+.5)*255;d[i+3]=255}
  g.putImageData(id,0,0);return tex(c,rep,false)}
function heightCanvas(S,draw){const[c,g]=cv(S);draw(g,S);return c}
// Grey-scale detail maps, tinted by each piece's colour
let MAPS=null;
function maps(){if(MAPS)return MAPS;MAPS={};
  {const S=256,[c,g]=cv(S),r=rng(3);const id=g.createImageData(S,S),d=id.data;for(let i=0;i<d.length;i+=4){const v=232+r()*23;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}g.putImageData(id,0,0);MAPS.fabric=tex(c,4)}
  {const S=256,[c,g]=cv(S),r=rng(4);g.fillStyle='#f2f2f2';g.fillRect(0,0,S,S);for(let i=0;i<1400;i++){g.fillStyle=r()<.5?'rgba(255,255,255,.9)':'rgba(170,170,170,.5)';g.beginPath();g.arc(r()*S,r()*S,1+r()*2.2,0,7);g.fill()}MAPS.boucle=tex(c,4)}
  {const S=512,[c,g]=cv(S),r=rng(5);g.fillStyle='#ededed';g.fillRect(0,0,S,S);for(let k=0;k<160;k++){g.strokeStyle=r()<.6?'rgba(120,110,100,.35)':'rgba(255,255,255,.5)';g.lineWidth=0.5+r()*1.5;let y=r()*S;g.beginPath();g.moveTo(0,y);for(let x=0;x<=S;x+=16){y+=(r()-.5)*3;g.lineTo(x,y)}g.stroke()}MAPS.grain=tex(c,1)}
  {const S=512,[c,g]=cv(S),r=rng(6);g.fillStyle='#ffffff';g.fillRect(0,0,S,S);clouds(g,S,r,['#e9e9e9','#ffffff'],30,.5);g.filter='blur(1px)';veins(g,S,r,'#8d8d8d',14,0.6);g.filter='none';veins(g,S,r,'#b0b0b0',16,0.35);MAPS.marble=tex(c,1)}
  {const S=512,[c,g]=cv(S),r=rng(7);g.fillStyle='#3a3431';g.fillRect(0,0,S,S);clouds(g,S,r,['#4a403a','#2a2522'],30,.5);g.filter='blur(1px)';veins(g,S,r,'#b8955e',10,0.45);veins(g,S,r,'#d8ccb8',8,0.28);g.filter='none';MAPS.dark=tex(c,1)}
  {const S=256,[c,g]=cv(S),r=rng(8);g.fillStyle='#eeeeee';g.fillRect(0,0,S,S);for(let y=0;y<S;y+=3){g.fillStyle=`rgba(0,0,0,${0.03+r()*0.05})`;g.fillRect(0,y,S,1)}for(let i=0;i<900;i++){g.fillStyle=`rgba(255,255,255,${r()*0.5})`;g.fillRect(r()*S,r()*S,2,2)}MAPS.weave=tex(c,3)}
  {const S=256,[c,g]=cv(S);g.fillStyle='#f0f0f0';g.fillRect(0,0,S,S);for(let x=0;x<S;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'#bdbdbd');gr.addColorStop(.5,'#ffffff');gr.addColorStop(1,'#bdbdbd');g.fillStyle=gr;g.fillRect(x,0,16,S)}MAPS.flute=tex(c,1)}
  {const S=128,[c,g]=cv(S);for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=(x+y)%2?'#f2f2f2':'#202020';g.fillRect(x*16,y*16,16,16)}MAPS.check=tex(c,3)}
  {const r=rng(11);MAPS.n_fabric=normalTex(heightCanvas(256,(g,S)=>{g.fillStyle='#808080';g.fillRect(0,0,S,S);for(let y=0;y<S;y+=4)for(let x=0;x<S;x+=4){const o=((x+y)/4)%2;g.fillStyle=o?'#b0b0b0':'#555';g.fillRect(x,y,o?4:2,o?2:4)}for(let i=0;i<2500;i++){g.fillStyle=`rgba(${r()<.5?255:0},${r()<.5?255:0},${r()<.5?255:0},.08)`;g.fillRect(r()*S,r()*S,3,1)}}),1.6,4)}
  {const r=rng(12);MAPS.n_boucle=normalTex(heightCanvas(256,(g,S)=>{g.fillStyle='#404040';g.fillRect(0,0,S,S);for(let i=0;i<2600;i++){const x=r()*S,y=r()*S,rr=1.5+r()*2.8;const gr=g.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,rr,0,7);g.fill()}}),3.2,4)}
  {const r=rng(13);MAPS.n_leather=normalTex(heightCanvas(256,(g,S)=>{g.fillStyle='#808080';g.fillRect(0,0,S,S);for(let i=0;i<5000;i++){g.fillStyle=`rgba(${r()<.5?40:220},${r()<.5?40:220},${r()<.5?40:220},.25)`;g.beginPath();g.arc(r()*S,r()*S,0.6+r()*1.6,0,7);g.fill()}}),1.2,3)}
  MAPS.n_grain=normalTex(MAPS.grain.image,0.8,1);
  MAPS.n_weave=normalTex(MAPS.weave.image,2.2,3);
  MAPS.n_flute=normalTex(heightCanvas(256,(g,S)=>{for(let x=0;x<S;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'#000');gr.addColorStop(.5,'#fff');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(x,0,16,S)}}),3,1);
  return MAPS}

export const MATS={
  fabric:{name:'Fabric',rough:0.95,map:'fabric',nmap:'n_fabric',ns:0.6},
  boucle:{name:'Bouclé',rough:1,map:'boucle',nmap:'n_boucle',ns:0.9},
  velvet:{name:'Velvet',rough:0.75,sheen:1,nmap:'n_fabric',ns:0.25},
  leather:{name:'Leather',rough:0.42,nmap:'n_leather',ns:0.5},
  lightWood:{name:'Light wood',rough:0.6,map:'grain',def:'#c9ab88',nmap:'n_grain',ns:0.5},
  walnut:{name:'Walnut wood',rough:0.5,map:'grain',def:'#5c4436',nmap:'n_grain',ns:0.5},
  blackMarble:{name:'Black marble',rough:0.12,map:'dark',def:'#ffffff',baked:1},
  whiteMarble:{name:'White marble',rough:0.15,map:'marble',def:'#f1ece4'},
  lacquer:{name:'Gloss lacquer',rough:0.22},
  matte:{name:'Matte paint',rough:0.85},
  gold:{name:'Brushed gold',rough:0.3,metal:1,def:'#c9a45c'},
  metal:{name:'Black metal',rough:0.4,metal:0.8,def:'#2b2b2b'},
  steel:{name:'Steel',rough:0.3,metal:1,def:'#b8b8b8'},
  glass:{name:'Glass',rough:0.05,glass:1},
  rug:{name:'Woven rug',rough:1,map:'weave',nmap:'n_weave',ns:1},
  plant:{name:'Plant',rough:0.7},
};
const matCache={};
export function mat(key,color,opts=''){const k=key+'|'+color+'|'+opts;if(matCache[k])return matCache[k];const d=MATS[key]||MATS.matte;const m=maps();let M;
  const col=d.baked?new THREE.Color(color).lerp(new THREE.Color('#ffffff'),0):new THREE.Color(color);
  if(d.sheen)M=new THREE.MeshPhysicalMaterial({color:col,roughness:d.rough,sheen:1,sheenRoughness:0.5,sheenColor:new THREE.Color(color).lerp(new THREE.Color('#ffffff'),.35)});
  else if(d.glass)M=new THREE.MeshPhysicalMaterial({color:col,roughness:0.05,metalness:0,transparent:true,opacity:0.28,depthWrite:false});
  else M=new THREE.MeshStandardMaterial({color:col,roughness:d.rough,metalness:d.metal||0});
  if(d.map)M.map=m[d.map];
  if(d.nmap){M.normalMap=m[d.nmap];M.normalScale.set(d.ns,d.ns)}
  if(opts==='flute'){M.normalMap=m.n_flute;M.normalScale.set(1,1)}
  if(opts==='flute')M.map=m.flute;if(opts==='check')M.map=m.check;
  return matCache[k]=M}
// baked dark marble keeps its own colours unless the person picks another colour
export function itemMat(it){const d=MATS[it.m]||MATS.matte;if(d.baked&&(it.c==='#2b2624'||it.c==='#ffffff'))return mat(it.m,'#ffffff');return mat(it.m,it.c)}

export const FIX={
  gold:new THREE.MeshStandardMaterial({color:'#c9a45c',roughness:0.3,metalness:1}),
  black:new THREE.MeshStandardMaterial({color:'#1f1f1f',roughness:0.45,metalness:0.6}),
  chrome:new THREE.MeshStandardMaterial({color:'#dcdcdc',roughness:0.12,metalness:1}),
  white:new THREE.MeshStandardMaterial({color:'#f6f4f0',roughness:0.35}),
  linen:new THREE.MeshStandardMaterial({color:'#f3efe8',roughness:0.95}),
  quartz:new THREE.MeshStandardMaterial({color:'#f2eee8',roughness:0.25}),
  graphite:new THREE.MeshStandardMaterial({color:'#2a2a2c',roughness:0.3,metalness:0.3}),
  darkglass:new THREE.MeshPhysicalMaterial({color:'#3b3027',roughness:0.08,transparent:true,opacity:0.55,depthWrite:false}),
  glass:new THREE.MeshPhysicalMaterial({color:'#dfe9ea',roughness:0.04,transparent:true,opacity:0.2,depthWrite:false}),
  mirror:new THREE.MeshStandardMaterial({color:'#cfd6da',roughness:0.12,metalness:0.55}),
  screen:new THREE.MeshStandardMaterial({color:'#000',roughness:0.15,emissive:'#ffffff',emissiveIntensity:0.9}),
  warm:new THREE.MeshStandardMaterial({color:'#fff3dc',emissive:'#ffdca0',emissiveIntensity:1.6}),
  leaf:new THREE.MeshStandardMaterial({color:'#4c6a35',roughness:0.7,side:THREE.DoubleSide}),
  leaf2:new THREE.MeshStandardMaterial({color:'#6a8a42',roughness:0.7,side:THREE.DoubleSide}),
  pot:new THREE.MeshStandardMaterial({color:'#d9d1c6',roughness:0.8}),
  soil:new THREE.MeshStandardMaterial({color:'#3a2e25',roughness:1}),
  walnut:null,clothes:null,
};
FIX.walnut=mat('walnut','#5c4436');

// TV screen picture and artwork textures
export function screenTex(seed=1){const [c,g]=cv(512,288),r=rng(seed);const gr=g.createLinearGradient(0,0,512,288);gr.addColorStop(0,'#0d1424');gr.addColorStop(1,'#241018');g.fillStyle=gr;g.fillRect(0,0,512,288);
  for(let row=0;row<2;row++)for(let i=0;i<5;i++){g.fillStyle=`hsl(${Math.floor(r()*360)},35%,${30+r()*25}%)`;g.fillRect(30+i*92,120+row*80,80,60)}g.fillStyle='rgba(255,255,255,.85)';g.fillRect(30,50,150,14);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(30,74,230,8);return tex(c,1)}
export function artTex(style,color,seed){const W=512,Hh=640;const [c,g]=cv(W,Hh),r=rng(seed);
  if(style==='mural'){g.clearRect(0,0,W,Hh);
    // playful football + game controller line art (stylised, after the designer's mural)
    g.lineCap='round';g.lineJoin='round';
    g.strokeStyle='#2d5a3a';g.lineWidth=10;g.beginPath();g.moveTo(80,560);g.lineTo(440,560);g.stroke();
    g.fillStyle='#3f8a55';g.beginPath();g.ellipse(150,250,40,70,-.4,0,7);g.fill();
    g.fillStyle='#2b6a9a';g.beginPath();g.ellipse(150,360,30,55,.3,0,7);g.fill();
    g.strokeStyle='#d9a37a';g.lineWidth=22;g.beginPath();g.moveTo(150,400);g.lineTo(90,500);g.moveTo(160,400);g.lineTo(230,470);g.lineTo(280,520);g.stroke();
    g.beginPath();g.moveTo(120,220);g.lineTo(40,170);g.moveTo(180,230);g.lineTo(250,200);g.stroke();
    g.fillStyle='#d9a37a';g.beginPath();g.arc(170,150,34,0,7);g.fill();
    g.fillStyle='#f2efe9';g.strokeStyle='#333';g.lineWidth=5;g.beginPath();g.arc(310,535,24,0,7);g.fill();g.stroke();
    g.fillStyle='#e4e2ec';g.strokeStyle='#6b5ea0';g.lineWidth=8;g.beginPath();g.roundRect(360,330,140,80,40);g.fill();g.stroke();
    g.fillStyle='#d34a4a';g.beginPath();g.arc(470,360,10,0,7);g.fill();g.fillStyle='#3a8ad3';g.beginPath();g.arc(450,385,10,0,7);g.fill();
    g.strokeStyle='#333';g.lineWidth=6;g.beginPath();g.moveTo(430,330);g.bezierCurveTo(430,240,380,250,400,150);g.stroke();
    return tex(c,1)}
  const base=new THREE.Color(color);g.fillStyle='#efe9df';g.fillRect(0,0,W,Hh);
  if(style==='lines'){g.strokeStyle='#8a7a68';g.lineWidth=3;for(let i=0;i<14;i++){g.beginPath();g.ellipse(W/2,Hh/2,40+i*16,60+i*18,0,0,7);g.stroke()}return tex(c,1)}
  for(let i=0;i<9;i++){const col=base.clone().offsetHSL((r()-.5)*.06,(r()-.5)*.2,(r()-.5)*.35);g.fillStyle='#'+col.getHexString();g.globalAlpha=0.55+r()*0.4;g.beginPath();const x=r()*W,y=r()*Hh;g.moveTo(x,y);for(let k=0;k<5;k++)g.quadraticCurveTo(r()*W,r()*Hh,r()*W,r()*Hh);g.fill()}
  g.globalAlpha=0.8;g.strokeStyle='#2a221c';g.lineWidth=3;g.beginPath();g.moveTo(r()*W,0);g.bezierCurveTo(r()*W,Hh*.3,r()*W,Hh*.7,r()*W,Hh);g.stroke();g.globalAlpha=1;return tex(c,1)}
