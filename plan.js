// Floor plan and furnishing taken from the Gravity Architects "Rock Vera" design concept.
// Positions below are written in the designer layout coordinates (read off the top-view render),
// then fitted onto the REAL apartment walls from the architect DWG (03-Second Floor -F2-AR.dwg)
// by the piecewise mapping at the end of this file. x runs west to east, z north to south (as drawn).
export const H = 2.9; // assumed ceiling height

const D_ROOMS = [
  {id:'reception',name:'Reception',rects:[[4.0,0.4,14.8,8.7],[14.8,1.95,15.85,8.7]],floor:'beigeMarble',wall:'#ebe4da',refs:[5,13],view:[14.4,7.9,-62]},
  {id:'foyer',name:'Entrance',rects:[[15.85,1.95,18.6,5.3],[16.45,5.3,18.6,12.2]],floor:'beigeMarble',wall:'#ebe4da',refs:[],view:[17.4,11.6,0]},
  {id:'guestwc',name:'Guest toilet',rects:[[18.75,1.95,22.3,3.45]],floor:'lightOak',wall:'#8a6e5a',refs:[38],view:[19.1,2.7,90]},
  {id:'kitchen',name:'Family room & kitchen',rects:[[18.75,3.6,23.0,12.15]],floor:'greigeOak',wall:'#ddd3c7',refs:[43,49],view:[19.6,11.7,28]},
  {id:'hall',name:'Corridor',rects:[[8.1,8.85,16.45,10.45]],floor:'beigeMarble',wall:'#ebe4da',refs:[],view:[16.2,9.65,-90]},
  {id:'kids',name:'Kids bedroom',rects:[[0.0,8.85,5.1,15.05],[5.1,8.85,7.95,10.45]],floor:'lightOak',wall:'#e8d9cb',refs:[79,82],view:[4.7,10.0,-145]},
  {id:'master',name:'Master bedroom',rects:[[5.25,10.6,10.85,17.55]],floor:'greigeOak',wall:'#e9e3db',refs:[63,69],view:[9.9,11.2,-140]},
  {id:'dressing',name:'Dressing',rects:[[11.0,10.6,13.2,13.4]],floor:'greigeOak',wall:'#e9e3db',refs:[69],view:[11.4,13.1,20]},
  {id:'masterbath',name:'Master bathroom',rects:[[11.0,13.55,13.2,17.4]],floor:'beigeStone',wall:'#e6dccb',refs:[73],view:[12.0,13.9,180]},
  {id:'lobby',name:'Laundry nook',rects:[[13.35,10.6,16.35,12.2]],floor:'beigeMarble',wall:'#ebe4da',refs:[],view:[14.9,10.7,180]},
  {id:'bath',name:'Main bathroom',rects:[[13.35,12.35,16.35,16.3]],floor:'beigeStone',wall:'#e2d5c2',refs:[88],view:[14.85,12.7,180]},
  {id:'tvroom',name:'Living room',rects:[[16.5,12.35,23.0,17.55]],floor:'walnutGrey',wall:'#e3ddd5',refs:[55,58],view:[17.2,12.9,128]},
  {id:'terrace',name:'Terrace',rects:[[0.25,0.4,3.8,8.7]],floor:'terraceTile',wall:'#e6e1da',refs:[96],view:[3.3,7.6,-25]},
];

// Openings cut through walls. k: door | open | slide | win | high | rail. swing: which side a door leaf opens to.
const D_OPENINGS = [
  {k:'door',r:[16.75,1.4,17.75,2.0],swing:1,front:true}, // main entrance: position is a GUESS
  {k:'slide',r:[3.7,3.0,4.1,6.6]},
  {k:'door',r:[18.5,2.25,18.85,3.05],swing:1},
  {k:'door',r:[18.5,8.4,18.85,9.3],swing:1},
  {k:'door',r:[7.9,9.1,8.15,9.95],swing:-1},
  {k:'door',r:[9.25,10.4,10.15,10.65],swing:1},
  {k:'open',r:[10.8,11.4,11.05,12.3]},
  {k:'door',r:[11.6,13.35,12.4,13.6],swing:1},
  {k:'open',r:[14.25,10.4,15.6,10.65]},
  {k:'door',r:[14.45,12.15,15.25,12.4],swing:1},
  {k:'door',r:[16.75,12.15,17.65,12.4],swing:1},
  {k:'win',r:[-0.5,10.9,0.05,12.8]},
  {k:'win',r:[4.85,15.4,5.3,17.3]},
  {k:'high',r:[11.6,17.35,12.6,17.9]},
  {k:'high',r:[14.4,16.25,15.3,16.8]},
  {k:'win',r:[22.95,13.9,23.5,16.2]},
  {k:'win',r:[22.95,4.9,23.5,6.8]},
  {k:'win',r:[22.95,9.1,23.5,10.9]},
  {k:'high',r:[22.25,2.3,22.8,3.1]},
  {k:'rail',r:[-0.5,1.0,0.3,8.0]},
];

const face=(x,z,tx,tz)=>Math.round(Math.atan2(tx-x,tz-z)*180/Math.PI);
let n=0;
// I(type, style, name, room, x, z, rot, w, d, h, colour, material, extra)
const I=(t,s,nm,r,x,z,rot,w,d,h,c,m,ex={})=>({id:'d'+(++n),t,s,n:nm,r,x,z,rot,w,d,h,c,m,...ex});

const D_ITEMS = [
  // Reception: classic seating
  I('rug','rect','Grey rug (classic seating)','reception',7.15,3.15,0,3.4,2.9,0.01,'#bfb8ac','rug'),
  I('sofa','classic','Classic sofa','reception',7.08,1.5,0,2.6,0.95,0.98,'#e9e0d0','fabric',{trim:'#c9a45c',p:'#b0582f'}),
  I('armchair','classic','Classic armchair','reception',5.3,2.7,90,0.75,0.75,0.98,'#ece4d6','fabric'),
  I('armchair','classic','Classic armchair','reception',5.3,3.85,90,0.75,0.75,0.98,'#ece4d6','fabric'),
  I('armchair','classic','Classic armchair','reception',8.85,2.7,-90,0.75,0.75,0.98,'#ece4d6','fabric'),
  I('armchair','classic','Classic armchair','reception',8.85,3.85,-90,0.75,0.75,0.98,'#ece4d6','fabric'),
  I('table','organic','Black marble coffee table','reception',6.95,3.25,-12,1.4,0.8,0.38,'#2b2624','blackMarble'),
  I('table','organic','Wooden side table','reception',7.85,2.95,20,0.6,0.45,0.44,'#a8764a','lightWood'),
  // Reception: modern seating
  I('rug','rect','Beige rug (modern seating)','reception',11.6,3.05,0,3.3,2.8,0.01,'#cdc4b4','rug'),
  I('sofa','modern','Cream sofa','reception',11.5,1.5,0,2.6,0.95,0.85,'#e4dccd','fabric',{p:'#b0582f'}),
  I('sofa','modern','Cream loveseat','reception',9.8,3.1,90,1.7,0.88,0.85,'#e8e0d2','fabric',{p:'#5d6b3c'}),
  I('table','nest','Round nesting coffee tables','reception',11.6,3.2,0,1.15,1.15,0.42,'#4a3a2e','walnut'),
  I('armchair','shell','Burgundy accent chair','reception',13.45,2.75,-125,0.8,0.8,0.9,'#6e2a26','velvet'),
  I('table','round','Black side table','reception',9.95,1.55,0,0.45,0.45,0.55,'#2b2b2b','metal'),
  I('table','round','Black side table','reception',13.15,1.55,0,0.45,0.45,0.55,'#2b2b2b','metal'),
  // Reception: dining
  I('table','oval','Black marble dining table','reception',12.3,6.6,0,3.1,1.15,0.76,'#2b2624','blackMarble'),
  ...[11.15,11.9,12.7,13.45].map(x=>I('chair','dining','Cream dining chair','reception',x,5.72,0,0.5,0.52,0.86,'#efe7da','boucle')),
  ...[11.15,11.9,12.7,13.45].map(x=>I('chair','dining','Cream dining chair','reception',x,7.48,180,0.5,0.52,0.86,'#efe7da','boucle')),
  I('chair','dining','Burgundy dining chair','reception',10.4,6.6,90,0.55,0.55,0.86,'#6e2a26','velvet'),
  I('chair','dining','Burgundy dining chair','reception',14.2,6.6,-90,0.55,0.55,0.86,'#6e2a26','velvet'),
  I('light','pendant','Dining pendant','reception',12.3,6.6,0,1.8,0.3,2.05,'#e9d7b0','gold'),
  I('cabinet','fluted','Fluted sideboard','reception',12.3,8.46,180,2.6,0.45,0.5,'#5a4638','walnut'),
  I('shelf','open','Wooden display shelving','reception',15.6,7.35,-90,1.6,0.5,2.45,'#5c4436','walnut'),
  // Reception: TV wall (south)
  I('panel','flat','TV feature wall','reception',8.2,8.7,180,3.6,0.03,2.7,'#e3dbcf','matte',{y:0,glow:1}),
  I('cabinet','console','Marble TV console','reception',8.2,8.43,180,3.0,0.45,0.42,'#2b2624','blackMarble'),
  I('tv','wall','TV','reception',8.2,8.67,180,1.65,0.04,0.95,'#111111','lacquer',{y:1.3}),
  I('panel','drop','Wood arch panel','reception',6.0,8.7,180,0.85,0.04,1.75,'#5c4436','walnut',{y:1.15}),
  I('panel','drop','Wood arch panel','reception',10.45,8.7,180,0.85,0.04,1.75,'#5c4436','walnut',{y:1.15}),
  I('panel','drop','Wood arch panel','reception',9.4,0.4,0,1.0,0.04,1.8,'#5c4436','walnut',{y:1.1}),
  I('panel','drop','Wood arch panel','reception',4.0,0.95,90,0.7,0.04,1.6,'#5c4436','walnut',{y:1.3}),
  I('curtain','sheer','Curtain','reception',4.0,2.55,90,0.8,0.12,2.85,'#ddd3c4','fabric'),
  I('curtain','sheer','Curtain','reception',4.0,7.05,90,0.8,0.12,2.85,'#ddd3c4','fabric'),
  I('ac','wall','Air conditioner','reception',4.0,1.6,90,0.9,0.22,0.3,'#f4f2ee','matte',{y:2.35}),
  I('ac','wall','Air conditioner','reception',4.0,7.95,90,0.9,0.22,0.3,'#f4f2ee','matte',{y:2.35}),
  I('plant','leafy','Plant','reception',4.6,1.25,0,0.7,0.7,1.35,'#4f6b3a','plant'),
  I('plant','palm','Plant','reception',4.65,8.0,0,0.9,0.9,1.6,'#4f6b3a','plant'),
  I('plant','leafy','Plant','reception',14.3,1.2,0,0.6,0.6,1.2,'#4f6b3a','plant'),
  I('cabinet','console','Entrance console','reception',15.3,2.15,0,1.4,0.38,0.8,'#5a4638','walnut'),
  I('mirror','tall','Entrance mirror','reception',15.3,1.95,0,1.0,0.03,1.6,'#c9a45c','gold',{y:0.95}),
  // Entrance
  I('wardrobe','solid','Shoe & coat cabinet','foyer',18.32,6.2,-90,3.6,0.55,2.6,'#e5ded3','matte'),
  I('art','abstract','Artwork','foyer',16.45,11.3,90,0.9,0.03,1.2,'#b4653a','matte',{y:1.0}),
  I('plant','leafy','Plant','foyer',17.0,2.4,0,0.6,0.6,1.1,'#4f6b3a','plant'),
  // Guest toilet
  I('toilet','wall','Wall-hung toilet','guestwc',22.0,2.7,-90,0.38,0.55,0.4,'#f4f2ee','lacquer'),
  I('vanity','float','Floating vanity','guestwc',20.9,3.2,180,0.8,0.45,0.85,'#7a5d48','walnut'),
  I('mirror','tall','Mirror','guestwc',20.9,3.45,180,0.7,0.03,0.9,'#2b2b2b','metal',{y:1.1}),
  I('art','lines','Artwork','guestwc',21.0,1.95,0,0.6,0.03,0.8,'#d9cdbb','matte',{y:1.2}),
  // Family room & kitchen
  I('kitchen','fridge','Side-by-side fridge','kitchen',19.08,5.0,90,0.95,0.66,2.1,'#b8b8b8','steel'),
  I('kitchen','oven','Oven tower','kitchen',19.08,6.05,90,0.65,0.66,2.3,'#d8cfc2','lacquer'),
  I('kitchen','pantry','Tall pantry','kitchen',19.08,6.85,90,0.9,0.66,2.3,'#cbbfae','matte'),
  I('kitchen','base','Counter with hob','kitchen',21.3,3.9,0,3.4,0.6,0.9,'#efe8dc','lacquer',{hob:1}),
  I('kitchen','base','Counter with sink','kitchen',22.7,5.85,-90,2.9,0.6,0.9,'#efe8dc','lacquer',{sink:1}),
  I('kitchen','upper','Upper cabinets','kitchen',21.1,3.6,0,2.6,0.35,0.75,'#8a7766','walnut',{y:1.5}),
  I('kitchen','base','Breakfast peninsula','kitchen',21.6,7.7,180,1.6,0.6,0.9,'#efe8dc','lacquer'),
  I('table','rect','Bar table','kitchen',21.35,8.7,90,1.3,0.7,0.9,'#cbb59a','lightWood'),
  I('chair','stool','Bar stool','kitchen',20.8,8.35,90,0.45,0.45,0.9,'#8a5a3c','leather'),
  I('chair','stool','Bar stool','kitchen',20.8,9.05,90,0.45,0.45,0.9,'#8a5a3c','leather'),
  I('light','pendant','Pendant lights','kitchen',21.35,8.7,90,1.0,0.3,2.1,'#efe0c0','gold'),
  I('rug','rect','Patterned rug','kitchen',20.9,10.15,0,2.6,2.3,0.01,'#d8c8ae','rug'),
  I('sofa','modern','Grey sofa','kitchen',22.45,10.1,-90,2.0,0.9,0.82,'#a59d92','fabric',{p:'#a46a3e'}),
  I('armchair','lounge','Grey lounge chair','kitchen',19.55,10.1,90,0.8,0.8,0.8,'#8f8b86','fabric'),
  I('table','rect','Wood coffee table','kitchen',21.0,10.15,90,0.95,0.65,0.38,'#cdb99f','lightWood'),
  I('cabinet','fluted','TV unit','kitchen',20.9,11.95,180,1.8,0.4,0.5,'#cbbba6','lightWood'),
  I('tv','wall','TV','kitchen',20.9,12.15,180,1.3,0.04,0.75,'#111111','lacquer',{y:1.15}),
  I('art','abstract','Artwork','kitchen',18.75,10.6,90,0.8,0.03,1.1,'#b5652d','matte',{y:1.2}),
  I('ac','wall','Air conditioner','kitchen',22.3,12.15,180,0.9,0.22,0.3,'#f4f2ee','matte',{y:2.35}),
  // Corridor
  I('art','abstract','Artwork','hall',12.0,8.85,0,0.8,0.03,1.1,'#3f5a7a','matte',{y:1.25}),
  // Kids bedroom
  I('wardrobe','solid','Wardrobe','kids',2.6,9.16,0,2.8,0.6,2.5,'#ece5da','matte'),
  I('rug','round','Round rug','kids',2.9,12.6,0,2.4,2.4,0.01,'#e3dbd0','rug'),
  I('desk','study','Study desk','kids',0.35,12.5,90,3.6,0.6,0.75,'#c9ab88','lightWood'),
  I('chair','desk','Desk chair','kids',1.0,11.45,-90,0.5,0.5,0.8,'#efe9df','boucle'),
  I('chair','desk','Desk chair','kids',1.0,13.5,-90,0.5,0.5,0.8,'#efe9df','boucle'),
  I('bed','single','Single bed','kids',4.0,11.7,-90,1.1,2.1,1.05,'#efe9e0','fabric',{frame:'#cfc6ba',throw:'#8c8076'}),
  I('bed','single','Single bed','kids',4.0,13.5,-90,1.1,2.1,1.05,'#efe9e0','fabric',{frame:'#cfc6ba',throw:'#8c8076'}),
  I('cabinet','night','Nightstand','kids',4.87,12.6,-90,0.45,0.4,0.5,'#cdb79c','lightWood'),
  I('art','mural','Football & game wall mural','kids',5.1,12.6,-90,3.0,0.01,1.2,'#4f8a5b','matte',{y:1.55}),
  I('ac','wall','Air conditioner','kids',2.5,15.05,180,0.9,0.22,0.3,'#f4f2ee','matte',{y:2.35}),
  // Master bedroom
  I('wardrobe','glass','Glass-front wardrobe','master',7.15,10.92,0,3.7,0.62,2.6,'#4a3b30','walnut'),
  I('panel','slats','Wood headboard wall','master',5.25,13.7,90,3.4,0.04,2.8,'#5c4436','walnut',{y:0}),
  I('rug','rect','Bedroom rug','master',7.9,13.7,0,3.2,3.6,0.01,'#e3d8c6','rug'),
  I('bed','double','King bed','master',6.55,13.7,90,1.9,2.2,1.25,'#ece6dc','fabric',{frame:'#d5cbbd',throw:'#6b5242'}),
  I('cabinet','night','Nightstand','master',5.55,12.3,90,0.5,0.45,0.55,'#6b5242','walnut'),
  I('cabinet','night','Nightstand','master',5.55,15.1,90,0.5,0.45,0.55,'#6b5242','walnut'),
  I('light','table','Table lamp','master',5.55,12.3,0,0.3,0.3,0.5,'#efe6d6','fabric',{y:0.55}),
  I('light','table','Table lamp','master',5.55,15.1,0,0.3,0.3,0.5,'#efe6d6','fabric',{y:0.55}),
  I('armchair','tub','Boucle lounge chair','master',7.35,16.05,150,0.82,0.82,0.75,'#eee8de','boucle'),
  I('armchair','tub','Boucle lounge chair','master',8.8,16.05,-150,0.82,0.82,0.75,'#eee8de','boucle'),
  I('table','round','Round side table','master',8.07,16.25,0,0.5,0.5,0.45,'#e8e2d8','whiteMarble'),
  I('cabinet','dresser','Long dresser desk','master',10.6,14.8,-90,3.2,0.45,0.75,'#6b5242','walnut'),
  I('art','abstract','Artwork','master',10.85,14.8,-90,1.0,0.03,1.3,'#8a7a68','matte',{y:1.15}),
  I('curtain','sheer','Curtain','master',5.25,16.35,90,2.2,0.12,2.85,'#9a8a78','fabric'),
  I('ac','wall','Air conditioner','master',8.0,17.55,180,0.9,0.22,0.3,'#f4f2ee','matte',{y:2.35}),
  // Dressing
  I('wardrobe','glass','Glass wardrobe','dressing',12.88,12.0,-90,2.6,0.62,2.6,'#4a3b30','walnut'),
  I('wardrobe','glass','Glass wardrobe','dressing',11.85,10.92,0,1.6,0.62,2.6,'#4a3b30','walnut'),
  // Master bathroom
  I('vanity','float','Floating vanity','masterbath',12.95,14.6,-90,1.2,0.5,0.85,'#5a4a3e','walnut'),
  I('mirror','lit','Backlit mirror','masterbath',13.2,14.6,-90,1.0,0.03,0.9,'#2b2b2b','metal',{y:1.1}),
  I('toilet','wall','Wall-hung toilet','masterbath',11.28,15.2,90,0.38,0.55,0.4,'#f4f2ee','lacquer'),
  I('shower','glass','Shower glass','masterbath',11.7,15.9,0,1.4,0.02,2.0,'#1e1e1e','metal'),
  // Laundry nook
  I('kitchen','washer','Washing machine','lobby',13.66,11.0,90,0.6,0.6,0.85,'#f4f2ee','lacquer'),
  I('wardrobe','solid','Tall cabinet','lobby',13.66,11.75,90,0.9,0.6,2.4,'#6b5242','walnut'),
  I('wardrobe','solid','Tall cabinet','lobby',16.07,11.4,-90,1.4,0.55,2.4,'#6b5242','walnut'),
  // Main bathroom
  I('vanity','double','Double vanity','bath',16.1,13.9,-90,1.6,0.5,0.85,'#4e3f35','walnut'),
  I('mirror','lit','Backlit mirror','bath',16.35,13.9,-90,1.4,0.03,0.9,'#2b2b2b','metal',{y:1.1}),
  I('toilet','wall','Wall-hung toilet','bath',13.63,13.95,90,0.38,0.55,0.4,'#f4f2ee','lacquer'),
  I('shower','glass','Shower glass','bath',14.35,14.75,0,2.0,0.02,2.0,'#1e1e1e','metal'),
  // Living room (TV room)
  I('panel','flat','Backlit TV wall','tvroom',20.6,12.35,0,3.8,0.03,2.6,'#ebe5dc','matte',{y:0,glow:1}),
  I('cabinet','float','Floating TV unit','tvroom',20.6,12.62,0,3.0,0.45,0.32,'#6b5242','walnut',{y:0.3}),
  I('tv','wall','TV','tvroom',20.3,12.39,0,1.9,0.04,1.1,'#111111','lacquer',{y:1.3}),
  I('rug','rect','Living room rug','tvroom',19.9,15.1,0,2.9,3.0,0.01,'#e6dfd3','rug'),
  I('sofa','sectional','Sectional sofa','tvroom',20.25,16.2,180,3.6,0.95,0.8,'#a39885','fabric',{chaise:-1,cd:1.9,p:'#8a5a33'}),
  I('armchair','tub','Mustard round armchair','tvroom',18.3,15.1,90,0.85,0.85,0.75,'#9a6a2e','velvet'),
  I('table','oval','Oval coffee table','tvroom',20.0,15.0,0,1.5,0.85,0.36,'#ebe2d2','whiteMarble'),
  I('table','pouf','Houndstooth pouf','tvroom',20.05,14.3,0,0.55,0.55,0.42,'#3a3a3a','fabric'),
  I('table','round','Side table','tvroom',18.1,16.3,0,0.55,0.55,0.55,'#d9cfc0','lightWood'),
  I('art','abstract','Artwork','tvroom',19.9,17.55,180,1.6,0.03,1.1,'#6b4a3a','matte',{y:1.15}),
  I('curtain','sheer','Curtain','tvroom',23.0,15.05,-90,2.6,0.12,2.85,'#8d7f70','fabric'),
  I('plant','pampas','Pampas vase','tvroom',17.0,16.95,0,0.4,0.4,1.1,'#d8c3a0','plant'),
  I('ac','wall','Air conditioner','tvroom',22.0,17.55,180,0.9,0.22,0.3,'#f4f2ee','matte',{y:2.35}),
  // Terrace
  I('planter','box','Planter with greenery','terrace',2.0,0.75,0,3.2,0.6,0.55,'#d8d0c4','matte'),
  I('table','bistro','Glass bistro table','terrace',2.85,3.05,0,0.75,0.75,0.74,'#cfd8d6','glass'),
  ...[[2.3,2.5],[3.4,2.5],[2.3,3.6],[3.4,3.6]].map(([x,z])=>I('chair','bistro','Bistro chair','terrace',x,z,face(x,z,2.85,3.05),0.48,0.48,0.85,'#ece6dc','fabric')),
  I('sofa','outdoor','Outdoor sofa','terrace',2.1,8.2,180,2.8,0.8,0.75,'#e9e2d6','fabric',{p:'#7a8a5a'}),
  I('table','rect','Outdoor coffee table','terrace',2.1,7.3,0,1.0,0.6,0.38,'#a07850','lightWood'),
  I('light','lantern','Lantern','terrace',2.1,5.0,0,0.35,0.35,2.1,'#efe4cf','fabric'),
  I('plant','leafy','Plant','terrace',0.75,7.9,0,0.7,0.7,1.1,'#4f6b3a','plant'),
  I('plant','palm','Plant','terrace',3.3,1.5,0,0.8,0.8,1.5,'#4f6b3a','plant'),
];

// ---------- fit the designer layout onto the real apartment (architect DWG, metres) ----------
// Control points: designer coordinate -> real coordinate, taken at walls that appear in both plans.
const XP=[[0,0.55],[3.8,3.14],[4.0,3.26],[14.8,11.11],[15.85,11.86],[18.6,13.48],[18.75,13.6],[23.0,17.14]];
const ZP=[[0.4,1.38],[1.95,2.65],[3.6,3.65],[8.7,6.81],[8.85,6.93],[10.45,8.03],[10.6,8.15],[17.55,12.03]];
const pl=(P,v,a=0,b=1)=>{let i=0;while(i<P.length-2&&v>P[i+1][a])i++;const[p,q]=[P[i],P[i+1]];return p[b]+(v-p[a])*(q[b]-p[b])/(q[a]-p[a])};
const slope=(P,v)=>{let i=0;while(i<P.length-2&&v>P[i+1][0])i++;return(P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0])};
export const toRealX=v=>pl(XP,v),toRealZ=v=>pl(ZP,v),toDesignX=v=>pl(XP,v,1,0),toDesignZ=v=>pl(ZP,v,1,0);
const r2=v=>Math.round(v*1000)/1000;
// Furniture sizes were partly read off the render too, so big pieces shrink a little with the room (half the room's shrink);
// chairs, toilets, lamps, plants keep their size; beds never go below standard mattress sizes.
const KEEP=new Set(['chair','toilet','light','plant','ac','planter']);
export function fitItem(o){const sx=slope(XP,o.x),sz=slope(ZP,o.z);const it={...o,x:r2(toRealX(o.x)),z:r2(toRealZ(o.z))};
  if(!KEEP.has(o.t)&&Math.max(o.w,o.d)>0.7){const side=Math.abs(Math.sin((o.rot||0)*Math.PI/180))>0.7;const fx=0.5+0.5*sx,fz=0.5+0.5*sz;
    it.w=r2(o.w*(side?fz:fx));it.d=r2(o.d*(side?fx:fz));}
  if(o.t==='bed'){const min=o.s==='single'?[0.95,2.05]:[1.85,2.1];it.w=Math.max(it.w,min[0]);it.d=Math.max(it.d,min[1])}
  return it}
const fitRect=([x0,z0,x1,z1])=>[r2(toRealX(x0)),r2(toRealZ(z0)),r2(toRealX(x1)),r2(toRealZ(z1))];
// start views re-picked where the fitted room got too tight for the old one
const VIEW={kids:[3.75,7.3,-135],master:[7.55,11.7,-62]};
export const ROOMS=D_ROOMS.map(R=>({...R,rects:R.rects.map(fitRect),view:VIEW[R.id]||[r2(toRealX(R.view[0])),r2(toRealZ(R.view[1])),R.view[2]]}));
// doors keep a real 0.85 m clear width
export const OPENINGS=D_OPENINGS.map(o=>{const r=fitRect(o.r);if(o.k==='door'){const along=(r[2]-r[0])>(r[3]-r[1])?0:1;const c=(r[along]+r[along+2])/2;if(r[along+2]-r[along]<0.85){r[along]=r2(c-0.425);r[along+2]=r2(c+0.425)}}return{...o,r}});
export const ITEMS=D_ITEMS.map(fitItem);
export const LAYOUT_VERSION=2;

// ---------- alternative layouts for the family room & kitchen (real coordinates, metres) ----------
// The room is 3.54 m wide (x 13.60 to 17.14) and 5.37 m long (z 3.65 to 9.015).
// Door from the entrance on the west wall (z 6.51 to 7.36); windows on the east wall (z 4.46 to 5.63 and 7.10 to 8.32).
// Every layout keeps a full kitchen, then fits a small dining area and a small living area in the rest of the room,
// with at least 80 cm to walk in from the door. The air conditioner stays on the south wall.
const K={x0:13.6,x1:17.14,z0:3.65,z1:9.015};
let an=0;const A=(t,s,nm,x,z,rot,w,d,h,c,m,ex={})=>({id:'alt'+(++an),t,s,n:nm,r:'kitchen',x:r2(x),z:r2(z),rot,w,d,h,c,m,...ex});
const keepAC=()=>A('ac','wall','Air conditioner',16.557,K.z1,180,0.9,0.22,0.3,'#f4f2ee','matte');
const curtains=()=>[A('curtain','sheer','Sheer curtain',K.x1,5.045,-90,1.5,0.1,2.6,'#e9e1d4','fabric'),A('curtain','sheer','Sheer curtain',K.x1,7.71,-90,1.5,0.1,2.6,'#e9e1d4','fabric')];
const LAC='#efe8dc',WAL='#5c4436';
// L-shaped kitchen: tall fridge, oven and pantry on the wall to the entrance, counters with hob and sink along the wall to the guest toilet
const kitchenL=()=>[
  A('kitchen','fridge','Fridge',13.9,4.04,90,0.77,0.6,2.1,'#b8b8b8','steel'),
  A('kitchen','oven','Oven tower',13.9,4.755,90,0.65,0.6,2.3,'#d8cfc2','lacquer'),
  A('kitchen','pantry','Tall pantry',13.9,5.44,90,0.72,0.6,2.3,'#cbbfae','matte'),
  A('kitchen','base','Counter with hob',14.9,3.95,0,1.4,0.6,0.9,LAC,'lacquer',{hob:1}),
  A('kitchen','base','Counter with sink',16.37,3.95,0,1.54,0.6,0.9,LAC,'lacquer',{sink:1}),
  A('kitchen','upper','Upper cabinets',15.67,K.z0,0,2.94,0.35,0.75,'#8a7766','walnut')];
export const ALTS={kitchen:[
  {id:'A',name:'L-kitchen, table for 4 and window sofa',
   desc:'An L-shaped kitchen along the two inner walls. A table for 4 stands in the middle of the room, and the sofa sits under the second window facing a TV on the wall beside the door.',
   items:[...kitchenL(),
    A('table','rect','Dining table',15.75,6.0,0,1.4,0.8,0.76,WAL,'walnut'),
    ...[15.4,16.1].flatMap(x=>[A('chair','dining','Dining chair',x,5.35,0,0.48,0.52,0.86,'#e4dccd','boucle'),A('chair','dining','Dining chair',x,6.65,180,0.48,0.52,0.86,'#e4dccd','boucle')]),
    A('light','pendant','Pendant lights',15.75,6.0,0,1.0,0.3,2.1,'#efe0c0','gold'),
    A('rug','rect','Lounge rug',15.55,8.15,0,2.0,1.5,0.01,'#d8c8ae','rug'),
    A('sofa','modern','Sofa under the window',16.69,8.05,-90,1.9,0.88,0.82,'#a59d92','fabric',{p:'#b0582f'}),
    A('table','round','Round coffee table',15.5,8.1,0,0.7,0.7,0.42,'#e8e2d8','whiteMarble'),
    A('cabinet','float','Floating TV shelf',K.x0+0.2,8.2,90,1.3,0.35,0.35,WAL,'walnut'),
    A('tv','wall','TV',K.x0,8.2,90,1.1,0.03,0.66,'#111111','lacquer'),
    A('plant','pampas','Pampas vase',14.0,8.75,0,0.4,0.4,1.1,'#d9c6a5','plant'),
    ...curtains(),keepAC()]},
  {id:'B',name:'L-kitchen, window banquette and TV lounge',
   desc:'The same L-shaped kitchen. A built-in bench under the first window and two chairs seat 4, and a sofa faces a TV wall at the far end of the room.',
   items:[...kitchenL(),
    A('sofa','modern','Window banquette',16.86,5.6,-90,1.5,0.56,0.85,'#8a5a3c','leather',{p:'#d8ccb8'}),
    A('table','rect','Dining table',16.1,5.6,90,1.2,0.75,0.76,'#e8e2d8','whiteMarble'),
    ...[5.3,5.9].map(z=>A('chair','dining','Dining chair',15.45,z,90,0.48,0.52,0.86,'#6e2a26','velvet')),
    A('light','pendant','Pendant light',16.1,5.6,90,0.9,0.3,2.1,'#efe0c0','gold'),
    A('rug','rect','Lounge rug',15.55,8.1,0,2.2,1.4,0.01,'#cfc4b4','rug'),
    A('sofa','modern','3-seat sofa',15.55,7.4,0,2.0,0.85,0.82,'#cbbfae','fabric',{p:'#a46a3e'}),
    A('table','round','Side table',16.83,7.45,0,0.45,0.45,0.55,'#2b2b2b','metal'),
    A('table','pouf','Pouf',15.55,8.2,0,0.5,0.5,0.4,'#e9e0d0','boucle'),
    A('cabinet','fluted','TV unit',15.55,K.z1-0.2,180,1.6,0.4,0.5,'#cbbba6','lightWood'),
    A('tv','wall','TV',15.55,K.z1,180,1.1,0.03,0.66,'#111111','lacquer'),
    ...curtains(),keepAC()]},
  {id:'C',name:'Galley kitchen, round table and L-sofa',
   desc:'The kitchen runs along the wall to the entrance, with a short prep counter by the guest toilet. A round table for 4 sits by the first window, and an L-shaped sofa faces a media wall at the far end.',
   items:[
    A('kitchen','fridge','Fridge',13.9,4.04,90,0.77,0.6,2.1,'#b8b8b8','steel'),
    A('kitchen','oven','Oven tower',13.9,4.755,90,0.65,0.6,2.3,'#d8cfc2','lacquer'),
    A('kitchen','base','Counter with hob',13.9,5.43,90,0.7,0.6,0.9,LAC,'lacquer',{hob:1}),
    A('kitchen','base','Counter with sink',13.9,6.13,90,0.7,0.6,0.9,LAC,'lacquer',{sink:1}),
    A('kitchen','upper','Upper cabinets',K.x0,5.78,90,1.4,0.35,0.75,'#8a7766','walnut'),
    A('kitchen','base','Prep counter',14.8,3.95,0,1.2,0.6,0.9,LAC,'lacquer'),
    A('kitchen','upper','Upper cabinets',14.8,K.z0,0,1.2,0.35,0.75,'#8a7766','walnut'),
    A('table','round','Round dining table',15.9,5.1,0,0.9,0.9,0.76,'#e8e2d8','whiteMarble'),
    A('chair','dining','Dining chair',15.9,4.45,0,0.46,0.5,0.86,'#d9cdb9','boucle'),
    A('chair','dining','Dining chair',15.9,5.75,180,0.46,0.5,0.86,'#d9cdb9','boucle'),
    A('chair','dining','Dining chair',15.27,5.1,90,0.46,0.5,0.86,'#d9cdb9','boucle'),
    A('chair','dining','Dining chair',16.53,5.1,-90,0.46,0.5,0.86,'#d9cdb9','boucle'),
    A('light','pendant','Pendant light',15.9,5.1,0,0.5,0.5,2.1,'#efe0c0','gold'),
    A('rug','round','Round rug',15.6,7.95,0,1.8,1.8,0.01,'#d8c8ae','rug'),
    A('sofa','sectional','L-shaped sofa',15.6,7.15,0,2.4,0.9,0.8,'#cbbfae','fabric',{chaise:1,cd:1.4,p:'#5d6b3c'}),
    A('table','pouf','Pouf table',15.2,8.15,0,0.5,0.5,0.4,'#e9e0d0','boucle'),
    A('panel','slats','Media wall',15.37,K.z1,180,2.6,0.04,2.4,WAL,'walnut'),
    A('cabinet','float','Floating media shelf',15.37,K.z1-0.2,180,1.8,0.35,0.35,'#2b2624','lacquer'),
    A('tv','wall','TV',15.37,K.z1-0.05,180,1.1,0.03,0.66,'#111111','lacquer'),
    ...curtains(),keepAC()]},
]};
