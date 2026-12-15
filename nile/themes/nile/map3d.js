/* Treasures of the Nile: the 3D journey map's look.
   Regions (landscape, light, time of day), what grows and stands in each, and the models: markers, token, gates,
   bridges, palms, houses, pyramids, temples. The engine (engine/map3d.js) lays out the path, terrain and camera
   and never names an Egyptian thing, so another theme pack can give the same journey badlands and a fortress.
   Units are metres-ish: a level marker is about 2 wide, levels sit 13 apart along the path. */
(function(){
const R=(o)=>o;
const hashish=(a,b)=>{const h=Math.sin(a*127.1+b*311.7)*43758.5453;return h-Math.floor(h)};
const THEME_MAP={
 // which region each chapter of 25 levels belongs to
 areaRegion:[0,0,1,2,2,3,3,4],
 regions:[
  R({name:'The Delta',time:'Morning',sky:[0x8fc4ff,0xfde6c0],fog:[0xf3dfc0,180,754],sun:[0xfff0d0,2.3,[-0.6,0.55,0.35]],hemi:[0xcfe6ff,0x7a6a3a,0.9],
   soil:{grass:0.9,rocky:0.05,lowGrass:1},ground:{low:0x5fa040,mid:0xa9b866,high:0xc8a86e,rock:0xa88658,bank:0x4f8f30},base:0,hills:6,relief:5,dunes:0,mountains:6,riverW:34,
   scenery:{palm:150,reeds:220,house:28,rock:20,bush:90,field:16,boat:5,grass:420}}),
  R({name:'The Desert',time:'Noon',sky:[0x6fb0f0,0xfff2d2],fog:[0xfbe6c4,210,812],sun:[0xfff6e0,2.8,[0.2,0.85,0.3]],hemi:[0xd8ecff,0xc79a52,0.85],
   soil:{grass:0,rocky:0.05,lowGrass:0.2},ground:{low:0xd9b56c,mid:0xe8c88a,high:0xf2d9a4,rock:0xc08a4e,bank:0x86a040},base:8,hills:6,relief:2,dunes:9,mountains:12,riverW:26,
   scenery:{palm:26,reeds:50,house:6,rock:50,pyramid:5,obelisk:4,boat:3,scrub:90,boulder:14}}),
  R({name:'Valley of the Kings',time:'Golden afternoon',sky:[0x7aa8e0,0xffc98a],fog:[0xf6c890,180,725],sun:[0xffcf8a,2.6,[0.7,0.45,0.2]],hemi:[0xe0d0ff,0xa0602a,0.8],
   soil:{grass:0,rocky:0.35,lowGrass:0.3},ground:{low:0xc99a5a,mid:0xd6a868,high:0xb98048,rock:0xa0683a,bank:0x7a9038},base:18,hills:8,relief:6,dunes:2,mountains:40,riverW:22,
   scenery:{palm:14,reeds:30,rock:120,obelisk:8,colossus:6,tomb:10,boat:2,scrub:60,boulder:40}}),
  R({name:'The Mountains',time:'Moonlit night',sky:[0x060c2a,0x2c2e66],fog:[0x22264e,120,560],sun:[0xb8c8ff,1.7,[-0.4,0.7,-0.3]],hemi:[0x6a78c0,0x2a2438,0.8],
   soil:{grass:0.15,rocky:0.6,lowGrass:0.5},ground:{low:0x5a5660,mid:0x6a6474,high:0x9a98b8,rock:0x4a4048,bank:0x3a5040},base:34,hills:12,relief:8,dunes:0,mountains:80,riverW:18,
   scenery:{rock:160,shrine:4,palm:6,mist:26,lamp:24,grass:160,boulder:60}}),
  R({name:'The Great Temple',time:'Sunset',sky:[0x4a5ab0,0xff9a5a],fog:[0xf0905a,180,754],sun:[0xffa060,2.6,[0.8,0.3,-0.2]],hemi:[0xffc0a0,0x6a3020,0.85],
   soil:{grass:0.05,rocky:0.15,lowGrass:0.6},ground:{low:0xc98a58,mid:0xd8a070,high:0xe8b888,rock:0xa06040,bank:0x6a8a3a},base:26,hills:4,relief:2,dunes:3,mountains:30,riverW:26,
   scenery:{palm:40,obelisk:10,sphinx:12,rock:30,lamp:30,boat:3,grass:120,scrub:40}})],
 // how each kind of scenery is placed along the journey (kinds the engine knows: riverside, reeds, boat, far, roadside,
 // roadsideNear, lamp, mist, offroad, boulder, nearPath, settlement, anywhere)
 placement:{palm:'riverside',reeds:'reeds',boat:'boat',pyramid:'far',obelisk:'roadside',colossus:'roadside',sphinx:'roadsideNear',lamp:'lamp',mist:'mist',
  tomb:'offroad',shrine:'offroad',boulder:'boulder',grass:'nearPath',scrub:'nearPath',house:'settlement',field:'settlement'},
 tall:{palm:{base:'palmTrunk',top:'palmCrown',h:7}},   // drawn in two parts; the top sways
 sway:['grass','scrub'],noShadow:['reeds','field','grass','scrub'],small:['grass','scrub','bush'],   // small: hidden on the smoothest setting
 finale:'greatTemple',                                  // the landmark at the journey's end
 river:{color:0x2f86c9,deep:0x1a5a96},
 path:{color:'#ead39c',edge:'#b8925a',stone:'#d8bc82'},
 // the trail's shape: three overlapping swings (sizes a, lengths p, offsets o), so the level stops wander across the land
 trail:{a:[47,23.7,14],p:[64.8,25,9.1],o:[3.33,5.27,5.06]},
 markers:{stone:0xd9b77e,locked:0x8a8478,cap:0xf0c24a,capDone:0xffd54a,capLocked:0x9a9488,glow:0xfff0a0},

 // ground and surface textures, all made from noise. S is the size in pixels (smaller on slow devices).
 // terrain channels: r grass, g sand, b rock, a mud. walls channels: r mudbrick, g cut stone, b plaster, a wood grain.
 surfaces(D,S){const TAU=Math.PI*2,cl=v=>Math.max(0,Math.min(1,v)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
  const big=D.fbm(S,6,5,11),mid=D.fbm(S,24,4,23),fine=D.fbm(S,96,2,29),cel=D.cells(S,28,5),cel2=D.cells(S,9,13),warp=D.fbm(S,4,3,37);
  const at=(f,x,y)=>f[y*S+x];
  const terrain=D.pack(S,[
   // grass: clumps of darker and lighter blades
   (x,y,i)=>cl(0.5+0.75*(fine[i]-0.5)+0.6*(mid[i]-0.5)+0.35*(big[i]-0.5)),
   // sand: wind ripples bending round the dunes, with grain
   (x,y,i)=>{const r=0.5+0.5*Math.sin(TAU*18*y/S+TAU*3*x/S+9*warp[i]+3*big[i]);return cl(0.25+0.45*Math.pow(r,1.6)+0.3*(fine[i]-0.5)+0.25*(mid[i]-0.5))},
   // rock: layered strata, cracks between blocks, and grain
   (x,y,i)=>{const st=0.5+0.5*Math.sin(TAU*7*y/S+5*warp[i]+2*mid[i]),crack=ss(0.62,0.9,cel2[i]);return cl(0.18+0.42*st+0.35*big[i]+0.2*(fine[i]-0.5)-0.35*crack)},
   // mud: wet silt with pebbles
   (x,y,i)=>cl(0.3+0.55*(1-ss(0,0.55,cel[i]))+0.25*(mid[i]-0.5)+0.15*(fine[i]-0.5))]);
  const cloud=D.pack(Math.min(S,256),[D.fbm(Math.min(S,256),4,5,71),null,null,null]);
  const W=Math.min(S,256),wf=D.fbm(W,32,3,41),wb=D.fbm(W,8,4,43);
  const walls=D.pack(W,[
   // mudbrick: rows of bricks, each row shifted by half a brick, with mortar lines
   (x,y,i)=>{const rows=16,row=Math.floor(y/W*rows),bx=((x/W*8+(row%2)*0.5)%1),by=(y/W*rows)%1,mortar=Math.min(bx,1-bx)*8<0.6||Math.min(by,1-by)*rows/2<0.35;
    return mortar?0.18+0.1*wf[i]:cl(0.55+0.3*(wf[i]-0.5)+0.25*(hashish(row,Math.floor(x/W*8+(row%2)*0.5))-0.5))},
   // cut stone: big blocks
   (x,y,i)=>{const rows=4,row=Math.floor(y/W*rows),bx=((x/W*3+(row%2)*0.5)%1),by=(y/W*rows)%1,j=Math.min(bx,1-bx)*3<0.04||Math.min(by,1-by)*rows<0.05;
    return j?0.2:cl(0.6+0.35*(wf[i]-0.5)+0.3*(wb[i]-0.5))},
   // plaster: smooth with soft patches
   (x,y,i)=>cl(0.55+0.35*(wb[i]-0.5)+0.12*(wf[i]-0.5)),
   // wood grain along x
   (x,y,i)=>cl(0.5+0.35*Math.sin(TAU*24*y/W+6*wb[i])+0.15*(wf[i]-0.5))]);
  const water=D.normalMap(Math.min(S,256),D.fbm(Math.min(S,256),12,4,53),2.4);
  return{terrain,cloud,walls,water}},
 // how each terrain layer is shaded: brightness at the low and high points of its texture (grass, sand, rock, mud)
 terrainShade:{lo:[0.6,0.82,0.48,0.55],hi:[1.22,1.1,1.35,1.2],bump:1.1,clouds:0.22,scale:[0.11,0.017]},

 models(k){const T=k.THREE,P=k.part,M=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:0.8},o));
  const stoneTex=k.noiseTex(128,[0xe0c08a,0xc8a468,0xf0dcae],0.4);
  const mat={stone:M(0xffffff,{map:stoneTex}),sand:M(0xe8cc90,{map:stoneTex}),mud:M(0xd8b07a,{map:stoneTex}),dark:M(0x3a2410),
   gold:M(0xffc63a,{metalness:1,roughness:0.25}),trunk:M(0x8a5a2a),frond:M(0x3f9a3a,{side:T.DoubleSide,roughness:0.7}),frondDark:M(0x2f7a2a,{side:T.DoubleSide}),
   reed:M(0x5a8a2a,{side:T.DoubleSide}),rock:M(0xb08a60,{flatShading:true,map:stoneTex}),bush:M(0x4a8a3a,{flatShading:true}),
   white:M(0xfff8e8),sail:M(0xfff6e0,{side:T.DoubleSide}),wood:M(0x7a4a1a),blue:M(0x1d4f9a,{roughness:0.4}),red:M(0xb8401f),teal:M(0x2aa198),
   lamp:new T.MeshBasicMaterial({color:0xffd27a,toneMapped:false}),field:M(0x7ab040),wheat:M(0xd9b440),
   capstone:M(0xffd54a,{metalness:1,roughness:0.2}),black:M(0x1e1e2a,{roughness:0.5}),eye:new T.MeshBasicMaterial({color:0x9dff8a,toneMapped:false})};
  const box=(w,h,d)=>new T.BoxGeometry(w,h,d),D=k.D,SF=k.surf;
  // a palm frond: a midrib with drooping leaflets, cut out of a transparent picture
  const frondTex=k.canvasTex(256,64,(x,w,h)=>{x.clearRect(0,0,w,h);x.lineCap='round';
   for(let i=0;i<46;i++){const t=i/46,px=8+t*(w-14),len=(1-t*0.75)*h*0.46,g=110+((i*37)%60);
    for(const sd of[-1,1]){x.strokeStyle=`rgb(${40+g/5},${g},${38})`;x.lineWidth=3.2-t*1.6;x.beginPath();x.moveTo(px,h/2);x.quadraticCurveTo(px+6,h/2+sd*len*0.5,px+12+t*4,h/2+sd*len);x.stroke()}}
   x.strokeStyle='#6a5a2a';x.lineWidth=3;x.beginPath();x.moveTo(4,h/2);x.lineTo(w-2,h/2);x.stroke()},{repeatX:1,repeatY:1});
  frondTex.wrapS=frondTex.wrapT=T.ClampToEdgeWrapping;
  const frondMat=M(0xffffff,{map:frondTex,alphaTest:0.45,side:T.DoubleSide,roughness:0.65});
  const trunkTex=k.canvasTex(64,256,(x,w,h)=>{x.fillStyle='#8a6236';x.fillRect(0,0,w,h);
   for(let i=0;i<24;i++){const y=i*h/24;x.fillStyle=i%2?'#6e4a24':'#9a7244';x.beginPath();x.moveTo(0,y);x.lineTo(w,y+3);x.lineTo(w,y+h/24);x.lineTo(0,y+h/24-3);x.fill();
    x.strokeStyle='rgba(40,24,8,.55)';x.lineWidth=2;x.beginPath();x.moveTo(0,y+1);x.lineTo(w,y+4);x.stroke()}},{repeatX:3,repeatY:1});
  const trunkMat=M(0xffffff,{map:trunkTex,roughness:0.95});
  const trunkGeo=(()=>{const g=new T.CylinderGeometry(0.2,0.36,7,7,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),r=1+0.07*Math.max(0,Math.sin((y+3.5)*Math.PI*5/7))*0.6;
   p.setX(i,p.getX(i)*r+Math.sin((y+3.5)/7*2.2)*0.35*((y+3.5)/7));p.setZ(i,p.getZ(i)*r)}g.computeVertexNormals();return g})();
  // grass blades for tufts, cut out of a transparent picture
  const bladeTex=k.canvasTex(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<34;i++){const bx=6+Math.random()*(w-12),lean=(Math.random()-0.5)*40,ht=h*(0.45+Math.random()*0.55),g=120+Math.random()*80;
   x.strokeStyle=`rgb(${60+g/4},${g},${40})`;x.lineWidth=2+Math.random()*2;x.beginPath();x.moveTo(bx,h);x.quadraticCurveTo(bx+lean*0.3,h-ht*0.6,bx+lean,h-ht);x.stroke()}},{repeatX:1,repeatY:1});
  bladeTex.wrapS=bladeTex.wrapT=T.ClampToEdgeWrapping;
  const grassMat=M(0xb8c880,{map:bladeTex,alphaTest:0.4,side:T.DoubleSide,roughness:0.8});
  const dryMat=M(0xd8c080,{map:bladeTex,alphaTest:0.4,side:T.DoubleSide,roughness:0.9});
  // rocks: rumpled stone with strata, mapped in world space so big and small rocks match
  const rockMat=D?D.surface(M(0xc49a6c,{roughness:0.92}),{tex:SF.terrain,ch:2,scale:0.13,amount:0.8,bump:1.1}):mat.rock;
  const leafMat=D?D.surface(M(0x4f8f3a,{roughness:0.85}),{tex:SF.terrain,ch:0,scale:1.6,amount:0.9,bump:2}):mat.bush;
  const scrubMat=D?D.surface(M(0x8a8a4a,{roughness:0.9}),{tex:SF.terrain,ch:0,scale:1.6,amount:0.8,bump:2}):mat.bush;
  const rockG=(r,seed,sq,det=1)=>D?D.rockGeo(r,det,seed,sq):new T.DodecahedronGeometry(r,0);
  const tuft=(n,w,h)=>Array.from({length:n},(_,i)=>{const g=new T.PlaneGeometry(w,h);g.translate(0,h/2,0);return P(g,0,[Math.sin(i*2.2)*0.25,0,Math.cos(i*2.2)*0.25],[0,i*Math.PI/n,0])});
  const frond=(a,len,lift=0.25)=>{const g=new T.PlaneGeometry(len,1.7,5,1);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+len/2,z=p.getZ(i);p.setY(i,-x*x*0.075+Math.abs(z)*0.25);p.setX(i,x)}g.computeVertexNormals();return P(g,0,[0,0,0],[0,a,lift])};
  // a block with sloping sides: w0 x d0 at the foot, w1 x d1 at the top, standing on y = 0
  const slab=(w0,d0,w1,d1,h)=>{const g=new T.BoxGeometry(1,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)>0;p.setXYZ(i,p.getX(i)*(t?w1:w0),t?h:0,p.getZ(i)*(t?d1:d0))}g.computeVertexNormals();return g};
  // a painted band round such a block, from height a to height b, following its slope
  const band=(w0,d0,w1,d1,h,a,b,o=.14)=>{const w=y=>w0+(w1-w0)*y/h+o*2,d=y=>d0+(d1-d0)*y/h+o*2;return slab(w(a),d(a),w(b),d(b),b-a)};
  // painted reliefs for the great temple's towers, all original: a rising sun, a river boat, lotus flowers and cats
  const reliefTex=k.canvasTex(512,704,(x,w,h)=>{x.fillStyle='#e2c288';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=i%2?'rgba(120,80,30,.07)':'rgba(255,240,200,.1)';x.fillRect(Math.random()*w,Math.random()*h,9,4)}
   const R='#a83a20',B='#1f4f94',G='#d89a22',K2='#5a3414',N='#2f7a5a',line=(c,lw,f)=>{x.strokeStyle=c;x.lineWidth=lw;x.lineCap='round';x.beginPath();f();x.stroke()},fill=(c,f)=>{x.fillStyle=c;x.beginPath();f();x.fill();x.strokeStyle=K2;x.lineWidth=3;x.stroke()};
   for(const y of[8,236,470,690]){x.fillStyle=B;x.fillRect(0,y,w,7);x.fillStyle=R;x.fillRect(0,y+9,w,4)}
   // the sun over the hills, with rays that end in little hands of light
   for(let i=0;i<11;i++){const a=Math.PI*(i+.5)/11;line(G,6,()=>{x.moveTo(256-Math.cos(a)*76,150-Math.sin(a)*76);x.lineTo(256-Math.cos(a)*118,150-Math.sin(a)*112)})}fill(R,()=>x.arc(256,150,60,0,7));line(G,5,()=>x.arc(256,150,46,0,7));
   for(const q of[-1,1])fill(N,()=>{x.moveTo(256,232);x.quadraticCurveTo(256+q*130,120,256+q*244,232);x.closePath()});
   // a boat on the water
   for(let j=0;j<3;j++)line(B,5,()=>{for(let i=0;i<=26;i++)x[i?'lineTo':'moveTo'](8+i*19,428+j*14+(i%2?5:-5))});
   fill(R,()=>{x.moveTo(70,372);x.quadraticCurveTo(110,422,256,420);x.quadraticCurveTo(402,422,442,360);x.quadraticCurveTo(420,396,256,396);x.quadraticCurveTo(110,398,70,372)});line(K2,7,()=>{x.moveTo(256,396);x.lineTo(256,258)});fill('#f6ead0',()=>{x.moveTo(262,262);x.quadraticCurveTo(370,300,350,384);x.lineTo(262,384);x.closePath()});fill(G,()=>{x.moveTo(250,274);x.lineTo(178,384);x.lineTo(250,384);x.closePath()});
   // two seated cats either side of a lotus
   for(const q of[-1,1]){const X=d=>256+q*d;fill(K2,()=>{x.moveTo(X(150),676);x.quadraticCurveTo(X(226),676,X(206),600);x.quadraticCurveTo(X(190),556,X(150),546);x.lineTo(X(146),516);x.lineTo(X(130),532);x.lineTo(X(110),516);x.lineTo(X(104),552);x.quadraticCurveTo(X(112),574,X(126),578);x.lineTo(X(118),676);x.closePath()});line(G,7,()=>{x.moveTo(X(112),580);x.lineTo(X(152),576)});x.fillStyle=G;x.beginPath();x.arc(X(120),548,5,0,7);x.fill();line(K2,9,()=>{x.moveTo(X(206),668);x.quadraticCurveTo(X(244),650,X(230),604)})}
   line(N,8,()=>{x.moveTo(256,680);x.lineTo(256,590)});for(const[d,c]of[[-44,B],[44,B],[-24,R],[24,R],[0,G]])fill(c,()=>{x.moveTo(256,598);x.quadraticCurveTo(256+d-16,556,256+d,512);x.quadraticCurveTo(256+d+16,556,256,598)})},{repeatX:1,repeatY:1});
  // a column of small painted signs, for the obelisks
  const signTex=k.canvasTex(64,512,(x,w,h)=>{x.fillStyle='#ead2a0';x.fillRect(0,0,w,h);const C=['#a83a20','#1f4f94','#2f7a5a','#8a5a1a'];for(let i=0;i<13;i++){const y=22+i*38;x.fillStyle=x.strokeStyle=C[i%4];x.lineWidth=5;x.beginPath();const m=i%5;if(m==0){x.arc(32,y,11,0,7);x.fill()}else if(m==1){x.moveTo(14,y+8);x.lineTo(24,y-8);x.lineTo(34,y+8);x.lineTo(44,y-8);x.lineTo(50,y+6);x.stroke()}else if(m==2){x.moveTo(32,y-13);x.lineTo(46,y+10);x.lineTo(18,y+10);x.closePath();x.fill()}else if(m==3){x.moveTo(16,y);x.quadraticCurveTo(32,y-18,48,y);x.quadraticCurveTo(32,y+18,16,y);x.stroke()}else{x.fillRect(16,y-10,32,6);x.fillRect(16,y+3,32,6)}}},{repeatX:1,repeatY:1});
  for(const t of[reliefTex,signTex])t.wrapS=t.wrapT=T.ClampToEdgeWrapping;
  // smooth clay (engine/sculpt3d.js) for the great statues
  const SC=window.Sculpt3D?window.Sculpt3D(T):null,clay=(key,ops)=>{const g=SC.clay('nile-'+key,{cell:.155,ops,col:()=>[1,1,1]}).clone();for(const n of Object.keys(g.attributes))if(!['position','normal','uv'].includes(n))g.deleteAttribute(n);return g};
  return{
   // palm: trunk and crown are separate so the crown can sway in the wind
   palmTrunk:k.merge([P(trunkGeo,0,[0,3.5,0])],[trunkMat]),
   palmCrown:k.merge([...Array.from({length:12},(_,i)=>frond(i*0.524+(i%2)*0.2,3.4+(i%4)*0.45,i%2?0.5:0.05)),P(new T.SphereGeometry(0.42,8,6),1,[0,-0.1,0]),...[0,2.1,4.2].map(a=>P(new T.SphereGeometry(0.16,6,4),2,[Math.cos(a)*0.4,-0.45,Math.sin(a)*0.4]))],[frondMat,mat.trunk,mat.capstone]),
   reeds:k.merge([...Array.from({length:7},(_,i)=>P(new T.CylinderGeometry(0.03,0.06,2+i%3*0.6,4),0,[Math.sin(i*2.4)*0.5,1+i%3*0.3,Math.cos(i*2.4)*0.5],[Math.sin(i)*0.15,0,Math.cos(i)*0.15])),
    ...Array.from({length:3},(_,i)=>P(new T.SphereGeometry(0.1,6,4),1,[Math.sin(i*2.1)*0.5,2.4+i*0.2,Math.cos(i*2.1)*0.5],[0,0,0],[1,2.5,1]))],[mat.reed,mat.wood]),
   rock:k.merge([P(rockG(1.5,1.3,0.7),0,[0,0.55,0],[0,0.5,0],[1.3,1,1]),P(rockG(0.85,4.1,0.8),0,[1.4,0.25,0.5]),P(rockG(0.45,7.7,0.9),0,[-1.3,0.15,0.8])],[rockMat]),
   bush:k.merge([P(rockG(0.95,2.2,0.85),0,[0,0.75,0]),P(rockG(0.7,5.5,0.9),0,[0.8,0.55,0.25]),P(rockG(0.55,9.1,0.9),0,[-0.6,0.5,-0.4])],[leafMat]),
   grass:k.merge(tuft(4,1.6,1.1),[grassMat]),
   scrub:k.merge([...tuft(3,1.2,0.8),P(rockG(0.5,3.3,0.7),1,[0,0.3,0])],[dryMat,scrubMat]),
   field:k.merge([P(box(9,0.3,6),0,[0,0.1,0]),...[-3,-1,1,3].map(z=>P(box(9,0.4,0.6),1,[0,0.3,z*0.7]))],[mat.field,mat.wheat]),
   house:k.merge([P(box(4,3,3.6),0,[0,1.5,0]),P(box(4.3,0.3,3.9),0,[0,3.1,0]),P(box(1,1.6,0.1),1,[0.6,0.8,1.81]),P(box(0.7,0.6,0.1),1,[-1.1,2,1.81]),P(box(1.4,1.2,1.4),2,[-0.9,3.8,-0.8])],[mat.mud,mat.dark,mat.field]),
   pyramid:k.merge([P(new T.ConeGeometry(28,30,4,1),0,[0,15,0],[0,Math.PI/4,0]),P(new T.ConeGeometry(3.7,4,4,1),1,[0,28,0],[0,Math.PI/4,0])],[mat.sand,mat.capstone]),
   obelisk:k.merge([P(new T.CylinderGeometry(0.75,1.1,11,4),0,[0,5.5,0],[0,Math.PI/4,0]),P(new T.ConeGeometry(0.78,1.3,4),1,[0,11.6,0],[0,Math.PI/4,0]),P(box(3,0.8,3),0,[0,0.4,0])],[mat.stone,mat.capstone]),
   colossus:k.merge([P(box(4,1.5,5),0,[0,0.75,0]),P(box(3,4.5,2.6),0,[0,3.75,-0.6]),P(box(3,1.2,3),0,[0,2.1,0.8]),P(box(1.6,2,1.6),0,[0,6.9,-0.6]),
    P(new T.CylinderGeometry(1,1.4,2,4,1),1,[0,7.1,-0.6],[0,Math.PI/4,0]),P(box(0.5,2.6,0.5),0,[-1.2,3.4,0.8]),P(box(0.5,2.6,0.5),0,[1.2,3.4,0.8])],[mat.stone,mat.blue]),
   sphinx:k.merge([P(box(2,1.6,5),0,[0,0.8,0]),P(box(1.6,1.6,1.4),0,[0,2,1.8]),P(new T.CylinderGeometry(0.7,1.1,1.6,4),1,[0,2.2,1.6],[0,Math.PI/4,0]),P(box(2.2,0.6,6),0,[0,0.3,0])],[mat.sand,mat.blue]),
   // a tomb cut into a rocky outcrop: a stone door frame, a dark doorway and a gilded lintel
   tomb:k.merge([P(rockG(5,2.7,0.9,2),0,[0,2.6,-2.2],[0,0.4,0],[1.3,1,0.8]),P(box(3.4,4.6,1),3,[0,2.3,1.6]),P(box(2.2,3.4,0.3),1,[0,1.7,2.1]),P(box(4,0.7,1.2),2,[0,4.9,1.7]),P(box(4.6,0.4,2.4),3,[0,0.2,2.4])],[rockMat,mat.dark,mat.gold,mat.stone]),
   boulder:k.merge([P(rockG(1.5,6.1,0.75,2),0,[0,0.6,0],[0,0.3,0])],[rockMat]),
   shrine:k.merge([P(box(5,0.8,5),0,[0,0.4,0]),...[[-1.8,-1.8],[1.8,-1.8],[-1.8,1.8],[1.8,1.8]].map(([x,z])=>P(new T.CylinderGeometry(0.35,0.4,4,8),0,[x,2.8,z])),P(box(5.2,0.7,5.2),0,[0,5.1,0]),P(box(1,1,1),1,[0,1.3,0])],[mat.stone,mat.gold]),
   lamp:k.merge([P(new T.CylinderGeometry(0.08,0.12,3,5),0,[0,1.5,0]),P(new T.SphereGeometry(0.32,8,6),1,[0,3.2,0])],[mat.wood,mat.lamp]),
   // a felucca under sail: a curved planked hull with a painted band and an eye on the bow, a raked mast, a long yard with a
   // full striped sail, a steersman at the oar, cargo, ropes, and a wake behind (the bow points to +z)
   ...(()=>{const boatOf=mode=>{const geoOf=(nu,nv,fn)=>{const p=[],u=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){p.push(...fn(i/nu,j/nv));u.push(i/nu,j/nv);if(i<nu&&j<nv){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,a+1,b,b,a+1,b+1)}}
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g};
    const Z=u=>-3.9+u*8,wide=u=>1.25*Math.pow(Math.sin(Math.PI*clampU(u)),.62),rim=u=>.95+Math.pow(Math.abs(u-.46)*2,2.6)*(u>.46?1.5:.75);function clampU(u){return .035+u*.955}
    const hull=(a,b,out=0)=>geoOf(18,8,(u,v)=>{const th=(v-.5)*Math.PI,lo=-.3+Math.pow(Math.abs(u-.5)*2,3)*.55,hi=rim(u),y=lo+(hi-lo)*(1-Math.cos(th)),yy=lo+(hi-lo)*(a+(b-a)*(1-Math.cos(th)));void y;return[Math.sin(th)*(wide(u)+out),yy,Z(u)]});
    // a strip along each side of the hull, just under the rim
    const band=(s,y0,y1,o)=>geoOf(18,1,(u,v)=>[s*(wide(u)+o),rim(u)+(v<.5?y0:y1),Z(u)]);
    const rod=(a,b,r,m,r2=r)=>{const A=new T.Vector3(...a),B2=new T.Vector3(...b),d=B2.clone().sub(A),g=new T.CylinderGeometry(r2,r,d.length(),6),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());g.applyQuaternion(q);const c=A.add(B2).multiplyScalar(.5);return P(g,m,[c.x,c.y,c.z])};
    // the sail hangs from the yard (low at the bow, high at the stern) and is drawn down to the stern by its sheet
    const Y0=[0,1.7,3.5],Y1=[0,8.6,-1.5],CL=[.75,1.75,-2.7],sail=geoOf(12,10,(u,v)=>{const b=1-v,e=[0,1,2].map(k=>(Y0[k]+(Y1[k]-Y0[k])*u)*b+(Y0[k]*(1-u)*.35+CL[k]*(u+(1-u)*.65))*v),full=Math.sin(Math.PI*Math.min(1,u*1.05))*Math.sin(Math.PI*(v*.86+.07))*1.15;return[e[0]+full,e[1],e[2]]});
    const sailTex=k.canvasTex(256,256,(x,w)=>{x.fillStyle='#f7ead0';x.fillRect(0,0,w,w);for(let i=0;i<w;i+=32){x.fillStyle='rgba(120,90,50,.28)';x.fillRect(i,0,2,w);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(i+12,0,9,w)}
     x.fillStyle='#b8401f';x.fillRect(0,18,w,16);x.fillRect(0,42,w,5);x.fillStyle='#1d4f9a';x.fillRect(0,206,w,12);x.fillStyle='#e0a020';x.beginPath();x.arc(150,120,30,0,7);x.fill();x.strokeStyle='#e0a020';x.lineWidth=5;for(let a=0;a<12;a++){const c=Math.cos(a*.5236),d=Math.sin(a*.5236);x.beginPath();x.moveTo(150+c*36,120+d*36);x.lineTo(150+c*48,120+d*48);x.stroke()}});
    const plankTex=k.canvasTex(64,128,(x,w,h)=>{x.fillStyle='#a56a30';x.fillRect(0,0,w,h);for(let j=0;j<h;j+=14){x.fillStyle=j%28?'#93591f':'#b57a3c';x.fillRect(0,j,w,12);x.fillStyle='#4a2a0e';x.fillRect(0,j+12,w,2)}for(let i=0;i<26;i++){x.fillStyle='rgba(60,30,8,.25)';x.fillRect(Math.random()*w,Math.random()*h,14,1)}});
    const foam=k.canvasTex(64,128,(x,w,h)=>{const id=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const t=j/h,c=Math.abs(i/w*2-1),e=Math.exp(-Math.pow((c-(.2+t*.65))/.16,2))+.35*Math.exp(-c*c*9),n=.65+.35*Math.sin(i*1.7+j*.9)*Math.sin(j*.7);id.data.set([255,255,255,255*Math.min(1,e*n*(1-t)*(1-t))],(j*w+i)*4)}x.putImageData(id,0,0)});
    const wake=new T.PlaneGeometry(4.6,9,1,1);wake.rotateX(-Math.PI/2);const wp=wake.attributes.uv;for(let i=0;i<wp.count;i++)wp.setY(i,wake.attributes.position.getZ(i)>0?1:0);
    const plank=M(0xffffff,{map:plankTex,side:T.DoubleSide,roughness:.75}),cloth=M(0xffffff,{map:sailTex,side:T.DoubleSide,roughness:.9,emissive:0x2a2012}),spray=new T.MeshBasicMaterial({map:foam,transparent:true,opacity:.75,depthWrite:false}),skin=M(0x8a5430),robe=M(0xf4ead6,{side:T.DoubleSide}),paint=M(0x1d6fa8,{roughness:.5,side:T.DoubleSide}),stripe=M(0xe9b949,{roughness:.4,metalness:.3,side:T.DoubleSide});
    const jar=(x,y,z,s=1)=>[P(new T.SphereGeometry(.24*s,10,8),7,[x,y+.24*s,z],[0,0,0],[1,1.25,1]),P(new T.CylinderGeometry(.11*s,.13*s,.18*s,8),7,[x,y+.58*s,z])];
    return k.merge([P(hull(0,1),0),P(geoOf(18,2,(u,v)=>[(v*2-1)*wide(u)*.93,.62+Math.pow(Math.abs(u-.5)*2,3)*.5,Z(u)]),0),
     ...[-1,1].flatMap(s=>[P(band(s,-.04,-.3,.03),5),P(band(s,.05,-.05,.07),6),P(band(s,-.3,-.36,.045),6),
      P(new T.SphereGeometry(.24,12,8),4,[s*.77,1.22,2.8],[0,s*.36,0],[.3,.62,1.3]),P(new T.SphereGeometry(.12,10,8),3,[s*.83,1.22,2.82],[0,s*.36,0],[.35,1,1])]),
     // posts that close the bow and the stern, each with a gilded knob
     rod([0,-.2,3.95],[0,2.75,4.2],.17,0,.13),P(new T.SphereGeometry(.2,10,8),6,[0,2.85,4.22]),rod([0,-.1,-3.8],[0,1.95,-4.05],.15,0,.1),P(new T.SphereGeometry(.15,10,8),6,[0,2.02,-4.07]),
     ...[-2.2,-.9,1.9].map(z=>P(box(2*wide((z+3.9)/8)*.94,.1,.34),0,[0,.98,z])),
     rod([0,.5,.9],[0,6.4,1.5],.11,0,.07),...(mode=='sail'?[rod([0,1.55,3.75],[0,8.95,-1.75],.085,0,.04),P(cl(sail),1)]
      // laid up: the yard is down along the deck with the sail rolled round it and tied
      :[rod([.15,1.5,3.6],[.15,2.5,-3.6],.08,0,.05),rod([.15,1.68,3],[.15,2.6,-3.1],mode=='worn'?.17:.24,4,.2),...[-2,-.8,.5,1.8].map(z=>P(new T.TorusGeometry(.24,.035,6,12),3,[.15,2.13-z*.13,z]))]),
     rod([.75,1.75,-2.7],[0,1.25,-3.3],.022,3),rod([0,6.3,1.5],[1.05,1,-.4],.02,3),rod([0,6.3,1.5],[-1.05,1,-.4],.02,3),rod([0,6.3,1.5],[0,1.9,3.95],.02,3),
     ...(mode!='sail'?(mode=='dock'?[]:[
      // in need of mending: holes in the side, boards nailed over the worst, a split post and loose planks
      ...[[1,.35,.9],[1,.2,-1.6],[-1,.4,-.4],[-1,.25,1.9]].map(([s,y,z])=>P(new T.SphereGeometry(.34,9,7),3,[s*(1.02-Math.abs(z)*.1),y,z],[0,0,0],[.35,.6,1.15])),
      ...[[1,.55,.2,.35],[1,.5,-.9,-.5],[-1,.5,.9,-.3],[-1,.55,-1.5,.4]].map(([s,y,z,r])=>P(box(.1,.26,1.5),8,[s*(1.17-Math.abs(z)*.1),y,z],[r,0,0])),
      P(box(.3,.08,1.7),8,[-.5,1.12,1.2],[.1,.5,.2]),rod([.4,1.2,-1],[1.3,1.9,.3],.05,0)]):[
     // the steering oar, and the man who holds it
     rod([.5,1.9,-2.7],[.85,-.25,-4.5],.05,0),P(box(.07,.75,.42),0,[.82,-.02,-4.3],[-.6,0,0]),
     P(new T.CylinderGeometry(.16,.36,1.15,10),4,[.1,1.45,-2.95]),P(new T.SphereGeometry(.2,12,10),8,[.1,2.22,-2.92]),P(new T.SphereGeometry(.22,12,8),4,[.1,2.34,-2.95],[-.15,0,0],[1,.62,1]),rod([.2,1.9,-2.9],[.5,1.85,-2.65],.06,8),rod([0,1.9,-2.9],[.42,1.7,-2.55],.06,8),
     P(new T.TorusGeometry(.25,.045,6,14),5,[.1,1.55,-2.95],[Math.PI/2,0,0]),
     // cargo: jars, a bale and a basket of fruit
     ...jar(-.45,.66,.1),...jar(.05,.66,-.15,1.1),...jar(-.25,.66,-.6,.9),P(box(.8,.5,.7),4,[.4,.95,-1.45],[0,.2,0]),P(box(.84,.07,.2),5,[.4,1.14,-1.45],[0,.2,0]),
     P(new T.CylinderGeometry(.36,.27,.34,12),7,[.35,.85,2.5]),...[0,1,2,3,4].map(i=>P(new T.SphereGeometry(.12,8,6),9,[.35+Math.cos(i*1.26)*.17,1.07,2.5+Math.sin(i*1.26)*.17])),
     P(box(.5,.3,.03),9,[0,9.05,-2.05],[0,Math.PI/2,0]),P(wake,2,[0,.16,-6.6])])],
     [mode=='worn'?M(0xa39a8c,{map:plankTex,side:T.DoubleSide,roughness:1}):plank,cloth,spray,mat.dark,robe,mode=='worn'?M(0x6f8a93,{roughness:.95,side:T.DoubleSide}):paint,mode=='worn'?M(0x9a8a58,{roughness:.9,side:T.DoubleSide}):stripe,M(0xb8683a,{roughness:.85}),mode=='worn'?M(0xd2a063,{roughness:.9}):skin,mat.red]);function cl(g){return g}};
    return{boat:boatOf('sail'),boatDock:boatOf('dock'),boatWorn:boatOf('worn')}})(),
   // trestles that hold a boat up on land
   cradle:k.merge([...[-1.9,1.7].flatMap(z=>[P(box(3.4,.22,.3),0,[0,.18,z]),P(box(.2,1.5,.26),0,[-1.25,.8,z],[0,0,.32]),P(box(.2,1.5,.26),0,[1.25,.8,z],[0,0,-.32])]),P(box(.16,.16,4.4),0,[0,.34,-.1]),...[[2.6,.2,1.2,.3],[2.9,.2,.6,.1],[2.75,.42,.9,.22]].map(([x,y,z,r])=>P(box(.3,.18,2.6),1,[x,y,z],[0,r,0])),P(new T.CylinderGeometry(.35,.28,.6,10),1,[-2.7,.3,1.4])],[mat.wood,mat.trunk]),
   // the gate at the end of each chapter: two sloping towers and a lintel, painted bands that follow the slope, gold on top
   gate:k.merge([...[-1,1].flatMap(s=>{const W=[5.2,3.2,3.8,2.2,11.5],x=s*7.5;return[P(slab(...W),0,[x,-.5,0]),P(band(...W,7.6,8.2,.08),3,[x,7.1,0]),P(band(...W,8.2,9.1,.08),2,[x,7.7,0]),P(slab(3.9,2.3,4.9,3.2,.8),0,[x,11,0]),P(box(5.1,.35,3.4),1,[x,11.9,0])]}),
    P(box(11.6,1.6,2.0),0,[0,9.8,0]),P(slab(11.4,2.1,11.6,3,.7),0,[0,10.6,0]),P(box(11.7,.35,3.1),1,[0,11.4,0]),P(new T.SphereGeometry(1,16,10),1,[0,9.8,1.0],[0,0,0],[1,1,.35]),...[-1,1].flatMap(s=>[P(slab(3.4,.2,2.6,.2,.5),2,[s*2.7,9.8,1.02],[0,0,s*.06]),P(slab(2.7,.2,2,.2,.45),3,[s*2.3,9.35,1.02],[0,0,s*.06])])],[mat.stone,mat.gold,mat.blue,mat.red]),
   bridge:k.merge([P(box(7,0.8,1),0,[0,0,0]),P(box(0.6,1,1),0,[-3.2,0.8,0]),P(box(0.6,1,1),0,[3.2,0.8,0])],[mat.stone]),
   pier:k.merge([P(box(5,1,2.2),0,[0,0,0])],[mat.stone]),
   // a level marker: stone pedestal with a round cap that shows locked, done or current
   markerBase:k.merge([P(new T.CylinderGeometry(1.6,1.9,0.7,20),0,[0,0.35,0]),P(new T.CylinderGeometry(1.15,1.35,1.3,16),0,[0,1.3,0])],[mat.stone]),
   markerCap:k.merge([P(new T.CylinderGeometry(1.45,1.3,0.45,24),0,[0,2.15,0])],[new T.MeshStandardMaterial({color:0xffffff,metalness:0.6,roughness:0.28,envMapIntensity:1.4})]),
   // the player's token: a small black temple cat with a gold collar
   token:k.merge([P(new T.SphereGeometry(0.75,16,12),0,[0,0.85,0],[0,0,0],[1,1.1,1.2]),P(new T.SphereGeometry(0.6,16,12),0,[0,1.95,0.55]),
    P(new T.ConeGeometry(0.22,0.5,4),0,[-0.32,2.5,0.5],[0,0,0.2]),P(new T.ConeGeometry(0.22,0.5,4),0,[0.32,2.5,0.5],[0,0,-0.2]),
    P(new T.TorusGeometry(0.5,0.09,6,20),1,[0,1.5,0.4],[Math.PI/2.4,0,0]),P(new T.TorusGeometry(0.55,0.1,6,16,Math.PI),0,[0,0.6,-1],[0,Math.PI/2,0]),
    P(new T.SphereGeometry(0.11,8,6),2,[-0.22,2.02,1.07]),P(new T.SphereGeometry(0.11,8,6),2,[0.22,2.02,1.07])],[mat.black,mat.gold,mat.eye]),
   // the great temple at the journey's end: a painted gateway between two sloping towers with flags, seated kings and obelisks
   // before it, and behind it a hall of columns with a raised roof. It stands on a deep stone terrace, because the ground is
   // uneven. Built facing +z, then turned round: the engine points it along the road, and it should face whoever arrives
   greatTemple:(()=>{const H=26,Y=2.8,TW=[15,8,12,5.6,H],A=[],add=(...q)=>A.push(P(...q)),st=mat.stone,fit=t=>[15-3*t,8-2.4*t];
    // the terrace, and steps up to the gate
    add(box(45,16,68),0,[0,Y-8,-27]);add(box(45.8,.7,68.8),5,[0,Y-.1,-27]);for(let i=0;i<5;i++)add(box(9.4-i*.2,8,1.3),5,[0,Y-4.3-i*.5,7.9+i*1.2]);for(const s of[-1,1])add(box(1.3,9,7.4),0,[s*5.6,Y-3.6,10.2]);
    for(const s of[-1,1]){const X=s*13.4;
     // a tower: sloping walls, painted bands that hug them, a roll moulding and a flaring cornice edged with gold
     add(slab(...TW),0,[X,Y,0]);add(band(...TW,0,1.5),5,[X,Y,0]);for(const[a,b,m]of[[20.6,21.5,3],[21.5,22.6,2],[22.6,23,1]])add(band(...TW,a,b),m,[X,Y+a,0]);
     add(slab(12.3,5.9,14.2,7.8,1.7),0,[X,Y+H,0]);add(slab(12.35,5.95,12.75,6.35,.4),1,[X,Y+H-.1,0]);add(box(14.5,.6,8.1),1,[X,Y+H+2,0]);for(let i=0;i<9;i++)add(box(.7,1.1,.1),i%2?2:3,[X+(i-4)*1.36,Y+H+1,3.55],[.5,0,0]);
     // the painted relief on its face
     {const t=.43,[,d]=fit(t);add(new T.PlaneGeometry(10.6,14.6),6,[X,Y+H*t,d/2+.09],[-Math.atan(1.2/H),0,0])}
     // flagstaffs with long pennants
     for(const o of[-5.2,5.2]){const x=X+o;add(new T.CylinderGeometry(.2,.32,H+9,7),8,[x,Y+(H+9)/2,4.9]);add(new T.SphereGeometry(.42,8,6),1,[x,Y+H+9.2,4.9]);const g=new T.PlaneGeometry(4.4,1.9,6,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/4.4+.5;p.setXYZ(i,u*4.4,p.getY(i)*(1-u*.55)-u*.5,Math.sin(u*5)*.45)}g.computeVertexNormals();add(g,o*s>0?9:10,[x+.2,Y+H+7.6,4.9])}
     // an obelisk on a deep foot, with painted signs and a gold tip
     const ox=s*18.5,oz=15;add(box(4,14,4),0,[ox,Y-8.2,oz]);add(box(4.6,.6,4.6),5,[ox,Y-1.1,oz]);add(slab(2.7,2.7,1.8,1.8,21),0,[ox,Y-.8,oz]);add(new T.ConeGeometry(1.28,2.2,4,1),1,[ox,Y+21.3,oz],[0,Math.PI/4,0]);add(new T.PlaneGeometry(1.3,18),7,[ox,Y+9.4,oz+1.17],[-Math.atan(.45/21),0,0]);
     // a seated king: throne, body, folded hands on his knees, striped headcloth, beard and collar
     const kx=s*9.6,kz=9.4,q=1.22,K=(g,m,x=0,y=0,z=0,r=[0,0,0])=>add(g,m,[kx+x*q,Y+.4+y*q,kz+z*q],r,[q,q,q]);add(box(5.4,10,7),0,[kx,Y-4.6,kz+.3]);add(box(5.7,.5,7.3),1,[kx,Y+.2,kz+.3]);
     K(box(3.6,3.4,3),0,0,1.7,-1);K(box(3.6,3,.7),0,0,4.6,-2.2);K(box(3.7,.35,3.1),2,0,3.3,-1);
     if(SC){const L=SC.limb,B=SC.blob;
      K(clay('king',[B([0,4.9,-1.1],[1.12,1.35,.72],.25),B([0,3.7,-.9],[1.0,.5,.85],.2),L([.9,5.75,-1.1],[1.5,5.5,-1.0],.5,.42,.2).both(),L([1.5,5.5,-1.0],[1.42,4.3,-.5],.38,.32,.12).both(),L([1.42,4.3,-.5],[.72,3.95,.95],.31,.26,.1).both(),B([.68,3.92,1.15],[.28,.16,.42],.08).both(),L([.6,3.55,-.6],[.66,3.5,1.1],.52,.44,.15).both(),L([.66,3.4,1.15],[.66,.5,1.05],.42,.33,.15).both(),B([.66,.2,1.45],[.36,.22,.72],.1).both(),L([0,5.9,-1.1],[0,6.5,-1.0],.42,.4,.15),B([0,7.15,-.85],[.68,.82,.72],.1),B([0,7.0,-.12],[.1,.2,.14],.06),B([0,6.68,-.2],[.26,.08,.1],.05),B([.26,7.28,-.2],[.16,.07,.1],.04).dig().both()]),0);
      K(clay('cloth',[B([0,7.55,-1.0],[.92,.62,.86],.15),B([.82,6.75,-1.05],[.34,.95,.5],.2).both(),L([.72,6.2,-.6],[.6,5.3,-.28],.28,.2,.12).both(),B([0,6.3,-1.6],[.7,1,.4],.2)]),2);
      K(new T.TorusGeometry(.8,.13,6,20,Math.PI),1,0,7.35,-.62,[.12,0,0]);K(new T.CylinderGeometry(.16,.22,.95,8),2,0,6.1,-.2,[.12,0,0]);K(new T.TorusGeometry(.72,.2,6,20),1,0,5.95,-.95,[1.25,0,0]);K(new T.ConeGeometry(.14,.5,6),1,0,8.0,-.2,[.3,0,0]);for(const e of[-1,1])K(new T.SphereGeometry(.09,8,6),4,e*.26,7.27,-.2)}
     else{K(box(2.4,3,1.6),0,0,4.9,-1);K(box(2.4,3.3,1),0,0,1.7,1);K(box(1.5,1.6,1.4),0,0,7.1,-.9);K(box(2,1.9,1),2,0,7.2,-1.4)}
     // the doorway's side, with painted stripes, and a tall cedar door standing open
     add(box(2.8,16.4,6.6),0,[s*4.9,Y+8.2,0]);for(const[y,m]of[[3,2],[6.4,3],[9.8,2],[13.2,3]])add(box(2.9,.7,6.7),m,[s*4.9,Y+y,0]);add(box(.4,14.6,3.4),8,[s*3.2,Y+7.4,4.6],[0,s*-.32,0]);for(const y of[3,7.4,11.8])add(box(.5,.7,3.5),1,[s*3.2,Y+y,4.6],[0,s*-.32,0]);
     // the winged sun over the gate: three rows of feathers each side
     for(const[j,l,m]of[[0,5.4,2],[1,4.3,3],[2,3.1,1]])add(slab(l,.35,l*.8,.35,.62),m,[s*(1+l/2),Y+18.4-j*.66,3.62],[0,0,s*.07]);
     // the hall's outer columns, with painted feet and flower capitals, the beam they carry, and the wall behind them
     for(let i=0;i<8;i++){const z=-9.5-i*6.3,x=s*18.6;add(new T.CylinderGeometry(1.5,1.6,.7,12),5,[x,Y+.6,z]);add(new T.CylinderGeometry(.98,1.22,10.4,12),0,[x,Y+6,z]);add(new T.CylinderGeometry(1.2,1.24,1.5,12),2,[x,Y+1.9,z]);add(new T.CylinderGeometry(1.06,1.08,.5,12),3,[x,Y+10.4,z]);add(new T.CylinderGeometry(1.85,1.0,1.9,12),11,[x,Y+12,z]);add(new T.CylinderGeometry(1.9,1.85,.3,12),1,[x,Y+13.1,z])}
     add(box(2.6,1.7,49),0,[s*18.6,Y+14.1,-31.5]);add(box(2.75,.5,49.1),3,[s*18.6,Y+14.2,-31.5]);add(box(1.2,13.4,50),0,[s*13,Y+6.7,-31.5]);for(const[y,m]of[[1.2,2],[10.6,3],[11.4,2]])add(box(1.3,.6,50.1),m,[s*13,Y+y,-31.5]);
     for(let i=0;i<6;i++)add(box(.3,2.1,2.4),4,[s*8.1,Y+18.4,-13.5-i*7.2]);
     add(slab(1.6,50.5,2.9,51.8,1.2),0,[s*19.8,Y+15.8,-31.5]);add(box(.5,.5,52),1,[s*21.1,Y+17.1,-31.5])}
    // the gate: the dark way in, its lintel and cornice, and the sun
    add(box(7,15.6,3),4,[0,Y+7.8,-1]);add(box(12.8,4.2,6.9),0,[0,Y+18.3,0]);add(box(12.9,.5,7),3,[0,Y+16.5,0]);add(slab(12.8,6.9,14,8.6,1.5),0,[0,Y+20.4,0]);add(box(14.1,.5,8.8),1,[0,Y+22.1,0]);add(new T.SphereGeometry(1.5,18,12),1,[0,Y+18.1,3.6],[0,0,0],[1,1,.4]);add(new T.TorusGeometry(1.62,.16,6,24),3,[0,Y+18.1,3.7]);
    // the hall: roof, the raised middle with its windows, back wall and a gold-tipped shrine on top
    add(box(42,1.1,51),0,[0,Y+15.5,-31.5]);add(box(16,4.6,46),0,[0,Y+18.3,-31.5]);add(slab(16.2,46.2,17.8,47.8,1),0,[0,Y+20.6,-31.5]);add(box(18,.45,48),1,[0,Y+21.8,-31.5]);add(box(38,14,1.4),0,[0,Y+7.7,-56]);add(box(16.1,.5,46.1),2,[0,Y+16.8,-31.5]);add(box(9,3.4,9),0,[0,Y+23.5,-46]);add(slab(9.2,9.2,10.4,10.4,.8),0,[0,Y+25.2,-46]);add(new T.ConeGeometry(4.6,4,4,1),1,[0,Y+28,-46],[0,Math.PI/4,0]);
    const cedar=M(0x7a4220,{roughness:.8}),m=k.merge(A,[st,mat.gold,mat.blue,mat.red,mat.dark,M(0xcfa86c,{map:stoneTex}),M(0xffffff,{map:reliefTex,roughness:.9}),M(0xffffff,{map:signTex,roughness:.9}),cedar,M(0xc23a24,{side:T.DoubleSide}),M(0x2a62b0,{side:T.DoubleSide}),M(0x3f8a5a,{roughness:.8})]);m.geo.rotateY(Math.PI);return m})(),
   bird:k.merge([P(new T.ConeGeometry(0.15,0.9,3),0,[0,0,0],[Math.PI/2,0,0]),P(box(2.2,0.04,0.5),0,[0,0,0])],[mat.dark]),
   // the village: houses round a well on a low hill by the river
   village:k.merge([P(new T.CylinderGeometry(14,18,3,14),3,[0,1.5,0]),...[[-6,-4,0],[4,-6,1],[7,3,0],[-5,6,1],[0,9,0],[-9,1,1]].map(([x,z,r])=>P(box(4.5,3.4,4),0,[x,4.7,z],[0,r*0.4,0])),
    ...[[-6,-4],[4,-6],[7,3],[-5,6],[0,9],[-9,1]].map(([x,z])=>P(box(4.8,0.3,4.3),0,[x,6.5,z])),P(new T.CylinderGeometry(1.4,1.4,1.2,12),4,[0,3.6,0]),P(box(3.4,0.3,3.4),2,[0,6.2,0])],[mat.mud,mat.dark,mat.gold,mat.sand,mat.stone])}},
 // things on the map the player taps (engine/map3d.js M3.setProps): a basket of fruit, and a golden statue at each area's end
 props:{scale:2.0,
  basket(k,state){const T=k.THREE,g=new T.Group(),M=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:0.75},o));
   // woven reeds: a criss-cross pattern
   const weave=k.canvasTex(128,128,(x,w)=>{x.fillStyle='#b8894a';x.fillRect(0,0,w,w);for(let r=0;r<8;r++)for(let c=0;c<8;c++){const o=(r+c)%2;x.fillStyle=o?'#d9ac62':'#9a6c32';
     x.fillRect(c*16+1,r*16+(o?1:5),14,o?14:6);x.fillStyle='rgba(60,30,0,.35)';x.fillRect(c*16,r*16,1,16)}},{repeatX:4,repeatY:1});
   const pts=[[0,0],[0.85,0],[0.95,0.1],[1.12,0.7],[1.25,1.15],[1.18,1.2]].map(([a,b])=>new T.Vector2(a,b));
   const body=new T.Mesh(new T.LatheGeometry(pts,28),M(0xffffff,{map:weave,side:T.DoubleSide}));g.add(body);
   const rim=new T.Mesh(new T.TorusGeometry(1.22,0.09,8,32),M(0x8a5a26));rim.rotation.x=Math.PI/2;rim.position.y=1.17;g.add(rim);
   for(const s of[-1,1]){const h=new T.Mesh(new T.TorusGeometry(0.32,0.06,6,16,Math.PI),M(0x8a5a26));h.position.set(s*1.22,1.1,0);h.rotation.y=Math.PI/2;g.add(h)}
   if(state==='ready'){// heaped with fruit: pomegranates, figs, dates, grapes and a melon
    const fr=[[0x9e1f24,0.3],[0x6a2a5a,0.24],[0x7a3a14,0.15],[0x8ab83a,0.12],[0xd8b04a,0.36],[0x9e1f24,0.3],[0x6a2a5a,0.24],[0xe08a2a,0.27]];
    let n=0;for(let ring=0;ring<3;ring++){const R=[0.8,0.48,0][ring],cnt=[9,5,1][ring];for(let i=0;i<cnt;i++){const [c,r]=fr[n++%fr.length],a=i/cnt*6.283+ring;
     const m=new T.Mesh(new T.SphereGeometry(r,12,9),M(c,{roughness:0.45}));m.position.set(Math.cos(a)*R,1.2+ring*0.28+r*0.6,Math.sin(a)*R);g.add(m);
     if(c===0x8ab83a)for(let j=0;j<5;j++){const gp=new T.Mesh(new T.SphereGeometry(0.11,8,6),m.material);gp.position.copy(m.position).add(new T.Vector3((j%3-1)*0.14,-0.12*Math.floor(j/2),(j%2)*0.1));g.add(gp)}}}
    const leaf=new T.Mesh(new T.ConeGeometry(0.18,0.7,4),M(0x3a8a2a));leaf.position.set(0.2,2.25,0.1);leaf.rotation.z=0.5;g.add(leaf)}
   else{// covered with a linen cloth, tied with a cord, until the level is won
    const cl=new T.Mesh(new T.SphereGeometry(1.25,24,10,0,6.283,0,Math.PI/2),M(0xefe2c4,{roughness:0.95}));cl.scale.y=0.55;cl.position.y=1.12;g.add(cl);
    const knot=new T.Mesh(new T.SphereGeometry(0.16,10,8),M(0xb03a2a));knot.position.y=1.85;g.add(knot);
    const cord=new T.Mesh(new T.TorusGeometry(1.2,0.04,6,32),M(0xb03a2a));cord.rotation.x=Math.PI/2;cord.position.y=1.2;g.add(cord)}
   g.userData.top=2.4;return g},
  statue(k,state){const T=k.THREE,g=new T.Group(),gold=state==='claimed';
   const stone=new T.MeshStandardMaterial({color:0xa09a8c,roughness:0.9}),skin=gold?new T.MeshStandardMaterial({color:0xffc63a,metalness:1,roughness:0.22}):new T.MeshStandardMaterial({color:0xc8bca4,roughness:0.85});
   const collar=new T.MeshStandardMaterial({color:0x2f6fd6,roughness:0.4,metalness:0.3});
   const add=(geo,m,x,y,z,sx=1,sy=1,sz=1,rx=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.x=rx;o.rotation.z=rz;g.add(o);return o};
   // a plinth, then a seated temple cat
   add(new T.BoxGeometry(2.6,0.9,2.2),stone,0,0.45,0);add(new T.BoxGeometry(2.9,0.25,2.5),stone,0,0.95,0);
   add(new T.SphereGeometry(0.75,16,12),skin,0,1.75,-0.15,1,1.05,1.15);                 // haunches
   add(new T.SphereGeometry(0.5,16,12),skin,0,2.55,0.15,0.9,1.5,0.85);                 // chest
   for(const s of[-1,1])add(new T.CylinderGeometry(0.13,0.15,1.0,8),skin,s*0.22,1.6,0.55);  // front legs
   add(new T.SphereGeometry(0.42,16,12),skin,0,3.45,0.25,1,0.95,0.95);                  // head
   add(new T.SphereGeometry(0.16,10,8),skin,0,3.33,0.62,1,0.75,0.9);                    // muzzle
   for(const s of[-1,1])add(new T.ConeGeometry(0.15,0.42,4),skin,s*0.24,3.85,0.2,1,1,0.6,0,-s*0.2);  // ears
   add(new T.TorusGeometry(0.45,0.07,8,20),collar,0,2.95,0.15,1,1,1,Math.PI/2+0.2);    // collar
   const tail=add(new T.TorusGeometry(0.55,0.1,8,16,Math.PI),skin,0.45,1.2,0.1,1,1,1,Math.PI/2,0);tail.rotation.y=Math.PI/2;
   for(const s of[-1,1])add(new T.SphereGeometry(0.06,8,6),new T.MeshStandardMaterial({color:gold?0x1c4a9a:0x2a2a2a,roughness:0.3}),s*0.15,3.52,0.6);
   g.userData.top=4.2;return g}},
};
window.THEME_MAP=THEME_MAP;
})();
