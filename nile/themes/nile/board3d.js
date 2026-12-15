/* Treasures of the Nile: the 3D look of the puzzle board.
   Everything here is theme art: gem shapes, materials, obstacles, the tray, the light.
   The engine (engine/board3d.js) does the drawing and motion and never names an Egyptian thing,
   so a new theme pack only has to provide another file shaped like this one.

   Units: one board cell = 1. x runs right, y runs up the board, z comes up out of the board toward the player.
   Each builder gets `k`, the engine's kit: THREE, merge(), part(), canvasTex(), noiseTex(). */
(function(){
const THEME3D={
 name:'nile',
 // the low desert sun: a warm key light from the upper left, a cool sky fill, warm bounce from the sand
 light:{key:0xffd29a,keyI:2.6,keyDir:[-0.55,0.75,1.0],sky:0xbfd6ff,ground:0x9a6a32,hemiI:0.75,exposure:1.05,
  env:{top:0xfff4dc,horizon:0xffb45e,bottom:0x2a1a0c,sun:0xfff0c8,panels:0xffe2b0},flash:0xffe6a8},
 tilt:20,           // degrees the board leans away from the player
 sandH:[0,0.07,0.11,0.15],
 wrapDepth:{3:1.75},   // the pyramid stands taller than the other charms, so its wrapping is deeper
 sandCol:[0,0xd9a24e,0xa8691f,0x7a4512],
 gemColors:[0x5aa0ff,0xffd54a,0xff7ab8,0xffb347,0xff5a4a,0x5fe39a],
 specialGlow:{1:0xffe7a0,2:0xffe7a0,3:0xd8c8ff,4:0xff6a1a,6:0xffe58a},
 // a buried jar seen through the sand: a soft dark silhouette with a faint golden outline, its bands a little lighter
 buried:{color:0x1c0c02,opacity:0.78,edge:0xffd27a,edgeI:0.55,draw(x,w,h,edge){const s=Math.min(w*0.98,h/1.55),cx=w/2,top=(h-s*1.55)/2;x.save();
  const body=()=>{x.beginPath();x.moveTo(cx-s*0.19,top+s*0.14);x.lineTo(cx+s*0.19,top+s*0.14);x.lineTo(cx+s*0.17,top+s*0.3);
   x.bezierCurveTo(cx+s*0.66,top+s*0.4,cx+s*0.54,top+s*1.4,cx+s*0.2,top+s*1.5);x.lineTo(cx-s*0.2,top+s*1.5);
   x.bezierCurveTo(cx-s*0.54,top+s*1.4,cx-s*0.66,top+s*0.4,cx-s*0.17,top+s*0.3);x.closePath()};
  x.fillStyle=x.strokeStyle='#fff';
  if(edge){x.shadowColor='#fff';x.shadowBlur=s*0.06;x.lineWidth=s*0.035;body();x.stroke();x.strokeRect(cx-s*0.27,top+s*0.05,s*0.54,s*0.09);
   for(const sd of[-1,1]){x.beginPath();x.arc(cx+sd*s*0.36,top+s*0.42,s*0.11,0,7);x.stroke()}x.restore();return}
  x.shadowColor='#fff';x.shadowBlur=s*0.07;body();x.fill();x.fillRect(cx-s*0.27,top+s*0.05,s*0.54,s*0.09);
  for(const sd of[-1,1]){x.lineWidth=s*0.06;x.beginPath();x.arc(cx+sd*s*0.36,top+s*0.42,s*0.11,0,7);x.stroke()}
  x.shadowBlur=0;x.globalCompositeOperation='destination-out';x.fillStyle='rgba(0,0,0,.4)';
  x.fillRect(cx-s*0.6,top+s*0.62,s*1.2,s*0.06);x.fillRect(cx-s*0.6,top+s*1.15,s*1.2,s*0.06);x.restore()}},

 materials(k){const T=k.THREE;
  const gem=(c,o={})=>new T.MeshPhysicalMaterial(Object.assign({color:c,metalness:0.05,roughness:0.07,clearcoat:1,clearcoatRoughness:0.04,
   flatShading:true,envMapIntensity:1.7,specularIntensity:1,ior:1.9,emissive:new T.Color(c).multiplyScalar(0.10)},o));
  const sandTex=k.noiseTex(128,[0xe7c27a,0xc99a52,0xf3dca6],0.5),stoneTex=k.noiseTex(128,[0xd9b77e,0xbf9758,0xead2a0],0.35),
   marbleTex=k.canvasTex(256,256,(x,w,h)=>{x.fillStyle='#f3f0ea';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,120,140,.35)';x.lineWidth=2;
    for(let i=0;i<7;i++){x.beginPath();let px=Math.random()*w,py=0;x.moveTo(px,py);while(py<h){px+=(Math.random()-.5)*40;py+=20;x.lineTo(px,py)}x.stroke()}}),
   // old linen: a coarse weave, yellowed and stained, darker where one turn lies over the next
   bandTex=k.canvasTex(256,64,(x,w,h)=>{x.fillStyle='#f6ecd2';x.fillRect(0,0,w,h);for(let i=0;i<7;i++){const X=(i*61)%w,Y=(i*37)%h,g=x.createRadialGradient(X,Y,0,X,Y,26);g.addColorStop(0,'rgba(160,120,64,.22)');g.addColorStop(1,'rgba(150,112,58,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}
    for(let i=0;i<w;i+=3){x.fillStyle=i%6?'rgba(90,66,30,.16)':'rgba(255,250,230,.22)';x.fillRect(i,0,1,h)}for(let j=0;j<h;j+=3){x.fillStyle=j%6?'rgba(90,66,30,.20)':'rgba(255,250,230,.26)';x.fillRect(0,j,w,1)}
    const e=x.createLinearGradient(0,0,0,h);e.addColorStop(0,'rgba(96,66,26,.72)');e.addColorStop(.1,'rgba(96,66,26,.10)');e.addColorStop(.55,'rgba(96,66,26,0)');e.addColorStop(.86,'rgba(96,66,26,.16)');e.addColorStop(1,'rgba(84,56,20,.8)');x.fillStyle=e;x.fillRect(0,0,w,h)},{repeatX:1,repeatY:1}),
   linenTex=k.canvasTex(64,64,(x,w,h)=>{x.fillStyle='#efe2c2';x.fillRect(0,0,w,h);x.strokeStyle='rgba(107,85,48,.35)';for(let i=0;i<w;i+=4){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}});
  return{
   lapis:gem(0x2f6fe0,{flatShading:false,roughness:0.12}),
   gold:new T.MeshStandardMaterial({color:0xffc63a,metalness:1,roughness:0.2,envMapIntensity:1.5}),
   goldFlat:new T.MeshStandardMaterial({color:0xffc63a,metalness:1,roughness:0.18,flatShading:true,envMapIntensity:1.6}),
   ankhBead:gem(0x2f8fff),
   // the ankh is all gold: a bright polished body, deeper gold grooves and a mirror-bright boss where the arms cross
   ankhGold:new T.MeshStandardMaterial({color:0xffcf48,metalness:1,roughness:0.1,flatShading:true,envMapIntensity:2.2,emissive:0x3a2600}),
   ankhDeep:new T.MeshStandardMaterial({color:0xd8901a,metalness:1,roughness:0.16,envMapIntensity:1.8}),
   // pyramid sides: shaded metal so the shape reads as solid (light from the upper left)
   pyrR:new T.MeshStandardMaterial({color:0xc98a1c,metalness:0.85,roughness:0.28,flatShading:true,envMapIntensity:1.2}),
   pyrL:new T.MeshStandardMaterial({color:0x8a5814,metalness:0.8,roughness:0.32,flatShading:true,envMapIntensity:1.0}),
   pyrB:new T.MeshStandardMaterial({color:0x5c3a0e,metalness:0.7,roughness:0.4,flatShading:true,envMapIntensity:0.8}),
   ankhBoss:new T.MeshStandardMaterial({color:0xfff0b0,metalness:1,roughness:0.04,envMapIntensity:2.6}),
   pink:gem(0xff6fae,{flatShading:false,roughness:0.15,clearcoat:1,sheen:0.6,sheenColor:new T.Color(0xffd0e6)}),
   pinkHi:gem(0xffc4dc,{flatShading:false,roughness:0.2}),
   pinkDeep:gem(0xd8438a,{flatShading:false,roughness:0.18}),
   diamond:gem(0xffffff,{roughness:0.02,emissive:new T.Color(0xfff6d0).multiplyScalar(0.5)}),
   leaf:gem(0x2fae55,{flatShading:false,roughness:0.3}),
   amber:gem(0xffa232,{metalness:0.2,roughness:0.12,emissive:new T.Color(0xff9a2a).multiplyScalar(0.3)}),
   ruby:gem(0xff2438),
   emerald:gem(0x18c868),
   // the rainbow orb: swirling bands of every charm colour under a pearly coat
   pearl:new T.MeshPhysicalMaterial({color:0xffffff,map:k.canvasTex(256,128,(x,w,h)=>{const c=['#5aa0ff','#ffd54a','#ff7ab8','#ffb347','#ff5a4a','#5fe39a','#5aa0ff'],g=x.createLinearGradient(0,0,w,0);
     c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));x.fillStyle=g;x.fillRect(0,0,w,h);x.globalCompositeOperation='lighter';
     for(let i=0;i<9;i++){x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=6;x.beginPath();x.moveTo(0,i*16);x.bezierCurveTo(w*.3,i*16+40,w*.6,i*16-40,w,i*16);x.stroke()}}),
    metalness:0.1,roughness:0.08,clearcoat:1,iridescence:1,iridescenceIOR:1.4,iridescenceThicknessRange:[250,650],envMapIntensity:1.6,emissive:0xffffff,emissiveIntensity:0.18}),
   sandstone:new T.MeshStandardMaterial({color:0xe2bf82,map:stoneTex,roughness:0.85,bumpMap:stoneTex,bumpScale:2}),
   stoneDark:new T.MeshStandardMaterial({color:0xb88c55,map:stoneTex,roughness:0.9,bumpMap:stoneTex,bumpScale:3}),
   marble:new T.MeshPhysicalMaterial({color:0xffffff,map:marbleTex,roughness:0.18,clearcoat:0.8,envMapIntensity:1.1}),
   marbleCrack:new T.MeshPhysicalMaterial({color:0xd8d4cc,map:marbleTex,roughness:0.35,clearcoat:0.4}),
   sand:new T.MeshStandardMaterial({color:0xffffff,map:sandTex,roughness:1,bumpMap:sandTex,bumpScale:4}),
   linen:new T.MeshStandardMaterial({color:0xf2e6c8,map:linenTex,roughness:0.9}),
   bandage:new T.MeshStandardMaterial({color:0xffffff,map:bandTex,bumpMap:bandTex,bumpScale:1.2,roughness:0.9,side:T.DoubleSide,emissive:0x3a3122}),
   feather:new T.MeshStandardMaterial({color:0xfffaf0,roughness:0.6,emissive:0x3a3020,side:T.DoubleSide}),
   faience:gem(0x22b5b0,{flatShading:false,roughness:0.2}),
   // a soft shadow for charms that float
   shadow:new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.32,depthWrite:false})}},

 /* the six charms, one merged model each; returns {geo, mats:[...]} where each part says which material it uses */
 // more sets of charms, in the order blue, yellow, pink, orange, red, green (names: SETS in page/charms.js). The last is for monster battles
 sets:[null,(k,G)=>Charms3D.set(k,['fish','bee','shell','boat','pomegranate','papyrus']),(k,G)=>Charms3D.set(k,['eyeamulet','crown','perfume','oillamp','ring','obelisk']),(k,G)=>Charms3D.set(k,['flame','cobra','bat','scorpion','paw','potion'])],
 gems(k,M){const T=k.THREE,P=k.part;
  // the sacred beetle: a lapis body in a gold rim, turquoise inlays on the wing cases, legs, and a ruby sun held over its head
  const rim=new T.TorusGeometry(0.3,0.022,8,40);
  const scarab=k.merge([
   P(new T.SphereGeometry(0.3,28,18),1,[0,-0.03,0.16],[0,0,0],[0.92,1.1,0.62]),
   P(rim,0,[0,-0.03,0.165],[0,0,0],[0.93,1.12,1]),
   P(new T.SphereGeometry(0.13,18,12),1,[0,0.31,0.12],[0,0,0],[1.15,0.7,0.7]),
   P(new T.BoxGeometry(0.03,0.58,0.06),0,[0,-0.04,0.34]),
   P(new T.BoxGeometry(0.4,0.025,0.05),0,[0,0.17,0.3]),
   ...[-1,1].map(s=>P(new T.SphereGeometry(0.075,14,10),2,[s*0.12,-0.08,0.31],[0,0,0],[1,1.35,0.55])),
   ...[-1,1].map(s=>P(new T.SphereGeometry(0.035,10,8),0,[s*0.12,-0.25,0.27])),
   P(new T.SphereGeometry(0.075,12,8),0,[0,0.26,0.2]),
   P(new T.SphereGeometry(0.085,16,12),3,[0,0.47,0.16]),
   P(new T.TorusGeometry(0.09,0.018,6,24),0,[0,0.47,0.16]),
   ...[-1,1].flatMap(s=>[[0.16,0.38],[0.0,0.42],[-0.17,0.36]].map(([y,a])=>P(new T.BoxGeometry(0.2,0.035,0.035),0,[s*0.31,y,0.08],[0,0,s*a]))),
   ...[-1,1].map(s=>P(new T.BoxGeometry(0.03,0.14,0.03),0,[s*0.1,0.38,0.12],[0,0,-s*0.9]))],
   [M.gold,M.lapis,M.faience,M.ruby]);
  // the ankh floats above its slot with a soft shadow beneath: chunky polished gold all over, deeper gold grooves round the loop
  // and down the stem, beaded arm ends, a flared foot and a mirror-bright gold boss where the arms cross
  const loop=new T.TorusGeometry(0.135,0.068,16,36);
  const ankhParts=[
   P(loop,0,[0,0.2,0],[0,0,0],[0.95,1.28,1]),
   P(new T.TorusGeometry(0.135,0.024,8,36),1,[0,0.2,0.06],[0,0,0],[0.95,1.28,1]),
   P(new T.CapsuleGeometry(0.065,0.4,6,12),0,[0,0,0],[0,0,Math.PI/2]),
   P(new T.BoxGeometry(0.36,0.035,0.03),1,[0,0,0.065]),
   ...[-1,1].map(s=>P(new T.SphereGeometry(0.075,14,10),0,[s*0.285,0,0])),
   P(new T.CylinderGeometry(0.055,0.09,0.4,14),0,[0,-0.24,0]),
   P(new T.BoxGeometry(0.035,0.3,0.03),1,[0,-0.22,0.075]),
   P(new T.CylinderGeometry(0.14,0.11,0.06,16),0,[0,-0.46,0]),
   P(new T.IcosahedronGeometry(0.075,1),2,[0,0,0.075])];
  ankhParts.forEach(p=>{p.pos=[p.pos?p.pos[0]:0,p.pos?p.pos[1]:0,(p.pos?p.pos[2]:0)+0.34]});
  const ankh=k.merge([...ankhParts,P(new T.CircleGeometry(0.3,24),3,[0.05,-0.08,0.02],[0,0,0],[1,1.35,1])],
   [M.ankhGold,M.ankhDeep,M.ankhBoss,M.shadow]);
  // the lotus: a back row of deeper petals, the bright front row, golden stamens, on a lily pad
  const petal=(a,len,w,z,m,y0=-0.12)=>P(new T.SphereGeometry(1,18,10),m,[Math.sin(a)*len*0.75,y0+Math.cos(a)*len*0.75,z],[0,0,-a],[w,len,0.07]);
  const lotus=k.merge([
   petal(-0.3,0.34,0.11,0.08,2),petal(0.3,0.34,0.11,0.08,2),petal(-0.8,0.3,0.1,0.07,2),petal(0.8,0.3,0.1,0.07,2),
   petal(0,0.36,0.12,0.16,0),petal(-0.55,0.32,0.11,0.13,0),petal(0.55,0.32,0.11,0.13,0),petal(-1.05,0.27,0.1,0.1,0),petal(1.05,0.27,0.1,0.1,0),
   petal(-0.28,0.26,0.07,0.2,1),petal(0.28,0.26,0.07,0.2,1),
   P(new T.CylinderGeometry(0.3,0.3,0.03,28),3,[0,-0.35,0.05],[Math.PI/2-0.25,0,0],[1,1,0.36]),
   ...[-0.09,-0.03,0.03,0.09].map((x,i)=>P(new T.SphereGeometry(0.026,8,6),4,[x,-0.05+(i%2)*0.03,0.2])),
   P(new T.SphereGeometry(0.06,10,8),4,[0,-0.14,0.17])],
   [M.pink,M.pinkHi,M.pinkDeep,M.leaf,M.gold]);
  // the pyramid stands up out of the board toward the player: an amber front, gold sides, bright gold ridges, ledges
  // ledges like courses of masonry, a gold capstone with a diamond tip, and a lapis jewel on the face toward the player
  const SQ=Math.PI/4,H=0.68,R0=0.55,z0=0.02,up=g=>{g.rotateY(SQ);g.rotateX(Math.PI/2);return g},rAt=h=>R0*(1-h/H);
  const pyr=up(new T.ConeGeometry(R0,H,4,1));pyr.translate(0,0,z0+H/2);
  const band=h=>{const r=rAt(h),g=up(new T.CylinderGeometry(r*1.02+0.01,r*1.02+0.018,0.024,4,1));g.translate(0,0,z0+h);return P(g,1)};
  const ch=0.17,cap=up(new T.ConeGeometry(rAt(H-ch)*1.06,ch,4,1));cap.translate(0,0,z0+H-ch/2);
  const foot=up(new T.CylinderGeometry(R0*1.04,R0*1.08,0.04,4,1));foot.translate(0,0,z0+0.02);
  const sf=0.707*rAt(0.2),fa=Math.atan2(0.707*R0,H);
  // each side its own finish so the shape reads as solid: the amber face toward the player, a bright gold face on the right,
  // a deeper gold one on the left and the back; polished gold ridges run up all four edges
  const A=0.707*R0,cor=[[-A,-A],[A,-A],[A,A],[-A,A]],apex=new T.Vector3(0,0,z0+H),faceMat=[0,4,7,5];
  const faces=cor.map(([x0,y0],i)=>{const[x1,y1]=cor[(i+1)%4],g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute([x0,y0,z0,x1,y1,z0,apex.x,apex.y,apex.z],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0.5,1],2));g.computeVertexNormals();
   return P(g,faceMat[i])});
  const ridges=cor.map(([x,y])=>{const b0=new T.Vector3(x*1.01,y*1.01,z0),d=apex.clone().sub(b0),L=d.length(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()),
   e=new T.Euler().setFromQuaternion(q),m=b0.clone().add(apex).multiplyScalar(0.5);return P(new T.CylinderGeometry(0.016,0.022,L,8),6,[m.x,m.y,m.z],[e.x,e.y,e.z])});
  const pyramid=k.merge([...faces,...ridges,band(0.12),band(0.25),band(0.38),P(cap,6),P(foot,1),
   P(new T.OctahedronGeometry(0.035,0),3,[0,0,z0+H+0.03]),
   P(new T.SphereGeometry(0.055,14,10),2,[0,-sf-0.005,z0+0.2],[Math.PI/2-fa,0,0],[1,1,0.55]),
   P(new T.TorusGeometry(0.062,0.014,6,20),1,[0,-sf,z0+0.2],[Math.PI/2-fa,0,0])],
   [M.amber,M.goldFlat,M.lapis,M.diamond,M.pyrR,M.pyrL,M.ankhBoss,M.pyrB]);
  // the sun disc: a ruby brilliant in a gold bezel, long and short rays turning about it
  const brill=new T.LatheGeometry([[0,0.02],[0.2,0.05],[0.27,0.17],[0.18,0.27],[0,0.28]].map(([x,y])=>new T.Vector2(x,y)),12);brill.rotateX(Math.PI/2);
  const sun=k.merge([P(brill,0),P(new T.TorusGeometry(0.27,0.035,8,36),1,[0,0,0.16]),P(new T.TorusGeometry(0.32,0.012,6,40),1,[0,0,0.12]),
   ...Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,c=new T.ConeGeometry(0.06,0.15,4);return P(c,1,[Math.sin(a)*0.37,Math.cos(a)*0.37,0.14],[0,0,-a])}),
   ...Array.from({length:8},(_,i)=>{const a=(i+0.5)*Math.PI/4,c=new T.ConeGeometry(0.035,0.09,4);return P(c,1,[Math.sin(a)*0.34,Math.cos(a)*0.34,0.13],[0,0,-a])})],
   [M.ruby,M.gold]);
  // the emerald: an eight-sided step cut in a gold collar, held by four claws
  const emer=new T.LatheGeometry([[0,0.02],[0.3,0.06],[0.35,0.12],[0.36,0.17],[0.3,0.25],[0.24,0.3],[0,0.31]].map(([x,y])=>new T.Vector2(x,y)),8);emer.rotateX(Math.PI/2);emer.rotateZ(Math.PI/8);
  const emerald=k.merge([P(emer,0),P(new T.TorusGeometry(0.36,0.022,6,8),1,[0,0,0.15],[0,0,Math.PI/8]),
   ...[0,1,2,3].map(i=>{const a=i*Math.PI/2+Math.PI/4;return P(new T.ConeGeometry(0.035,0.12,6),1,[Math.sin(a)*0.33,Math.cos(a)*0.33,0.24],[0.6*Math.cos(a),0,-a])})],
   [M.emerald,M.gold]);
  return[scarab,ankh,lotus,pyramid,sun,emerald]},

 // the rainbow orb (colour bomb)
 orb(k,M){const T=k.THREE,P=k.part;return k.merge([P(new T.SphereGeometry(0.3,32,20),0,[0,0,0.3]),P(new T.TorusGeometry(0.31,0.03,8,40),1,[0,0,0.3],[1.2,0,0]),
  P(new T.TorusGeometry(0.31,0.03,8,40),1,[0,0,0.3],[1.2,0,Math.PI/2])],[M.pearl,M.gold])},

 /* obstacles that sit in a slot instead of a charm */
 obstacles(k,M){const T=k.THREE,P=k.part;
  const block=(w,h,r,bev)=>{const s=new T.Shape(),a=w/2;s.moveTo(-a+r,-a);s.lineTo(a-r,-a);s.quadraticCurveTo(a,-a,a,-a+r);s.lineTo(a,a-r);s.quadraticCurveTo(a,a,a-r,a);
   s.lineTo(-a+r,a);s.quadraticCurveTo(-a,a,-a,a-r);s.lineTo(-a,-a+r);s.quadraticCurveTo(-a,-a,-a+r,-a);
   const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:2,curveSegments:4});return g};
  // a ribbon of cloth along a path. at(u) gives [point, outward direction]; it is a little arched across, and frayed at the edges
  const ribbon=(n,at,half,seed)=>{const pos=[],uv=[],ix=[],rows=[-1,-.8,.8,1],fr=i=>{const v=Math.sin(i*12.9898+seed*78.233)*43758.5453;return v-Math.floor(v)-.5};let len=0,last=null;
   for(let i=0;i<=n;i++){const u=i/n,[p,o]=at(u),q=at(Math.min(1,u+.01))[0],b=at(Math.max(0,u-.01))[0],tx=q[0]-b[0],ty=q[1]-b[1],tz=q[2]-b[2];
    // across the strip: at right angles to its run and to the outward direction
    let cx=o[1]*tz-o[2]*ty,cy=o[2]*tx-o[0]*tz,cz=o[0]*ty-o[1]*tx;const l=Math.hypot(cx,cy,cz)||1;cx/=l;cy/=l;cz/=l;if(last)len+=Math.hypot(p[0]-last[0],p[1]-last[1],p[2]-last[2]);last=p;
    rows.forEach((v,k)=>{const edge=Math.abs(v)===1,w=half(u)*v*(edge?1+fr(i*4+k)*.2:1),up=edge?0:.014;pos.push(p[0]+cx*w+o[0]*up,p[1]+cy*w+o[1]*up,p[2]+cz*w+o[2]*up);uv.push(len*2.6+seed*.37,(v+1)/2)});
    if(i<n)for(let k=0;k<3;k++){const e=i*4+k;ix.push(e,e+4,e+1,e+1,e+4,e+5)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g};
  // once round the charm: y is the height, tilt how far it slants, a0..a1 the part of the turn that is made (0 is the front)
  const body=y=>Math.pow(Math.max(.05,1-Math.pow(Math.abs(y)/.56,3)),1/2.2);
  const bandage=(y,tilt,w,a0,a1,lift)=>ribbon(26,u=>{const a=a0+(a1-a0)*u,s=Math.sin(a),c=Math.cos(a),yy=Math.max(-.5,Math.min(.5,y+s*.46*Math.tan(tilt)*.8)),b=body(yy);return[[s*(.455*b+lift),yy,.1+c*(.4*b+lift)],[s*.8,yy*.5,c]]},()=>w/2,y*9+tilt*5+3);
  // the loose end, hanging from the lowest band and curling away at the tip
  const loose=()=>ribbon(10,u=>[[.2+u*.17+Math.sin(u*5)*.02,-.3-u*.2,.4-u*.06+Math.sin(u*4.2)*.07],[.25,-.1,1]],u=>.072*(1-.3*u),7);
  const glyph=(g,m)=>[P(new T.BoxGeometry(0.34,0.04,0.03),m,[0,0.12,0.42]),P(new T.TorusGeometry(0.09,0.025,6,16),m,[0,-0.06,0.42]),P(new T.BoxGeometry(0.04,0.2,0.03),m,[-0.2,-0.06,0.42])];
  return{
   stone1:k.merge([P(block(0.74,0.36,0.08,0.05),0),...glyph(0,1)],[M.sandstone,M.stoneDark]),
   stone2:k.merge([P(block(0.74,0.36,0.08,0.05),0),...glyph(0,1),P(new T.BoxGeometry(0.66,0.05,0.03),1,[0,-0.27,0.42])],[M.stoneDark,M.sandstone]),
   marble1:k.merge([P(block(0.74,0.34,0.12,0.06),0)],[M.marbleCrack]),
   marble2:k.merge([P(block(0.74,0.34,0.12,0.06),0),P(new T.BoxGeometry(0.5,0.05,0.03),1,[0,0,0.41])],[M.marble,M.gold]),
   // a small pharaoh head on a plinth
   bust:k.merge([P(block(0.6,0.12,0.06,0.03),0),P(new T.CylinderGeometry(0.14,0.18,0.12,16),1,[0,0,0.26],[Math.PI/2,0,0]),
    P(new T.SphereGeometry(0.17,20,14),1,[0,0.02,0.4],[0,0,0],[1,1,0.95]),
    P(new T.CylinderGeometry(0.2,0.3,0.36,4,1,true),2,[0,0.04,0.38],[Math.PI/2,Math.PI/4,0],[1,1,0.7]),
    P(new T.BoxGeometry(0.06,0.2,0.05),1,[0,-0.2,0.38])],[M.sandstone,M.gold,M.lapis]),
   // the feather of truth
   feather:k.merge([P(new T.SphereGeometry(1,18,10),0,[0,0.02,0.2],[0,0,0.25],[0.13,0.36,0.035]),P(new T.CylinderGeometry(0.014,0.02,0.7,6),1,[0.03,0,0.23],[0,0,0.25])],[M.feather,M.gold]),
   // a charm wrapped like a mummy: strips of old linen wound round it, crossing over each other, with frayed edges and one
   // loose end. A window is left across the middle, like the slit for a mummy's eyes, to show which charm is inside:
   // it still has to be matched
   wrap:k.merge([bandage(.41,.1,.17,-2.2,2.2,0),bandage(.235,-.17,.145,-2.2,2.2,.014),bandage(-.225,.18,.15,-2.2,2.2,.004),bandage(-.4,-.1,.17,-2.2,2.2,.012),bandage(.0,.74,.085,-1.4,1.4,.034),loose()].map(g=>P(g,0)),[M.bandage]),
   // one strip on its own: these fly off when the charm is unwrapped
   strip:k.merge([P(ribbon(9,u=>{const a=(u-.5)*2.6;return[[Math.sin(a)*.2,0,Math.cos(a)*.2-.12],[Math.sin(a),0,Math.cos(a)]]},u=>.072*(1-.25*Math.pow(Math.abs(u*2-1),3)),11),0)],[M.bandage]),
   sand:k.merge([P(block(0.86,0.02,0.16,0.05),0,[0,0,0.05])],[M.sand])/* spans z 0..0.12; the engine stretches it to each sand depth */}},

 /* the tray: sandstone slab, raised carved rim painted with the band of colours, gold-rimmed medallions at the corners */
 tray(k){const T=k.THREE;
  const band=['#1d4f9a','#e9b949','#2aa198','#e9b949','#b8401f','#e9b949'];
  const rimTex=k.canvasTex(512,64,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f1d79e');g.addColorStop(1,'#c59a5a');x.fillStyle=g;x.fillRect(0,0,w,h);
   for(let i=0;i<w;i+=36)band.forEach((c,j)=>{x.fillStyle=c;x.fillRect(i+j*6,h*0.3,6,h*0.4)});
   x.fillStyle='rgba(90,52,8,.7)';x.fillRect(0,h*0.26,w,3);x.fillRect(0,h*0.72,w,3)},{repeatX:2});
  const stone=k.noiseTex(256,[0xe8cc92,0xcfa866,0xf4e0b0,0xbf9450],0.45);stone.repeat.set(3,3);
  const medal=k.canvasTex(128,128,(x,w)=>{x.fillStyle='#1d4f9a';x.beginPath();x.arc(w/2,w/2,w/2,0,7);x.fill();x.fillStyle='#e9b949';x.beginPath();x.ellipse(w/2,w/2,w*0.2,w*0.26,0,0,7);x.fill();
   x.fillStyle='#b8401f';x.beginPath();x.arc(w/2,w*0.26,w*0.1,0,7);x.fill();x.strokeStyle='#e9b949';x.lineWidth=6;x.beginPath();x.moveTo(w*0.18,w*0.5);x.lineTo(w*0.32,w*0.5);x.moveTo(w*0.68,w*0.5);x.lineTo(w*0.82,w*0.5);x.stroke()});
  const royal=window.Sculpt3D?goldFrame(k):{};
  return{
   slab:new T.MeshStandardMaterial({color:0xffffff,map:stone,roughness:0.85,bumpMap:stone,bumpScale:3}),
   rim:new T.MeshStandardMaterial({color:0xffffff,map:rimTex,roughness:0.6,metalness:0.05}),
   rimSide:new T.MeshStandardMaterial({color:0xd8b375,map:stone,roughness:0.85,bumpMap:stone,bumpScale:3}),
   ridge:new T.MeshStandardMaterial({color:0xe0bd7e,map:stone,roughness:0.7}),
   stud:new T.MeshStandardMaterial({color:0xffc63a,metalness:1,roughness:0.25}),
   floorA:'#14388a',floorB:'#1b46a2',floorEdge:'#06163a',holeCol:'#d4b073',
   medal:new T.MeshStandardMaterial({map:medal,metalness:0.3,roughness:0.35}),
   medalRim:new T.MeshStandardMaterial({color:0xffc63a,metalness:1,roughness:0.22}),
   rimW:0.5,rimH:0.3,medalR:0.36,...royal}}
};
/* the royal frame: a rounded, polished gold moulding with signs cut into it, a gleam that travels round it and small
   glints, and a pharaoh's head in a striped headdress at each corner */
const time={value:0};THEME3D.time=time;let ROYAL=null;
function shimmer(m,T){m.onBeforeCompile=s=>{s.uniforms.uT=time;
  s.vertexShader='varying vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vB=(modelMatrix*vec4(position,1.)).xyz/length(modelMatrix[0].xyz);');
  s.fragmentShader='varying vec3 vB;uniform float uT;float hB(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {float d=vB.x*.72+vB.y*.5,k=mod(d-uT*1.7,19.)-9.5,g=exp(-k*k*2.6);
    vec2 q=vB.xy*5.,c=floor(q),f=fract(q)-.5;float h=hB(c),tw=pow(max(0.,sin(uT*(.7+h)+h*90.)),60.)*step(.78,h);
    float st=max(0.,1.-length(f)*3.2);st=st*st+max(0.,1.-abs(f.x)*16.)*max(0.,1.-abs(f.y)*2.4)*.8+max(0.,1.-abs(f.y)*16.)*max(0.,1.-abs(f.x)*2.4)*.8;
    totalEmissiveRadiance+=diffuseColor.rgb*(g*.2)+vec3(1.,.93,.7)*(tw*st*.55);}`)};return m}
function goldFrame(k){if(ROYAL)return ROYAL;const T=k.THREE;
 // signs pressed into the gold: reeds, water, an eye, a sun, a looped cross, in panels between upright bars
 const sign=k.canvasTex(1024,128,(x,w,h)=>{x.fillStyle='#b8b8b8';x.fillRect(0,0,w,h);const S=64,n=w/S;x.lineCap='round';x.lineJoin='round';
  for(let i=0;i<n;i++){const X=i*S+S/2,Y=h/2;x.strokeStyle='#202020';x.fillStyle='#202020';x.lineWidth=5;x.beginPath();
   const q=i%8;if(q==0){x.ellipse(X,Y-17,8,12,0,0,7);x.moveTo(X,Y-5);x.lineTo(X,Y+28);x.moveTo(X-14,Y+3);x.lineTo(X+14,Y+3)}
   else if(q==1){for(const j of[-14,0,14]){x.moveTo(X-20,Y+j);for(let a=0;a<5;a++)x.lineTo(X-15+a*9,Y+j+(a%2?6:-6))}}
   else if(q==2){x.moveTo(X-21,Y);x.quadraticCurveTo(X,Y-22,X+21,Y);x.quadraticCurveTo(X,Y+15,X-21,Y);x.moveTo(X-4,Y+12);x.lineTo(X-9,Y+27)}
   else if(q==3){x.arc(X,Y,17,0,7);x.moveTo(X+5,Y);x.arc(X,Y,5,0,7)}
   else if(q==4){for(const j of[-12,0,12]){x.moveTo(X+j,Y+26);x.quadraticCurveTo(X+j-9,Y-6,X+j,Y-27);x.quadraticCurveTo(X+j+7,Y-8,X+j,Y+4)}}
   else if(q==5){x.moveTo(X-18,Y+22);x.lineTo(X,Y-22);x.lineTo(X+18,Y+22);x.closePath()}
   else if(q==6){x.ellipse(X,Y+2,11,15,0,0,7);x.moveTo(X,Y-13);x.lineTo(X,Y-24);for(const s of[-1,1]){x.moveTo(X+s*10,Y-4);x.lineTo(X+s*21,Y-14);x.moveTo(X+s*11,Y+4);x.lineTo(X+s*22,Y+4);x.moveTo(X+s*9,Y+12);x.lineTo(X+s*19,Y+22)}}
   else{x.moveTo(X-18,Y-20);x.lineTo(X+18,Y-20);x.moveTo(X-18,Y+20);x.lineTo(X+18,Y+20);x.moveTo(X,Y-20);x.lineTo(X,Y+20)}
   x.stroke();x.strokeStyle='#e8e8e8';x.lineWidth=4;x.beginPath();x.moveTo(i*S,Y-32);x.lineTo(i*S,Y+32);x.stroke()}});
 sign.colorSpace=T.NoColorSpace;sign.wrapS=T.RepeatWrapping;
 const rim=shimmer(new T.MeshStandardMaterial({color:0xf2ae2c,metalness:1,roughness:.3,envMapIntensity:1.15,bumpMap:sign,bumpScale:3.2,emissive:0x1c0f00}),T);
 // the moulding seen end on, from the outer edge (y = +) over the top to the inner edge
 const rimGeo=(len,w,d)=>{const pr=[],h=w/2,t=d/2,arc=(cy,cz,r,a0,a1,n)=>{for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;pr.push([cy+Math.cos(a)*r,cz+Math.sin(a)*r])}};
   pr.push([h+.06,-t]);arc(h-.04,t-.1,.1,0,Math.PI*.86,8);arc(0,t-.12,.135,Math.PI*.8,Math.PI*.2,0);pr.pop();for(let i=0;i<=8;i++){const u=i/8;pr.push([.125-.25*u,t-.055+Math.sin(u*Math.PI)*.055])}arc(-h+.07,t-.06,.075,Math.PI*.14,Math.PI,8);pr.push([-h,-t]);
   const P=[],U=[],I=[],m=pr.length,nx=2,L=len+.12;for(let i=0;i<nx;i++)for(let j=0;j<m;j++){P.push((i-.5)*L,pr[j][0],pr[j][1]);const y=pr[j][0];U.push(i*L/4,Math.abs(y)<.13?.5+y/.25*.62:.02);if(i<nx-1&&j<m-1){const a=i*m+j,b=a+m;I.push(a,a+1,b,b,a+1,b+1)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
 let head=null;const corner=()=>{if(head)return head;const S=window.Sculpt3D(T),L=S.limb,B=S.blob,C=S.lin;head=new T.Group();
  const gold=C(0xffc23a),deep=C(0xc98a18),lapis=C(0x12349a),teal=C(0x1fa39a),red=C(0xb8301c),dark=C(0x120c08);
  // the face is the front of the oval; everything round it is cloth, striped along its folds
  const face=(x,y,z)=>z>.12&&Math.hypot(x/.232,(y-.02)/.285)<1&&y<.245;
  const col=(x,y,z)=>{if(z>.22&&Math.abs(x)<.075&&y<-.235&&y>-.66)return Math.sin(y*70)>-.1?lapis:gold;             // the beard
    if(Math.abs(x)<.06&&y>.27&&z>.22)return y>.47?gold:Math.sin(y*80)>0?teal:gold;                                   // the cobra
    if(face(x,y,z))return gold;if(y>.215&&y<.285&&z>.08)return gold;                                                  // brow band
    if(y<-.56)return[gold,lapis,gold,red,gold,teal][Math.floor(Math.hypot(x,(y+.35)*1.1)*17)%6];                      // the broad collar
    if(Math.abs(x)>.17&&z>.03&&y<-.2)return Math.sin(y*62)>0?lapis:gold;                                              // the hanging ends
    return Math.sin(Math.hypot(x*.85,(y-.1)*1.05)*58+.6)>-.05?gold:lapis};
  const g=S.clay('pharaoh',{cell:.0185,ops:[B([0,.26,-.04],[.35,.3,.28],.04),B([.33,-.06,-.06],[.2,.36,.13],.09).both(),L([.3,-.2,.04],[.23,-.6,.12],.1,.1,.04).both(),
    L([0,-.2,0],[0,-.6,0],.17,.2,.06),B([0,-.66,.02],[.43,.13,.19],.05),B([0,.02,.14],[.232,.29,.21],.02),B([0,-.2,.26],[.1,.07,.08],.06),B([.125,-.02,.235],[.075,.08,.075],.07).both(),
    B([0,.25,.17],[.262,.04,.17],.015),L([.03,.138,.345],[.165,.168,.272],.022,.014,.018).both(),L([0,.12,.345],[0,.015,.395],.02,.034,.025),B([.026,.008,.365],[.022,.018,.025],.012).both(),
    L([0,-.088,.342],[.062,-.1,.318],.0135,.007,.01).both(),L([0,-.114,.336],[.046,-.12,.318],.013,.007,.01).both(),B([.262,.04,.1],[.03,.075,.05],.015).both(),
    L([0,-.25,.27],[0,-.6,.34],.04,.055,.01),L([0,.27,.3],[0,.46,.35],.032,.04,.02),B([0,.4,.335],[.06,.075,.03],.02),B([0,.51,.39],[.042,.036,.065],.02)],col});g.userData.keep=1;
  const skin=shimmer(new T.MeshStandardMaterial({vertexColors:true,metalness:.8,roughness:.3,envMapIntensity:1.45,emissive:0x2e1a04}),T);
  const rim2=shimmer(new T.MeshStandardMaterial({color:0xf2ae2c,metalness:1,roughness:.3,envMapIntensity:1.15,emissive:0x1c0f00}),T);
  const lap=new T.MeshStandardMaterial({color:0x12349a,metalness:.35,roughness:.25,envMapIntensity:1}),skin2=new T.MeshStandardMaterial({color:0xf2ae2c,metalness:.8,roughness:.3,envMapIntensity:1.3,emissive:0x2e1a04});
  const add=(geo,mat,p,r=[0,0,0],sc=[1,1,1])=>{geo.userData.keep=1;const m=new T.Mesh(geo,mat);m.position.set(...p);m.rotation.set(...r);m.scale.set(...sc);head.add(m);return m};add(g,skin,[0,0,0]);
  const white=new T.MeshStandardMaterial({color:0xfff8ea,roughness:.2}),ink=new T.MeshStandardMaterial({color:0x0c0a14,roughness:.25}),ball=new T.SphereGeometry(1,14,10);
  for(const s of[-1,1]){add(ball,ink,[s*.1,.088,.318],[0,s*.35,0],[.072,.036,.03]);add(ball,white,[s*.1,.088,.326],[0,s*.35,0],[.056,.024,.03]);add(ball,ink,[s*.1,.089,.35],[0,s*.3,0],[.023,.024,.012]);
   add(new T.BoxGeometry(.09,.012,.012),ink,[s*.195,.075,.265],[0,s*.75,s*-.12])}
  add(ball,new T.MeshStandardMaterial({color:0xff2438,emissive:0x8a0812,roughness:.08}),[0,.4,.372],[0,0,0],[.028,.036,.018]);
  // a firm, straight mouth: no smile
  const lip=new T.MeshStandardMaterial({color:0x5a3408,metalness:.6,roughness:.4});add(ball,lip,[0,-.092,.333],[0,0,0],[.062,.0085,.02]);add(ball,skin2,[0,-.074,.332],[0,0,0],[.056,.014,.024]);add(ball,skin2,[0,-.112,.326],[0,0,0],[.046,.015,.024]);
  // part of the frame: a square gold block that joins the two edges, a dark blue panel let into it, and the king standing
  // straight in front of it, looking right at you
  const G=new T.Group(),blk=(w,d,z,m,b)=>{const sh=new T.Shape(),a=w/2-b;sh.moveTo(-a,-a);sh.lineTo(a,-a);sh.lineTo(a,a);sh.lineTo(-a,a);sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3});g.userData.keep=1;const o=new T.Mesh(g,m);o.position.z=z+b;G.add(o);return o};
  blk(.66,.5,-.42,rim2,.035);blk(.54,.03,.075,lap,.008);head.scale.setScalar(.4);head.position.set(0,.045,.13);G.add(head);G.userData.turn=0;head=G;return G};
 return ROYAL={rim,rimGeo,corner,stud:new T.MeshStandardMaterial({color:0xf2b432,metalness:1,roughness:.3,envMapIntensity:1.1})}}
window.THEME3D=THEME3D;
})();
