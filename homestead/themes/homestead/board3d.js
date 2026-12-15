/* Stars of the Homestead: the 3D look of the puzzle board.
   A moon, a star and four woodland charms in glass, gold and enamel, on a table of carved oak and silver. Everything here is
   theme art; the engine (engine/board3d.js) does the drawing and motion.

   Units: one board cell = 1. x runs right, y runs up the board, z comes up out of the board toward the player.
   Each builder gets `k`, the engine's kit: THREE, merge(), part(), canvasTex(), noiseTex(). */
(function(){
const THEME3D={
 name:'homestead',
 // moonlight through leaves: a soft pale key light from the upper left, a cool sky fill, green bounce from the moss
 light:{key:0xfff4dc,keyI:2.6,keyDir:[-0.55,0.75,1.0],sky:0xd4e8f0,ground:0x3f6a44,hemiI:0.95,exposure:1.06,
  env:{top:0xeaf4f6,horizon:0xa8d0a0,bottom:0x0c1e14,sun:0xfffbe8,panels:0xe4f2ff},flash:0xeaf6ff},
 tilt:20,           // degrees the board leans away from the player
 sandH:[0,0.07,0.11,0.15],
 sandCol:[0,0xb48c56,0x86562e,0x4e3524],   // fallen leaves, deep leaves, dark leaf mould
 gemColors:[0x5aa0ff,0xffd54a,0xff7ab8,0xffa347,0xff5a4a,0x5fe39a],
 specialGlow:{1:0xf4f8ff,2:0xf4f8ff,3:0xd8ecff,4:0xffd060,6:0xffe9a8},
 // a buried cauldron seen through the leaves: a soft dark round pot on three feet, with a faint silver outline
 buried:{color:0x140d06,opacity:0.8,edge:0xe8f0ff,edgeI:0.5,draw(x,w,h,edge){x.save();const cx=w/2,s=Math.min(w,h*.95),Y=h/2+s*.04;x.fillStyle=x.strokeStyle='#fff';x.lineJoin='round';
  const pot=()=>{x.beginPath();x.moveTo(cx-s*.3,Y-s*.25);x.bezierCurveTo(cx-s*.56,Y+s*.02,cx-s*.4,Y+s*.36,cx,Y+s*.36);x.bezierCurveTo(cx+s*.4,Y+s*.36,cx+s*.56,Y+s*.02,cx+s*.3,Y-s*.25);x.closePath()},
   rim=()=>{x.beginPath();x.ellipse(cx,Y-s*.27,s*.36,s*.085,0,0,7)},feet=()=>{x.beginPath();for(const d of[-1,1]){x.moveTo(cx+d*s*.2,Y+s*.28);x.lineTo(cx+d*s*.3,Y+s*.44)}},arch=()=>{x.beginPath();x.arc(cx,Y-s*.24,s*.31,Math.PI,0)};
  if(edge){x.shadowColor='#fff';x.shadowBlur=w*.05;x.lineWidth=w*.03;pot();x.stroke();rim();x.stroke();feet();x.stroke();x.restore();return}
  x.shadowColor='#fff';x.shadowBlur=w*.06;pot();x.fill();rim();x.fill();x.lineCap='round';x.lineWidth=s*.09;feet();x.stroke();x.lineWidth=s*.035;arch();x.stroke();
  x.shadowBlur=0;x.globalCompositeOperation='destination-out';x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=s*.03;rim();x.stroke();x.beginPath();x.arc(cx-s*.2,Y,s*.14,2.2,3.9);x.stroke();x.restore()}},

materials(k){const T=k.THREE;
  const gem=(c,o={})=>new T.MeshPhysicalMaterial(Object.assign({color:c,metalness:0.05,roughness:0.12,clearcoat:1,clearcoatRoughness:0.06,
   envMapIntensity:1.5,specularIntensity:1,ior:1.7,emissive:new T.Color(c).multiplyScalar(0.10)},o));
  const std=o=>new T.MeshStandardMaterial(o);
  const grain=(base,dark,light)=>k.canvasTex(128,128,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<46;i++){x.strokeStyle=i%3?dark:light;x.globalAlpha=.16+Math.random()*.3;x.lineWidth=1+Math.random()*2.4;const X=Math.random()*w;
    x.beginPath();x.moveTo(X,-4);x.bezierCurveTo(X+6-Math.random()*12,h*.3,X+6-Math.random()*12,h*.7,X,h+4);x.stroke()}x.globalAlpha=1},{repeatX:1,repeatY:1});
  const rock=k.noiseTex(128,[0xd4d8d8,0xa8b0b2,0xeef2f0],0.45),wood=grain('#b98a58','#4e3014','#e8c490');
  // a drift of fallen leaves, painted one over another
  const leaves=k.canvasTex(256,256,(x,w)=>{x.fillStyle='#b8a48c';x.fillRect(0,0,w,w);let s=5;const R=()=>(s=(s*16807)%2147483647)/2147483647;
   for(let i=0;i<120;i++){const X=R()*w,Y=R()*w,a=R()*7,l=15+R()*13,c=['#ffffff','#f4dcc0','#e8c4a0','#fff0c8','#d8b090'][i%5];for(const[ox,oy]of[[0,0],[w,0],[-w,0],[0,w],[0,-w]]){x.save();x.translate(X+ox,Y+oy);x.rotate(a);x.shadowColor='rgba(40,20,5,.6)';x.shadowBlur=5;x.shadowOffsetY=2;x.fillStyle=c;
     x.beginPath();x.moveTo(-l,0);x.quadraticCurveTo(-l*.2,-l*.72,l,0);x.quadraticCurveTo(-l*.2,l*.72,-l,0);x.fill();x.shadowBlur=0;x.shadowOffsetY=0;x.strokeStyle='rgba(90,50,20,.5)';x.lineWidth=1.4;x.beginPath();x.moveTo(-l*1.15,0);x.lineTo(l*.8,0);for(const q of[-.4,0,.35]){x.moveTo(l*q,0);x.lineTo(l*(q+.24),-l*.24);x.moveTo(l*q,0);x.lineTo(l*(q+.24),l*.24)}x.stroke();x.restore()}}},{repeatX:1,repeatY:1});
  const moon=k.noiseTex(128,[0xfffdf0,0xeeeae0,0xffffff],0.3);
  return{
   blue:gem(0x3d88ff,{roughness:.14}),
   gold:new T.MeshPhysicalMaterial({color:0xffcc1e,metalness:.3,roughness:.2,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.5,emissive:0x8a5a00,emissiveIntensity:.8,flatShading:true}),goldEdge:std({color:0xffe68a,metalness:1,roughness:.16,envMapIntensity:1.9}),
   pink:gem(0xff5aa4,{roughness:.28}),pinkHi:gem(0xff9ccb,{roughness:.28}),pollen:std({color:0xffd23c,roughness:.45,emissive:0x5a3c00}),
   amber:gem(0xff8a14,{roughness:.14}),cup:std({color:0x9a5a22,map:wood,roughness:.7,bumpMap:wood,bumpScale:3}),cupDk:std({color:0x6a3a14,roughness:.8}),
   red:gem(0xe61408,{roughness:.16}),spot:std({color:0xfffaf0,roughness:.45}),gill:std({color:0xf0dcb8,roughness:.8}),stem:std({color:0xfff2d8,roughness:.55}),
   leaf:gem(0x22b04c,{roughness:.22,clearcoat:.8}),vein:gem(0xa8f0a0,{roughness:.3}),
   pearl:new T.MeshPhysicalMaterial({color:0xffffff,map:moon,roughness:.35,clearcoat:.7,emissive:0xfff6d8,emissiveIntensity:.42,envMapIntensity:1}),crater:std({color:0xd2cede,roughness:.7,emissive:0x8a86a0,emissiveIntensity:.25}),
   r0:gem(0xff4a4a,{emissiveIntensity:2.4}),r1:gem(0xffb02a,{emissiveIntensity:2.4}),r2:gem(0x4fdc6a,{emissiveIntensity:2.4}),r3:gem(0x3aa0ff,{emissiveIntensity:2.4}),r4:gem(0xa860ff,{emissiveIntensity:2.4}),
   granite:std({color:0x9aa6a6,map:rock,roughness:.92,bumpMap:rock,bumpScale:3}),graniteDk:std({color:0x66747a,map:rock,roughness:.92,bumpMap:rock,bumpScale:3}),crack:std({color:0x2a3434,roughness:1}),moss:std({color:0x5f9440,roughness:1}),
   iron:std({color:0x8a94a0,metalness:1,roughness:.36,envMapIntensity:1.3}),silver:std({color:0xe4ecf4,metalness:1,roughness:.2,envMapIntensity:1.6}),
   vine:std({color:0x4a7a34,roughness:.7}),bramble:std({color:0x5a4a2c,roughness:.85}),brambleDk:std({color:0x34402a,roughness:.85}),thorn:std({color:0xb89060,roughness:.6}),green:std({color:0x3f8a3c,roughness:.6,side:T.DoubleSide}),greenHi:std({color:0x7cc050,roughness:.6,side:T.DoubleSide}),berry:gem(0x7a2a8a,{roughness:.2}),
   oak:std({color:0xd0a068,map:wood,roughness:.75,bumpMap:wood,bumpScale:3}),oakDk:std({color:0x8a6038,map:wood,roughness:.8,bumpMap:wood,bumpScale:3}),eye:std({color:0xffd24a,roughness:.25,emissive:0x5a3a00}),ink:std({color:0x140c06,roughness:.2}),
   stone:new T.MeshPhysicalMaterial({color:0xf4f8ff,roughness:.16,clearcoat:1,emissive:0xbcd4ff,emissiveIntensity:.5,envMapIntensity:1.5}),silk:std({color:0xf2f0fa,roughness:.5,emissive:0x5a586a,emissiveIntensity:.4}),
   litter:std({color:0xffffff,map:leaves,roughness:1,bumpMap:leaves,bumpScale:4})}},

 /* shapes made here: a tube that can taper and flare, and a way to tip several parts over together */
 tools(k){const T=k.THREE,P=k.part;
  const tube=(pts,rad,{n=30,ring=16,t0=0,t1=1,cap=0}={})=>{const C=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),F=C.computeFrenetFrames(200,false),p=[],q=[],u=[],ix=[];
   for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,c=C.getPointAt(t),f=Math.round(t*200),A=F.normals[f],B=F.binormals[f],r=rad(t);
    for(let j=0;j<=ring;j++){const a=j/ring*Math.PI*2,x=Math.cos(a),y=Math.sin(a),N=[A.x*x+B.x*y,A.y*x+B.y*y,A.z*x+B.z*y];p.push(c.x+N[0]*r,c.y+N[1]*r,c.z+N[2]*r);q.push(...N);u.push(j/ring,t)}}
   const m=ring+1;for(let i=0;i<n;i++)for(let j=0;j<ring;j++){const a=i*m+j;ix.push(a,a+1,a+m,a+1,a+m+1,a+m)}
   if(cap){const c=C.getPointAt(t1),d=C.getTangentAt(t1),o=p.length/3,b=n*m;p.push(c.x-d.x*cap,c.y-d.y*cap,c.z-d.z*cap);q.push(d.x,d.y,d.z);u.push(.5,.5);for(let j=0;j<ring;j++)ix.push(b+j,b+j+1,o)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return g};
  const group=(parts,rot=[0,0,0],pos=[0,0,0],s=1)=>{const M=new T.Matrix4().compose(new T.Vector3(...pos),new T.Quaternion().setFromEuler(new T.Euler(...rot)),new T.Vector3(s,s,s));
   return parts.map(o=>{const g=o.geo.clone(),m=new T.Matrix4().compose(new T.Vector3(...(o.pos||[0,0,0])),new T.Quaternion().setFromEuler(new T.Euler(...(o.rot||[0,0,0]))),new T.Vector3(...(o.scl||[1,1,1])));g.applyMatrix4(m).applyMatrix4(M);return P(g,o.m)})};
  const rod=(a,b,r0,r1=r0,sg=8)=>{const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),g=new T.CylinderGeometry(r1,r0,d.length(),sg);g.translate(0,d.length()/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate(A.x,A.y,A.z);return g};
  // a rough boulder: a ball pushed in and out, the same way wherever its faces meet
  const boulder=(r,rough,sq)=>{const g=new T.IcosahedronGeometry(r,3),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i)/r,y=a.getY(i)/r,z=a.getZ(i)/r,f=1+rough*(Math.sin(x*5.1+y*2.3)+Math.sin(y*6.3+z*3.1+1)+Math.sin(z*5.7+x*4.2+2))/3;a.setXYZ(i,x*r*f*sq[0],y*r*f*sq[1],z*r*f*sq[2])}g.computeVertexNormals();return g};
  return{tube,group,rod,boulder}},

 /* the six charms, one merged model each, in the same order as NAMES */
 // more sets of charms, in the order blue, yellow, pink, orange, red, green (names: SETS in page/charms.js). The last is for monster battles
 sets:[null,(k,G)=>Charms3D.set(k,[G[0],G[1],'planet','sun','comet','galaxy']),(k,G)=>Charms3D.set(k,['star4',G[1],'star8','burst','shoot','star3']),(k,G)=>Charms3D.set(k,['frost','bolt','bite','fireball','swipe','vine'])],
 gems(k,M){const T=k.THREE,P=k.part,{tube,group,rod}=this.tools(k),ball=(r,a=16,b=12)=>new T.SphereGeometry(r,a,b),PI=Math.PI;
  // the crescent moon: one plump curve of blue glass, drawn to a point at both ends
  const A0=1.16,A1=PI*2-.62,mp=Array.from({length:15},(_,i)=>{const a=A0+(A1-A0)*i/14;return[.07+Math.cos(a)*.275,-.01+Math.sin(a)*.275,.24]}),mr=t=>.165*Math.pow(Math.sin(PI*Math.min(.999,Math.max(.001,t))),.72)+.004;
  const moon=k.merge([P(tube(mp,mr,{n:54,ring:22}),0)],[M.blue]);
  // the star: five cut points of gold, each with a ridge down the middle, in a bright rim
  const ring=(R0,r0)=>Array.from({length:10},(_,i)=>{const a=i*PI/5,r=i%2?r0:R0;return[Math.sin(a)*r,Math.cos(a)*r]}),sg=(R0,r0,top,side,bot)=>{const q=ring(R0,r0),p=[];q.forEach((a,i)=>{const b=q[(i+1)%10];p.push(0,0,top,...b,side,...a,side,...a,side,...b,side,...b,bot,...a,side,...b,bot,...a,bot)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(p.length/3*2).fill(.5),2));g.computeVertexNormals();return g};
  const q=ring(.452,.2),star=k.merge([P(sg(.43,.19,.5,.25,.1),0),...q.map((a,i)=>{const b=q[(i+1)%10];return P(rod([...a,.23],[...b,.23],.026,.026,8),1)}),...q.map(a=>P(ball(.027,10,8),1,[...a,.23]))],[M.gold,M.goldEdge]);
  // the wild rose: five cupped petals, a smaller ring inside, and a golden heart
  const rose=[];for(let i=0;i<5;i++){const a=i*PI*2/5;rose.push(...group([P(ball(1,20,14),0,[0,.245,.2],[-.36,0,0],[.178,.2,.062]),P(ball(1,12,8),1,[0,.255,.262],[-.36,0,0],[.07,.13,.02])],[0,0,a]));rose.push(...group([P(ball(1,16,10),1,[0,.12,.275],[-.75,0,0],[.092,.1,.034])],[0,0,a+PI/5]))}
  for(let i=0;i<11;i++){const a=i*PI*2/11;rose.push(P(rod([0,0,.29],[Math.sin(a)*.115,Math.cos(a)*.115,.375],.007,.007,5),2),P(ball(.018,8,6),2,[Math.sin(a)*.115,Math.cos(a)*.115,.38]))}rose.push(P(ball(.07,16,10),2,[0,0,.31],[0,0,0],[1,1,.8]));
  // the acorn, lying over on its side: a polished amber nut in a scaly wooden cup
  const nut=new T.LatheGeometry([[.001,-.4],[.02,-.36],[.07,-.32],[.16,-.23],[.215,-.1],[.225,.02],[.2,.1]].map(a=>new T.Vector2(...a)),28),cup=new T.SphereGeometry(.262,26,12,0,PI*2,0,PI*.56),scales=[];
  for(let r=0;r<4;r++){const t=.5+r*.33,n=[7,11,14,15][r];for(let i=0;i<n;i++){const a=(i+(r%2)/2)/n*PI*2;scales.push(P(ball(.044,8,6),2,[Math.sin(t)*Math.cos(a)*.262,.07+Math.cos(t)*.262*.82,Math.sin(t)*Math.sin(a)*.262],[0,-a,0],[.7,1,1]))}}
  const acorn=k.merge(group([P(nut,0),P(cup,1,[0,.07,0],[0,0,0],[1,.82,1]),...scales,P(new T.TorusGeometry(.245,.03,8,30),1,[0,.055,0],[PI/2,0,0]),P(rod([0,.27,0],[.045,.4,0],.034,.026),1)],[.2,0,-.66],[-.02,-.02,.27],1.1),[M.amber,M.cup,M.cupDk]);
  // the toadstool: a shining red cap with raised white spots on a cream stalk
  const cap=new T.LatheGeometry([[.001,.27],[.12,.255],[.24,.2],[.335,.1],[.385,-.02],[.375,-.06],[.34,-.07]].reverse().map(a=>new T.Vector2(...a)),34),under=new T.LatheGeometry([[.345,-.068],[.2,-.045],[.1,-.05]].reverse().map(a=>new T.Vector2(...a)),30),stalk=new T.LatheGeometry([[.001,-.46],[.15,-.455],[.17,-.41],[.125,-.3],[.095,-.16],[.1,-.04]].map(a=>new T.Vector2(...a)),22);
  const onCap=(a,t,r)=>{const R=.385*Math.sin(t),y=-.02+.29*Math.cos(t);return P(ball(r,14,10),1,[Math.sin(a)*R,y,Math.cos(a)*R],[t,a,0],[1,.35,1])},rotY=o=>o;
  const spots=[[0,.78,.07],[.62,1.12,.052],[-.66,1.1,.058],[1.15,.8,.05],[-1.2,.74,.055],[0,.2,.06],[.14,1.36,.042],[2.2,.7,.06],[-2.3,.8,.06],[1.45,1.3,.04],[-1.5,1.32,.04]].map(a=>rotY(onCap(...a)));
  const toad=k.merge(group([P(cap,0),...spots,P(under,2),P(stalk,3),P(new T.TorusGeometry(.108,.026,8,22),3,[0,-.15,0],[PI/2,0,0])],[.42,0,0],[0,.07,.27],1.04),[M.red,M.spot,M.gill,M.stem]);
  // the oak leaf: a wavy-edged leaf of green glass with raised veins
  const L=new T.Shape(),half=[[0,.45],[.085,.42],[.1,.33],[.065,.275],[.17,.3],[.225,.21],[.16,.125],[.1,.1],[.215,.11],[.265,.0],[.19,-.075],[.11,-.085],[.2,-.1],[.215,-.2],[.12,-.25],[.03,-.24],[.022,-.3]],pts=[...half,...half.slice().reverse().map(([a,b])=>[-a,b])];
  L.moveTo(...pts[0]);new T.SplineCurve(pts.map(a=>new T.Vector2(...a))).getPoints(110).forEach(a=>L.lineTo(a.x,a.y));
  const lg=new T.ExtrudeGeometry(L,{depth:.06,bevelEnabled:true,bevelSize:.03,bevelThickness:.045,bevelSegments:4,curveSegments:4});{const a=lg.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,a.getZ(i)-a.getX(i)*a.getX(i)*1.1-Math.pow(a.getY(i),2)*.25);lg.computeVertexNormals()}
  const vz=(x,y)=>.105-x*x*1.1-y*y*.25,vn=(x0,y0,x1,y1,r)=>P(rod([x0,y0,vz(x0,y0)],[x1,y1,vz(x1,y1)],r,r*.45,7),1),veins=[vn(0,-.28,0,0,.024),vn(0,0,0,.38,.018)];for(const s of[-1,1])veins.push(vn(0,.14,s*.15,.23,.012),vn(0,-.02,s*.19,.03,.013),vn(0,-.17,s*.15,-.15,.012));
  const leaf=k.merge(group([P(lg,0),...veins,P(rod([0,-.27,.06],[.015,-.47,.03],.032,.026),1)],[.12,0,-.5],[0,0,.2],1.06),[M.leaf,M.vein]);
  return[moon,star,k.merge(rose,[M.pink,M.pinkHi,M.pollen]),acorn,toad,leaf]},

 // the rainbow moon: a glowing full moon inside five bright rings
 orb(k,M){const T=k.THREE,P=k.part,b=(r)=>new T.SphereGeometry(r,14,10),at=(x,y,r)=>P(b(r),1,[x,y,.3+Math.sqrt(Math.max(0,.0625-x*x-y*y))*.96],[-Math.asin(y/.25)*.9,Math.asin(x/.25)*.9,0],[1,1,.28]);
  return k.merge([P(new T.SphereGeometry(.25,30,22),0,[0,0,.3]),at(-.08,.08,.06),at(.09,-.02,.07),at(-.05,-.11,.04),at(.06,.13,.034),at(-.15,-.03,.028),
   ...[0,1,2,3,4].map(i=>P(new T.TorusGeometry(.43-i*.0385,.0215,8,48),2+i,[0,0,.2+i*.012]))],[M.pearl,M.crater,M.r0,M.r1,M.r2,M.r3,M.r4])},

 /* obstacles that sit in a slot instead of a charm */
 obstacles(k,M){const T=k.THREE,P=k.part,{tube,group,rod,boulder}=this.tools(k),PI=Math.PI,ball=(r,a=14,b=10)=>new T.SphereGeometry(r,a,b);
  const block=(w,h,r,bev)=>{const s=new T.Shape(),a=w/2;s.moveTo(-a+r,-a);s.lineTo(a-r,-a);s.quadraticCurveTo(a,-a,a,-a+r);s.lineTo(a,a-r);s.quadraticCurveTo(a,a,a-r,a);
   s.lineTo(-a+r,a);s.quadraticCurveTo(-a,a,-a,a-r);s.lineTo(-a,-a+r);s.quadraticCurveTo(-a,-a,-a+r,-a);
   return new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:2,curveSegments:4})};
  // a small leaf, folded a little along its middle
  const leafG=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,.62,-.1,.16,0,0,0,0,-1,0,0,0,0,-.62,-.1,.16,0,0,0,.62,-.1,.16,0,1,.1,0,0,0,0,1,.1,-.62,-.1,.16],3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(24).fill(.5),2));g.computeVertexNormals();return g})();
  const lf=(x,y,z,a,s,m,tip=-.4)=>P(leafG,m,[x,y,z],[tip,0,a],[s,s,s]);
  const crack=(p,z)=>p.slice(1).map(([x,y],i)=>P(rod([...p[i],z],[x,y,z],.016,.016,5),1));
  const bump=[[-.3,.3,.1],[-.2,.35,.08],[-.36,.2,.07],[.3,-.31,.08],[.35,-.22,.06]].map(([x,y,r])=>P(ball(r,10,8),2,[x,y,.42],[0,0,0],[1.2,1,.45]));
  const strap=(x,y,w,h)=>P(new T.BoxGeometry(w,h,.06),3,[x,y,.475]),riv=(x,y)=>P(ball(.035,10,8),4,[x,y,.51],[0,0,0],[1,1,.7]);
  // a bramble hedge: thorny stems wound over each other, with leaves and a few dark berries
  const stem=(a,b,c,d,m,r=.042)=>{const p=[a,b,c,d],C=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q)));return{g:P(tube(p,()=>r,{n:22,ring:8}),m),C}};
  const hedge=silver=>{const S=[[[-.44,-.36,.12],[-.2,-.05,.42],[.16,.12,.4],[.44,.36,.12]],[[-.44,.3,.12],[-.14,.16,.46],[.12,-.14,.44],[.42,-.36,.12]],[[-.46,-.04,.12],[-.16,-.2,.36],[.1,.28,.36],[.46,.06,.12]],[[-.1,-.45,.12],[.06,-.2,.46],[-.1,.14,.46],[.08,.45,.12]],[[-.34,-.44,.12],[-.34,-.1,.34],[-.28,.18,.34],[-.36,.44,.12]],[[.34,-.44,.12],[.3,-.12,.34],[.34,.16,.34],[.3,.44,.12]]].map((p,i)=>stem(...p,i%2,.046)),o=S.map(s=>s.g);
   S.forEach((s,i)=>{for(let j=0;j<7;j++){const t=.1+j*.135,c=s.C.getPointAt(t),d=s.C.getTangentAt(t),a=j*2.1+i,n=new T.Vector3(Math.cos(a)*-d.y,Math.cos(a)*d.x,.75).normalize();o.push(P(rod([c.x,c.y,c.z],[c.x+n.x*(silver?.17:.13),c.y+n.y*(silver?.17:.13),c.z+n.z*(silver?.15:.11)],silver?.03:.024,.002,6),2))}});
   [[-.28,.02,.42,.7],[.24,.24,.42,-.8],[.02,-.3,.46,2.4],[-.2,.34,.4,.2],[.3,-.1,.43,-1.9],[-.3,-.3,.38,2.9],[.06,.06,.53,-.4],[.36,.4,.3,-.6],[-.4,.18,.3,1.2],[.18,-.4,.34,-2.6]].forEach(([x,y,z,a],i)=>o.push(lf(x,y,z,a,.1+.02*(i%3),3+i%2)));
   [[-.1,.24,.46],[-.05,.2,.49],[.22,-.24,.46],[.27,-.28,.44]].forEach(p=>o.push(P(ball(.04,10,8),5,p)));return k.merge(o,[M.bramble,M.brambleDk,silver?M.silver:M.thorn,M.green,M.greenHi,M.berry])};
  const feathers=[];for(let r=0;r<4;r++)for(let i=0;i<4-(r>2?1:0);i++){const n=4-(r>2?1:0),x=(i-(n-1)/2)*.1;feathers.push(P(ball(.055,10,8),r%2?1:2,[x,.02-r*.085,.472-Math.abs(x)*.5-r*.006],[.3,0,0],[.9,1.1,.45]))}
  const body=new T.LatheGeometry([[.001,-.36],[.19,-.36],[.25,-.24],[.265,-.06],[.24,.1],[.235,.2],[.22,.32],[.14,.41],[.001,.435]].map(a=>new T.Vector2(...a)),26);
  return{
   stone1:k.merge([P(block(.76,.34,.12,.05),0,[0,0,.04]),...crack([[-.22,.34],[-.06,.16],[-.14,.02],[.07,-.12],[.02,-.34]],.43),...crack([[.07,-.12],[.24,-.06],[.34,-.14]],.43),...bump],[M.granite,M.crack,M.moss]),
   stone2:k.merge([P(block(.76,.34,.12,.05),0,[0,0,.04]),strap(0,.2,.88,.13),strap(0,-.2,.88,.13),strap(-.2,0,.11,.86),strap(.2,0,.11,.86),...[-.2,.2].flatMap(x=>[-.2,.2].map(y=>riv(x,y))),...[-.37,.37].flatMap(x=>[-.2,.2].map(y=>riv(x,y)))],[M.graniteDk,M.crack,M.moss,M.iron,M.silver]),
   marble1:hedge(false),marble2:hedge(true),
   // a carved owl: ear tufts, great round eyes, folded wings and rows of feathers
   bust:k.merge([P(block(.56,.1,.06,.03),1),...group([P(body,0,[0,0,0],[0,0,0],[1,1,.82])],[0,0,0],[0,.02,.26]),...[-1,1].flatMap(s=>[P(new T.ConeGeometry(.07,.2,6),1,[s*.15,.44,.3],[0,0,-s*.35]),P(ball(1,16,12),1,[s*.235,-.06,.3],[.1,s*.4,s*.12],[.07,.23,.13]),P(new T.CylinderGeometry(.118,.13,.05,22),2,[s*.105,.215,.455],[PI/2,0,0]),P(ball(.088,18,12),3,[s*.105,.215,.475],[0,0,0],[1,1,.5]),P(ball(.046,14,10),4,[s*.1,.212,.52],[0,0,0],[1,1,.5]),P(ball(.014,8,6),5,[s*.1-.02,.235,.545]),P(ball(.05,10,8),5,[s*.09,-.35,.4],[0,0,0],[1,.6,1.2])]),
    P(new T.ConeGeometry(.045,.13,5),5,[0,.125,.5],[PI-.35,0,0]),...feathers],[M.oak,M.oakDk,M.cutOak||M.stem,M.eye,M.ink,M.silver]),
   // a moonstone in silk: a glowing white ball caught in the strands of a web
   feather:k.merge([P(ball(.215,28,20),0,[0,0,.32]),...Array.from({length:8},(_,i)=>{const a=i*PI/4+.2;return P(tube([[Math.cos(a)*.47,Math.sin(a)*.47,.08],[Math.cos(a+.1)*.33,Math.sin(a+.1)*.33,.2],[Math.cos(a+.25)*.2,Math.sin(a+.25)*.2,.42],[Math.cos(a+.5)*.07,Math.sin(a+.5)*.07,.535]],t=>.017-.006*t,{n:14,ring:6}),1)}),
    ...[[.4,.12],[.31,.2]].flatMap(([r,z])=>Array.from({length:8},(_,i)=>{const a=i*PI/4+.2,b=a+PI/4,m=(a+b)/2;return P(tube([[Math.cos(a)*r,Math.sin(a)*r,z],[Math.cos(m)*r*.84,Math.sin(m)*r*.84,z],[Math.cos(b)*r,Math.sin(b)*r,z]],()=>.009,{n:6,ring:5}),1)}))],[M.stone,M.silk]),
   // ivy wound over a charm
   wrap:k.merge([P(tube([[-.45,-.35,.12],[-.22,-.12,.48],[.2,.12,.52],[.45,.35,.12]],()=>.036,{n:26,ring:8}),0),P(tube([[-.45,.35,.12],[-.18,.17,.52],[.2,-.16,.5],[.45,-.35,.12]],()=>.036,{n:26,ring:8}),0),P(tube([[.05,.46,.1],[.1,.24,.46],[-.06,-.2,.52],[-.06,-.46,.1]],()=>.026,{n:24,ring:7}),0),
    ...[[-.33,-.26,.36,2.4],[-.14,-.02,.56,.9],[.1,.1,.58,-.7],[.33,.24,.38,-1],[-.32,.28,.38,.8],[-.08,.12,.58,2.6],[.14,-.1,.58,-2.2],[.34,-.25,.36,-2.3],[.1,.34,.36,.1],[-.07,-.34,.36,3]].map(([x,y,z,a],i)=>lf(x,y,z,a,.13+.02*(i%3),1+i%2))],[M.vine,M.green,M.greenHi]),
   sand:k.merge([P(block(0.86,0.02,0.16,0.05),0,[0,0,0.05])],[M.litter])/* spans z 0..0.12; the engine stretches it to each depth */}},

 /* the tray: a table of dark moss and oak, edged with carved oak and silver, a gold star in a silver wreath at each corner */
 tray(k){const T=k.THREE,moss=k.noiseTex(256,[0x2c4a30,0x203a26,0x3a5c38,0x18301e],0.45);moss.repeat.set(3,3);
  const frame=oakFrame(k),std=o=>new T.MeshStandardMaterial(o);
  return{slab:std({color:0xffffff,map:moss,roughness:.95,bumpMap:moss,bumpScale:3}),rim:std({color:0x7a5a36,roughness:.8}),rimSide:std({color:0x54401f,roughness:.9}),
   ridge:std({color:0x4e4426,roughness:.75}),stud:std({color:0xdfe8f0,metalness:1,roughness:.25}),
   floorA:'#1c2c20',floorB:'#28392a',floorEdge:'#08140c',holeCol:'#3f6a42',
   medal:std({color:0x2a5a3c,metalness:.6,roughness:.4}),medalRim:std({color:0xdfe8f0,metalness:1,roughness:.22}),
   rimW:0.5,rimH:0.3,medalR:0.36,...frame}}
};
/* the oak frame: half-round logs with moons, stars, leaves and acorns carved in them, and silver bands with rivets; a gleam
   travels over the silver now and then. At each corner a gold star sits in a wreath of silver leaves on a dark green stone */
const time={value:0};THEME3D.time=time;let FRAME=null;
function gleam(m){m.onBeforeCompile=s=>{s.uniforms.uT=time;
  s.vertexShader='varying vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vB=(modelMatrix*vec4(position,1.)).xyz/length(modelMatrix[0].xyz);');
  s.fragmentShader='varying vec3 vB;uniform float uT;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {float d=vB.x*.72+vB.y*.5,k=mod(d-uT*1.7,19.)-9.5;totalEmissiveRadiance+=diffuseColor.rgb*metalnessFactor*exp(-k*k*2.6)*.3;}`)};return m}
function oakFrame(k){if(FRAME)return FRAME;const T=k.THREE,W=1024,H=256,BAND=256;let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const sheet=f=>{seed=11;const t=k.canvasTex(W,H,f);t.wrapS=T.RepeatWrapping;return t},bands=(x,f)=>{for(let X=BAND/2;X<W;X+=BAND)f(X-26,52)};
 // carved signs between the bands: a moon, a star, a leaf, an acorn
 const signs=(x,c,lw)=>{x.strokeStyle=x.fillStyle=c;x.lineWidth=lw;x.lineCap='round';x.lineJoin='round';for(let i=0;i<4;i++){const X=i*BAND,Y=H/2,o=i||.001;x.beginPath();x.save();x.translate(X+(i?0:0),Y);
   for(const dx of i?[0]:[0,W]){x.save();x.translate(dx,0);x.beginPath();
   if(i==0){x.arc(0,0,25,.9,5.4);x.moveTo(Math.cos(5.4)*25,Math.sin(5.4)*25);x.quadraticCurveTo(-12,-2,Math.cos(.9)*25,Math.sin(.9)*25)}
   else if(i==1)for(let j=0;j<=10;j++){const a=j*Math.PI/5,r=j%2?11:27;x.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}
   else if(i==2){x.moveTo(-38,4);x.lineTo(30,0);x.moveTo(-22,2);x.quadraticCurveTo(0,-30,36,0);x.quadraticCurveTo(0,30,-22,2)}
   else{x.moveTo(-12,-20);x.quadraticCurveTo(-32,0,-12,20);x.lineTo(-6,20);x.lineTo(-6,-20);x.closePath();x.moveTo(-6,-15);x.quadraticCurveTo(22,-14,32,0);x.quadraticCurveTo(22,14,-6,15)}
   x.stroke();x.restore()}x.restore()}};
 const map=sheet((x,w,h)=>{x.fillStyle='#7a5c34';x.fillRect(0,0,w,h);for(let i=0;i<150;i++){x.strokeStyle=R()<.6?'#3a2810':'#b0905c';x.globalAlpha=.12+R()*.3;x.lineWidth=1+R()*3;const Y=R()*h;x.beginPath();x.moveTo(0,Y);for(let a=0;a<=w;a+=64)x.lineTo(a,Y+(a%w?R()*8-4:0));x.stroke()}
   for(let i=0;i<5;i++){const X=R()*w,Y=h*(.25+R()*.5);x.globalAlpha=.5;x.strokeStyle='#2c1c0a';x.lineWidth=3;for(let r=4;r<16;r+=5){x.beginPath();x.ellipse(X,Y,r*1.5,r*.7,0,0,7);x.stroke()}}x.globalAlpha=1;signs(x,'#1c1406',13);signs(x,'#f0dc9a',5);
   bands(x,(X,b)=>{const g=x.createLinearGradient(X,0,X+b,0);g.addColorStop(0,'#7c8894');g.addColorStop(.2,'#f4f8fc');g.addColorStop(.8,'#c4d0da');g.addColorStop(1,'#6a7682');x.fillStyle=g;x.fillRect(X,0,b,h);x.fillStyle='#ffffff';for(let y=h*.1;y<h;y+=h*.2){x.beginPath();x.arc(X+b/2,y,8,0,7);x.fill()}})});
 const data=f=>{const t=sheet(f);t.colorSpace=T.NoColorSpace;return t};
 const metal=data((x,w,h)=>{x.fillStyle='#00d800';x.fillRect(0,0,w,h);bands(x,(X,b)=>{x.fillStyle='#0050ff';x.fillRect(X,0,b,h)})});
 const bump=data((x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);for(let i=0;i<120;i++){x.strokeStyle=R()<.5?'#606060':'#989898';x.lineWidth=1+R()*3;const Y=R()*h;x.beginPath();x.moveTo(0,Y);x.lineTo(w,Y);x.stroke()}signs(x,'#181818',11);
   bands(x,(X,b)=>{x.fillStyle='#d0d0d0';x.fillRect(X,0,b,h);x.fillStyle='#ffffff';for(let y=h*.1;y<h;y+=h*.2){x.beginPath();x.arc(X+b/2,y,8,0,7);x.fill()}})});
 const rim=gleam(new T.MeshStandardMaterial({color:0xffffff,map,metalness:1,metalnessMap:metal,roughness:1,roughnessMap:metal,bumpMap:bump,bumpScale:3,envMapIntensity:1.2}));
 // a half-round log seen end on, from the outer edge over the top to the inner edge
 const rimGeo=(len,w,d)=>{const pr=[],h=w/2,t=d/2;pr.push([h+.05,-t]);for(let i=0;i<=14;i++){const a=Math.PI*i/14;pr.push([Math.cos(a)*(h+.03),t-.17+Math.sin(a)*.2])}pr.push([-h,-t]);
  const p=[],u=[],ix=[],m=pr.length,L=len+.1;for(let i=0;i<2;i++)for(let j=0;j<m;j++){p.push((i-.5)*L,pr[j][0],pr[j][1]);u.push((i-.5)*L/4.5,j/(m-1));if(!i&&j<m-1){const a=j,b=a+m;ix.push(a,a+1,b,b,a+1,b+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g};
 const silver=gleam(new T.MeshStandardMaterial({color:0xdfe8f0,metalness:1,roughness:.24,envMapIntensity:1.4}));
 let set=null;const corner=()=>{if(set)return set;const G=new T.Group(),add=(g,m,p=[0,0,0],r=[0,0,0],s=[1,1,1])=>{g.userData.keep=1;const o=new T.Mesh(g,m);o.position.set(...p);o.rotation.set(...r);o.scale.set(...s);G.add(o);return o},PI=Math.PI;
  const blk=(w,d,z,m,b)=>{const sh=new T.Shape(),a=w/2-b;sh.moveTo(-a,-a);sh.lineTo(a,-a);sh.lineTo(a,a);sh.lineTo(-a,a);sh.closePath();add(new T.ExtrudeGeometry(sh,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3}),m,[0,0,z+b])};
  const oak=new T.MeshStandardMaterial({color:0x6a4c28,roughness:.7}),stone=new T.MeshPhysicalMaterial({color:0x0f4a30,roughness:.15,clearcoat:1,envMapIntensity:1.3}),gold=new T.MeshPhysicalMaterial({color:0xffd24a,metalness:.8,roughness:.18,clearcoat:1,envMapIntensity:1.8,emissive:0x4a3400,flatShading:true});
  blk(.68,.5,-.42,silver,.035);blk(.56,.03,.075,oak,.008);add(new T.SphereGeometry(.235,30,14),stone,[0,0,.085],[0,0,0],[1,1,.32]);add(new T.TorusGeometry(.238,.026,10,40),silver,[0,0,.11]);
  for(let i=0;i<10;i++){const a=i*PI/5+.31;add(new T.SphereGeometry(1,12,8),silver,[Math.sin(a)*.172,Math.cos(a)*.172,.145],[0,0,-a+.75],[.026,.058,.02])}   // a wreath of silver leaves
  const v=[];for(let i=0;i<10;i++){const c=j=>{const a=j*PI/5,r=j%2?.056:.132;return[Math.sin(a)*r,Math.cos(a)*r,0]};v.push(0,0,.07,...c(i+1),...c(i))}const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(v,3));sg.computeVertexNormals();add(sg,gold,[0,0,.168]);
  for(const x of[-1,1])for(const y of[-1,1])add(new T.SphereGeometry(.034,12,8),silver,[x*.225,y*.225,.115]);
  G.userData.turn=0;return set=G};
 return FRAME={rim,rimGeo,corner,stud:silver}}
window.THEME3D=THEME3D;
})();
