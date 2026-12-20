/* Treasures of the Nile: the 3D village. Where it sits, how its 24 plots are laid out, and what each style of building
   looks like. The engine (engine/village3d.js) handles ruins, scaffolding, rising, gold, people, smoke and dusk,
   so another theme pack only needs its own version of this file (a fortress keep, barracks, forge and so on).

   Every building is made of parts that each use one material slot:
   0 main walls · 1 trim (turns gold when fully restored) · 2 paint · 3 dark doorways · 4 windows (glow at night)
   5 wood · 6 water · 7 cloth · 8 fire · 9 leaves · 10 pottery. Units: a plot is about 14 across; y is up, the front faces +z. */
(function(){
const THEME_VILLAGE={
 name:'Nile Village',
 level:6,          // the village terrace sits beside this level of the journey
 fromRiver:50,     // how far past the river's edge its centre is (the docks reach the water)
 radius:90,
 height:3.5,       // terrace height above the river
 // where each building stands, as [x, z] from the village centre; the river is toward -x (or +x, mirrored)
 plots:[[-50,0],[-19,-13],[-19,13],[0,-23],[0,23],[19,-13],[19,13],
  [-44,-32],[-24,-50],[0,-58],[24,-50],[44,-34],[56,-12],[58,12],[46,34],[26,52],[0,60],[-24,52],[-44,34],
  [40,-70],[40,70],[66,-34],[72,0],[64,34]],
 slots:{main:0xe0c290,trim:0xd9b77e,paint:0x1d4f9a,dark:0x2a1a0c,glass:0x3a2a18,wood:0x8a5a2a,water:0x3f9fe0,cloth:0xe0342b,fire:0xffa030,leaf:0x4f8a34,pot:0xb8643a},
 // which wall surface each style of building has: 0 mudbrick, 1 cut stone, 2 plaster (see THEME_MAP.surfaces)
 wallTex:{house:2,granary:0,dock:0,tower:0,market:2,well:1,columns:1,obelisk:1,pyramid:1,sphinx:1,temple:1},
 cloths:[0xe0342b,0x2f6fd6,0xe9b949,0x2aa198,0xf6f0e0],
 // villagers: men in white kilts (many bare-chested), women in long dresses, broad collars, and what they carry
 people:{skin:[0xc98a4a,0xa8692a,0x8a5420,0xb57a40],cloth:[0xfff8e6,0xf0e6cc,0x2f6fd6,0xe0342b,0x2aa198,0xe9b949,0x9a4ac0],
  hair:[0x141010,0x1e1612,0x2a1a10],accent:[0xe9b949,0x2f6fd6,0x2aa198,0xe0342b],kilt:0xfbf6ea,props:{jar:0xb8643a,basket:0xc8a060,sack:0xe8dcc0,tool:0x7a4a1a}},
 // life around the village: fields of ripe barley and green flax, a goat pen, oxen at the plough, donkeys by the market
 life:{fields:{angles:[-50,-25,0,25,50],r:101,w:17,d:11,soil:0x6b4a2a,crops:[0xd8b04a,0x86b03c,0xc9a640]},pen:{at:[-6,80],w:16,d:11},
  // lifelike goats, oxen and donkeys (engine/beasts3d.js)
  animals:{goat:{n:9,col:[0xe8e0d0,0x5a4030,0x2a2420,0xb08860],hair:[0xd8d0c0,0x3a2a20,0x1c1814,0x8a6a48],hornCol:0x8a7a60,sc:[1,1,1],plan:'goat',sp:1.1,home:'pen'},
   ox:{n:3,col:[0x9a6038,0xe0d2b8,0x6a4026],hair:[0x3a2418,0xb8a890,0x2a1810],sc:[1,1,1],plan:'ox',sp:0.9,home:'plough'},
   donkey:{n:3,col:[0x8a837c,0x6e6660,0x9a8f84],hair:[0x3a3430,0x2a2420,0x4a4038],sc:[1,1,1],plan:'donkey',horns:0,sp:1.2,home:'market'}},
  props:{pot:0xb8643a,sack:0xe2d6b8,crate:0x9a6a3a,basket:0xc8a060,wood:0x7a5230}},
 // what people do at each kind of building once it stands: home, store, load (docks), water, trade, pray
 jobs:{house:'home',granary:'store',dock:'load',well:'water',market:'trade',temple:'pray',obelisk:'pray',sphinx:'pray',pyramid:'pray',columns:'trade',tower:'home'},
 // a day goes by in a couple of minutes: noon, golden hour, dusk (lamps come on), night, dawn
 dayLength:320,
 sky:{day:[0x8fc4ff,0xfde6c0],dusk:[0x4a4a9a,0xff8a4a],night:[0x081030,0x24305a]},
 sun:{day:0xfff0d0,dusk:0xff8a4a,night:0x8090ff},

 styles(k){const T=k.THREE,P=k.part,box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=16)=>new T.CylinderGeometry(a,b,h,n),
  dome=r=>new T.SphereGeometry(r,16,8,0,Math.PI*2,0,Math.PI/2),cone=(r,h,n=4)=>new T.ConeGeometry(r,h,n),Y=Math.PI/4;
  const palm=(x,z,h=7)=>[P(cyl(0.2,0.35,h,6),5,[x,h/2,z]),...[0.3,0.6,0.85].map(f=>P(new T.TorusGeometry(0.3-f*0.08,0.06,4,8),5,[x,h*f,z],[Math.PI/2,0,0])),
   ...Array.from({length:7},(_,i)=>P(new T.SphereGeometry(1,8,4),9,[x+Math.sin(i*0.9)*1.6,h+0.1-(i%2)*0.3,z+Math.cos(i*0.9)*1.6],[0,i*0.9,0.55],[1.9,0.22,0.6])),
   P(new T.SphereGeometry(0.35,6,4),5,[x,h-0.1,z])];
  // the small things that make a place look lived in
  const steps=(x,z,w,n,dx,dz,sh=0.5)=>Array.from({length:n},(_,i)=>P(box(Math.abs(dz)?w:1,(i+1)*sh,Math.abs(dx)?w:1),0,[x+dx*i,(i+1)*sh/2,z+dz*i])),
   awning=(x,y,z,w,d,tilt=0.18)=>[...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>P(cyl(0.1,0.1,2.6,5),5,[x+a*(w/2-0.2),y+1.3,z+b*(d/2-0.2)])),
     P(box(w+0.4,0.12,d+0.4),7,[x,y+2.7,z],[tilt,0,0]),...Array.from({length:Math.round(w)},(_,i)=>P(box(0.3,0.5,0.06),7,[x-w/2+0.5+i,y+2.35,z+d/2+0.2]))],
   jar=(x,z,s=1)=>[P(new T.SphereGeometry(0.45*s,10,8),10,[x,0.5*s,z],[0,0,0],[1,1.25,1]),P(cyl(0.2*s,0.28*s,0.4*s,8),10,[x,1.15*s,z]),P(new T.TorusGeometry(0.22*s,0.05*s,4,10),10,[x,1.36*s,z],[Math.PI/2,0,0])],
   sack=(x,z,y=0)=>P(new T.SphereGeometry(0.6,8,6),0,[x,y+0.45,z],[0,x,0.2],[1,0.8,0.85]),
   crate=(x,z,y=0,s=1.1)=>[P(box(s,s,s),5,[x,y+s/2,z],[0,x*0.7,0]),P(box(s*1.04,0.12,s*1.04),3,[x,y+s*0.75,z],[0,x*0.7,0])],
   flag=(x,z,h=9)=>[P(cyl(0.1,0.12,h,5),5,[x,h/2,z]),P(box(0.06,1.4,2.2),7,[x,h-0.8,z+1.1]),P(new T.SphereGeometry(0.2,6,4),1,[x,h+0.1,z])],
   papyrus=(x,z)=>Array.from({length:6},(_,i)=>{const a=i*1.05,r=0.4+(i%2)*0.3,h=2.4+(i%3)*0.5;return[P(cyl(0.05,0.07,h,4),9,[x+Math.sin(a)*r,h/2,z+Math.cos(a)*r],[Math.cos(a)*0.15,0,-Math.sin(a)*0.15]),
     P(new T.SphereGeometry(0.35,6,4),9,[x+Math.sin(a)*r*1.3,h+0.1,z+Math.cos(a)*r*1.3],[0,0,0],[1,0.55,1])]}).flat();
  const S={
   house:{h:10.6,parts:[P(box(10,6,8),0,[0,3,0]),P(box(6.5,4,5.5),0,[-1.2,8,-0.8]),P(box(10.4,0.6,8.4),1,[0,6.2,0]),P(box(6.9,0.5,5.9),1,[-1.2,10.2,-0.8]),
    P(box(1.8,3,0.2),3,[1.5,1.5,4.05]),P(box(1.2,1.2,0.2),4,[-2.6,4,4.05]),P(box(1.2,1.2,0.2),4,[3.6,4,4.05]),P(box(1,1,0.2),4,[-1.2,8.6,2]),
    P(box(3,0.2,1.8),7,[1.5,3.5,4.9],[-0.25,0,0]),P(box(0.15,3.4,0.15),5,[0.1,1.7,5.7]),P(box(0.15,3.4,0.15),5,[2.9,1.7,5.7]),
    P(box(2,0.5,2),5,[3.5,6.8,-2]),P(box(1,1,1),2,[3.5,7.4,-2])],smoke:[3.5,8,-2]},
   granary:{h:8.4,parts:[P(box(14,1,9),0,[0,0.5,0]),...[-4.4,0,4.4].flatMap(x=>[P(cyl(2.1,2.3,5),0,[x,3.5,0]),P(dome(2.1),0,[x,6,0]),P(new T.TorusGeometry(2.2,0.18,6,20),1,[x,5.9,0],[Math.PI/2,0,0]),
     P(box(1.2,1.8,0.2),3,[x,2.1,2.2]),P(cyl(0.25,0.25,0.6,8),1,[x,8.3,0])]),P(box(14.4,0.4,9.4),1,[0,1.1,0])],smoke:[4.4,8.6,0]},
   dock:{h:7,parts:[P(box(14,0.6,9),5,[0,1.2,0]),...[-6,-2,2,6].flatMap(x=>[P(cyl(0.3,0.3,4,6),5,[x,-0.6,-4]),P(cyl(0.3,0.3,4,6),5,[x,-0.6,4])]),
    P(box(5,4,4),0,[3,3.5,-1.5]),P(box(5.4,0.4,4.4),1,[3,5.6,-1.5]),P(box(1.4,2.2,0.2),3,[3,2.6,0.5]),P(box(1,1,0.2),4,[1.5,4,0.5]),
    P(box(1.4,1.4,1.4),5,[-3,2.2,2]),P(box(1.2,1.2,1.2),5,[-4.6,2.1,1.2]),P(box(1,1,1),2,[-3.4,3.4,2]),
    P(box(1.6,0.8,6),5,[-5,0.9,-1],[0,0.3,0]),P(cyl(0.08,0.08,5,5),5,[-5,3.8,-1]),P(cone(1.8,4.2,3),7,[-4.7,3.9,-1],[0,1.9,0],[0.06,1,1])]},
   well:{h:6,parts:[P(box(13,0.8,11),0,[0,0.4,0]),P(box(10.4,0.3,8.4),6,[0,0.85,0]),P(box(13.2,0.5,0.8),1,[0,1,-5.2]),P(box(13.2,0.5,0.8),1,[0,1,5.2]),
    P(box(0.8,0.5,11),1,[-6.2,1,0]),P(box(0.8,0.5,11),1,[6.2,1,0]),...[[-2,-1],[2.4,1.6],[-1,2.4]].map(([x,z])=>P(new T.CylinderGeometry(0.7,0.7,0.1,10),7,[x,1.05,z])),
    ...palm(-5.6,-4.6,6.5),...palm(5.6,4.6,7.2),P(cyl(0.2,0.2,4,6),5,[5.4,2.8,-4.4]),P(cyl(0.2,0.2,4,6),5,[3.4,2.8,-4.4]),P(cone(2,1.6,4),7,[4.4,5.4,-4.4],[0,Y,0])]},
   market:{h:5.2,parts:[P(box(14,0.5,11),0,[0,0.25,0]),...[[-3.6,-2.6,0],[3.6,-2.6,1],[-3.6,2.6,2],[3.6,2.6,3]].flatMap(([x,z,i])=>[
     ...[[-2,-1.6],[2,-1.6],[-2,1.6],[2,1.6]].map(([a,b])=>P(cyl(0.12,0.12,4,5),5,[x+a,2.3,z+b])),P(box(4.6,0.18,3.8),i%2?2:7,[x,4.3,z],[0.12,0,0]),
     P(box(3.6,1,1.4),5,[x,1,z+0.9]),P(new T.SphereGeometry(0.45,8,6),i%2?7:1,[x-1,1.8,z+0.9]),P(new T.SphereGeometry(0.4,8,6),2,[x+0.6,1.8,z+1])])]},
   columns:{h:10.6,parts:[P(box(15,1,11),0,[0,0.5,0]),P(box(15,7.6,1),0,[0,4.8,-5]),...Array.from({length:8},(_,i)=>{const x=(i%4-1.5)*3.8,z=i<4?-1.5:3.4;return[P(cyl(0.65,0.75,6.6,12),0,[x,4.3,z]),P(cyl(1,0.6,0.9,12),1,[x,8,z])]}).flat(),
    P(box(15.4,1.2,11.4),0,[0,9,0]),P(box(15.6,0.5,11.6),2,[0,9.85,0]),P(box(15.8,0.4,11.8),1,[0,10.3,0]),P(box(2.4,4.4,0.2),3,[0,3.2,-4.4])]},
   obelisk:{h:16.6,parts:[P(box(6,1.6,6),0,[0,0.8,0]),P(box(6.4,0.4,6.4),1,[0,1.7,0]),P(cyl(0.9,1.4,13,4),0,[0,8.4,0],[0,Y,0]),P(cone(0.95,1.8,4),1,[0,15.8,0],[0,Y,0]),
    ...[-1,1].flatMap(s=>[P(box(2,0.8,2),0,[s*5,0.4,3]),P(cyl(0.4,0.6,5,4),0,[s*5,3.2,3],[0,Y,0]),P(cone(0.42,0.8,4),1,[s*5,6.1,3],[0,Y,0])]),
    ...[[-4.6,-4],[4.6,-4]].map(([x,z])=>P(new T.IcosahedronGeometry(1.2,0),7,[x,1,z],[0,0,0],[1,0.8,1]))]},
   pyramid:{h:14.5,parts:[P(box(18,0.8,18),0,[0,0.4,0]),P(cone(12,13,4),0,[0,7.3,0],[0,Y,0]),P(cone(1.9,2,4),1,[0,13.4,0],[0,Y,0]),
    P(box(4,4,3),0,[0,2.8,9.4]),P(box(1.6,2.6,0.2),3,[0,2.1,10.95]),P(box(4.4,0.5,3.4),1,[0,5,9.4])]},
   sphinx:{h:8.4,parts:[P(box(6,1.2,14),0,[0,0.6,0]),P(box(4,3.2,9),0,[0,2.8,-1.5]),P(box(1.2,1,5),0,[-1.3,1.7,4.6]),P(box(1.2,1,5),0,[1.3,1.7,4.6]),
    P(box(3,3.4,3),0,[0,5.3,3]),P(cyl(1.6,2.4,3.2,4),2,[0,5.6,2.6],[0,Y,0]),P(box(1.4,1.4,0.2),3,[0,5.1,4.55]),P(box(0.8,1.6,0.6),1,[0,3.4,4.6]),P(box(6.4,0.4,14.4),1,[0,1.25,0])]},
   temple:{h:12.4,parts:[P(box(16,1,14),0,[0,0.5,0]),...[-1,1].flatMap(s=>[P(cyl(2.4,3.4,10,4),0,[s*4.6,6,4.5],[0,Y,0],[1,1,0.55]),P(box(5,0.6,2.6),2,[s*4.6,9.2,4.5]),P(box(5.2,0.4,2.8),1,[s*4.6,10.6,4.5]),
     P(cyl(0.12,0.12,12,5),5,[s*7.4,7,6]),P(box(0.1,2,1.6),7,[s*7.4,11.6,6.8])]),P(box(4.4,1.4,2.4),0,[0,8.6,4.5]),P(box(2.4,5.6,0.2),3,[0,3.8,5.8]),
    P(box(12,6,8),0,[0,4,-3]),P(box(12.4,0.6,8.4),1,[0,7.3,-3]),...[-3,0,3].map(x=>P(cyl(0.6,0.6,5,10),0,[x,3.5,1.4]))]},
   tower:{h:18.5,parts:[P(cyl(4,4.6,1.4,12),0,[0,0.7,0]),P(cyl(2.6,3.4,14,12),0,[0,8.4,0]),...[4,8,12].map(y=>P(cyl(3.3-y*0.05,3.35-y*0.05,0.6,12),2,[0,y,0])),
    P(box(1.6,2.6,0.2),3,[0,2.6,3.25]),P(box(0.8,1.2,0.2),4,[0,7,3.0]),P(box(0.8,1.2,0.2),4,[0,11,2.75]),P(cyl(3.6,3.2,0.8,12),1,[0,15.6,0]),
    ...[0,1,2,3].map(i=>P(cyl(0.2,0.2,2,5),1,[Math.sin(i*1.57)*2.6,16.9,Math.cos(i*1.57)*2.6])),P(cyl(2,1.4,0.8,10),1,[0,16.4,0]),P(cone(1.2,2.4,6),8,[0,17.9,0])],smoke:[0,18.5,0],fire:[0,17.6,0]}};
  // ---- the lived-in detail, building by building ----
  S.house.parts.push(...steps(5.8,3,1.6,6,0,-1,1),P(box(1.6,0.3,7),1,[5.8,6.2,0.5]),...awning(3,6.5,1.6,3.6,3),
   P(box(1.5,2,1.5),0,[-3.2,11.2,-2.6]),P(box(1.7,0.3,1.9),1,[-3.2,12.3,-2.4],[0.45,0,0]),P(box(1.1,1.2,0.15),3,[-3.2,11.4,-1.8]),
   P(box(4.5,1.5,0.5),0,[-3,0.75,6.6]),P(box(0.5,1.5,2.6),0,[-5.1,0.75,5.4]),P(box(4.7,0.25,0.7),1,[-3,1.6,6.6]),
   P(box(2.4,0.35,0.35),5,[1.5,3.2,4.15]),P(box(1.7,0.25,0.3),5,[-2.6,4.75,4.15]),P(box(1.7,0.25,0.3),5,[3.6,4.75,4.15]),P(box(10.2,0.35,0.12),2,[0,5.5,4.06]),
   ...jar(-2.8,5.2),...jar(-3.8,5.6,0.8),...jar(-1.9,5.7,0.9),...palm(-5.4,-4.8,7.8));
  S.granary.parts.push(...[-0.5,0.5].map(o=>P(box(0.16,6.4,0.16),5,[o,3.6,3.1],[-0.28,0,0])),...Array.from({length:7},(_,i)=>P(box(1.1,0.12,0.12),5,[0,0.9+i*0.85,3.87-i*0.244])),
   ...steps(-4.4,5.6,2.4,2,0,-1,0.5),sack(-6.4,5.4),sack(-5.4,6.2),sack(-6.1,6.6,0.6),sack(6.6,5.8),...crate(5.4,6.4),...awning(5.4,0.9,-6.2,3.2,2.4,-0.18),
   ...[-1,1].map(s=>P(box(14,0.6,0.4),0,[0,1.3,s*4.6])),P(box(14.2,0.18,0.1),2,[0,1.45,4.82]));
  S.dock.parts.push(P(new T.SphereGeometry(1,12,6,0,Math.PI*2,Math.PI/2,Math.PI/2),5,[-9.4,0.9,0],[0,0,0],[1.5,0.9,4.6]),P(box(2.4,0.15,7.4),5,[-9.4,0.85,0]),
   P(new T.TorusGeometry(0.7,0.18,5,10),5,[-9.4,1.1,4.4],[0.6,0,0]),P(new T.TorusGeometry(0.7,0.18,5,10),5,[-9.4,1.1,-4.4],[-0.6,0,0]),
   P(cyl(0.12,0.14,6,5),5,[-9.4,3.9,0.5]),P(box(0.12,0.12,5),5,[-9.4,6.2,0.5]),P(cyl(0.45,0.45,4.4,8),7,[-9.4,5.9,0.5],[Math.PI/2,0,0]),
   P(cyl(0.25,0.3,5,6),5,[6.2,4,3.6]),P(box(0.25,0.25,8),5,[6.2,6.4,3.6],[0.45,0,0]),P(new T.SphereGeometry(0.6,8,6),0,[6.2,4.6,0.2]),
   ...jar(0.4,3),...jar(1.3,3.6,0.85),...jar(-0.6,3.8,0.9),...crate(-3,-3.4,1.5),...crate(-1.6,-3.6,1.5,0.9),
   P(new T.TorusGeometry(0.45,0.15,5,10),5,[4.6,1.7,-3.4],[Math.PI/2,0,0]),...flag(6.6,-3.8,8));
  S.well.parts.push(...papyrus(-4.8,3.6),...papyrus(4.6,-3.4),...papyrus(-1.4,-3.8),
   ...[-1,1].flatMap(s=>steps(s*7.5,0,2.4,2,-s*0.6,0,0.45)),...jar(-5.6,-1),...jar(-5.9,0.2,0.8),
   P(box(1.6,0.6,0.6),0,[0,1.3,5.2]),P(box(1.2,1.4,0.15),0,[0,2,5.4]));
  S.market.parts.push(...[[-6.2,-4.6],[6.2,-4.6],[-6.2,4.6],[6.2,4.6]].flatMap(([x,z])=>flag(x,z,7.5)),
   ...crate(-1,0),...crate(0.2,-0.4,0,0.9),...jar(1,0.6),...jar(1.7,0.2,0.8),sack(-0.4,1.2),sack(0.6,-1.5),
   P(box(3,0.05,2),7,[0,0.53,4.6]),P(box(3,0.05,2),2,[-4,0.53,-5.2]),...jar(5.8,0.4,0.9),...jar(-5.8,-0.6,0.9));
  S.columns.parts.push(...steps(0,6.6,8,3,0,-0.9,0.35),...[-1,1].map(s=>P(box(15.8,0.25,0.1),2,[0,s>0?8.6:8.9,5.75])),
   ...Array.from({length:8},(_,i)=>{const x=(i%4-1.5)*3.8,z=i<4?-1.5:3.4;return P(cyl(0.78,0.78,0.5,12),2,[x,1.5,z])}),...flag(-7.6,6.4,12),...flag(7.6,6.4,12));
  S.obelisk.parts.push(...steps(0,3.9,6.6,2,0,-0.7,0.6),...[3,6,9,12].map(y=>P(box(0.25,1.2,0.12),1,[0,y,0.95+(13-y)*0.04])),
   ...[-1,1].flatMap(s=>[P(cyl(0.5,0.35,1.4,8),0,[s*2.4,0.7,4.6]),P(cyl(0.7,0.5,0.5,8),10,[s*2.4,1.6,4.6]),P(new T.ConeGeometry(0.35,0.8,6),8,[s*2.4,2.2,4.6])]),...papyrus(-5,-4.2));
  S.pyramid.parts.push(...[2.4,4.8,7.2,9.6].map(y=>{const r=12*(1-(y-0.8)/13)+0.15;return P(cone(r,0.35,4),1,[0,y,0],[0,Y,0],[1,0.3,1])}),
   P(box(3,0.4,3),0,[0,0.4,12]),...[-1,1].flatMap(s=>[P(box(1.2,1.4,2.2),0,[s*2.6,1.1,11.4]),P(box(1,1.1,1),0,[s*2.6,2.3,12])]),...flag(-8.6,9.6,10),...flag(8.6,9.6,10));
  S.sphinx.parts.push(...steps(0,8.6,5,3,0,-0.8,0.35),...[-1,1].map(s=>P(box(0.25,2.6,1.2),2,[s*1.65,5.2,2.8])),P(box(3.4,0.3,3.4),2,[0,6.9,3]),
   P(box(0.5,0.9,0.4),1,[0,5.9,4.6]),...[-1,1].flatMap(s=>[P(box(1.4,0.8,1.4),0,[s*4.2,0.4,6.6]),P(new T.SphereGeometry(0.6,8,6),10,[s*4.2,1.2,6.6])]));
  S.temple.parts.push(...[-1,1].flatMap(s=>[P(box(1.6,2.2,2.6),0,[s*2.4,1.6,10.2]),P(box(1.4,1.6,1.4),0,[s*2.4,3.4,10.6]),P(box(1.5,0.5,1.5),2,[s*2.4,4.4,10.6]),
     P(box(4.8,0.5,0.1),2,[s*4.6,7,7.36]),P(box(4.8,0.5,0.1),1,[s*4.6,5.6,7.36])]),...steps(0,8,5,3,0,-0.9,0.35),
   );
  S.tower.parts.push(P(cyl(3.9,3.9,0.3,12),5,[0,12.6,0]),...Array.from({length:10},(_,i)=>{const a=i*0.628;return P(box(0.12,1,0.12),5,[Math.sin(a)*3.75,13.2,Math.cos(a)*3.75])}),
   P(new T.TorusGeometry(3.75,0.08,4,24),5,[0,13.7,0],[Math.PI/2,0,0]),...flag(2.6,0,21),...jar(-4,3.4),...jar(-4.6,2.4,0.8));
  return S},

 // the plaza, its lamps, and the ground of the village
 ground(k){const T=k.THREE;
  const pave=k.canvasTex(256,256,(x,w)=>{x.fillStyle='#e6cf9a';x.fillRect(0,0,w,w);x.strokeStyle='rgba(120,80,30,.35)';x.lineWidth=2;
   for(let i=0;i<8;i++){x.beginPath();x.moveTo(0,i*w/8);x.lineTo(w,i*w/8);x.stroke();for(let j=0;j<4;j++){const xx=(j+(i%2)*0.5)*w/4;x.beginPath();x.moveTo(xx,i*w/8);x.lineTo(xx,(i+1)*w/8);x.stroke()}}},{repeatX:4,repeatY:4});
  return{pave:new T.MeshStandardMaterial({map:pave,roughness:0.85}),stone:new T.MeshStandardMaterial({color:0xd9b77e,roughness:0.8}),
   gold:new T.MeshStandardMaterial({color:0xffc63a,metalness:1,roughness:0.25}),water:new T.MeshStandardMaterial({color:0x3f9fe0,roughness:0.1,metalness:0.2}),
   lampPost:new T.MeshStandardMaterial({color:0x5a3a1a}),lampGlow:new T.MeshBasicMaterial({color:0xffd27a,toneMapped:false}),
   plazaR:14,ringR:[34,38],lamps:8,
   // the fountain's centrepiece: a small gold-capped obelisk
   centre:k.merge([k.part(new T.CylinderGeometry(0.5,0.8,6,4),0,[0,3,0],[0,Math.PI/4,0]),k.part(new T.ConeGeometry(0.55,1,4),1,[0,6.5,0],[0,Math.PI/4,0])],
    [new T.MeshStandardMaterial({color:0xd9b77e,roughness:0.8}),new T.MeshStandardMaterial({color:0xffc63a,metalness:1,roughness:0.25})])}}
};
window.THEME_VILLAGE=THEME_VILLAGE;
})();
