/* Match-three engine: lifelike four-legged beasts for the 3D village, with the joints to move them.
   One horse, built the way a horse is: a deep chest and round hindquarters, a crested neck, a long head with a
   soft muzzle, legs that bend at the knee and the hock and end in hooves, a flowing tail, and (when asked) a horn
   and feathered wings that fold along the back or open to fly. Unicorns, ponies, winged horses and the horse half
   of a centaur are all this horse, coloured and sized differently.
   Every piece is made where it sits in a standing horse, so that moving a joint means turning about that point.
     Beasts3D.horse(THREE, {s, y, z, wings, horn, neck})  -> {parts:[{name, geo, seg, col}], J}
       s: size (1 = a horse 1.55 tall at the withers), y and z: where it stands; neck:false leaves out neck and head
       col names a colour: coat, dark (muzzle), hair (mane and tail), hoof, eye, horn, wing, wingTip
     Beasts3D.pose(THREE, J, q, out)  -> out[seg] = matrix for each body segment, relative to the beast
       q: {walk: 0..1, ph: step phase, gallop: 0..1, neck, head, look, tail, tailLift, breathe, wing: 0..1 open,
           flap, fold, tuck: 0..1 legs folded for flight}
   Coordinates: x across, y up, z forward; feet on y=0. All original designs. */
(function(){
'use strict';
const B={};window.Beasts3D=B;
const TAU=Math.PI*2;

B.horse=function(T,o={}){
 const s=o.s||1,oy=o.y||0,oz=o.z||0,wings=!!o.wings,K=o.span||1,horn=!!o.horn,withNeck=o.neck!==false;
 const ZS=.9,V=(x,y,z)=>new T.Vector3(x*s,y*s+oy,z*ZS*s+oz);   // a shade shorter than drawn, for a compact, deep-bodied horse
 // a soft round blob: radius r, squashed by sx, sy, sz, turned by rx (about x)
 const blob=(x,y,z,r,sx=1,sy=1,sz=1,rx=0,ry=0,a=12,b=8)=>{const g=new T.SphereGeometry(r*s,a,b);g.scale(sx,sy,sz);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);const p=V(x,y,z);g.translate(p.x,p.y,p.z);return g};
 // a tube through points, thickness r(t) along it, squashed across by w (1 = round): the neck, legs and tail
 const tube=(pts,r,w=1,n=16,ring=10)=>{const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),F=c.computeFrenetFrames(n,false),P=[],I=[],f=typeof r==='function'?r:()=>r;
  for(let i=0;i<=n;i++){const t=i/n,q=c.getPointAt(t),rr=Math.max(.002,f(t))*s,A=F.normals[i],Bn=F.binormals[i];
   for(let j=0;j<=ring;j++){const a=j/ring*TAU,u=Math.cos(a)*rr,v=Math.sin(a)*rr;const px=q.x+A.x*u+Bn.x*v,py=q.y+A.y*u+Bn.y*v,pz=q.z+A.z*u+Bn.z*v;P.push(q.x+(px-q.x)*w,py,pz)}}
  for(let i=0;i<n;i++)for(let j=0;j<ring;j++){const a=i*(ring+1)+j,b=a+ring+1;I.push(a,a+1,b,a+1,b+1,b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
 const join=list=>{const gs=list.map(g=>{const q=g.index?g.toNonIndexed():g;if(!q.attributes.normal)q.computeVertexNormals();return q});const out=new T.BufferGeometry();
  for(const a of['position','normal']){let n=0;gs.forEach(g=>n+=g.attributes[a].array.length);const arr=new Float32Array(n);let k=0;gs.forEach(g=>{arr.set(g.attributes[a].array,k);k+=g.attributes[a].array.length});out.setAttribute(a,new T.BufferAttribute(arr,3))}return out};
 const cone=(x,y,z,r,h,rx=0,rz=0,n=8)=>{const g=new T.ConeGeometry(r*s,h*s,n);g.translate(0,h*s/2,0);g.rotateX(rx);g.rotateZ(rz);const p=V(x,y,z);g.translate(p.x,p.y,p.z);return g};
 // the joints, in a standing horse
 const J={s,y:oy,z:oz,neck:V(0,1.3,.62),head:V(0,1.9,1.0),tail:V(0,1.32,-.92),
  shoulder:[V(-.16,1.08,.6),V(.16,1.08,.6)],knee:[V(-.16,.54,.63),V(.16,.54,.63)],hip:[V(-.17,1.18,-.64),V(.17,1.18,-.64)],hock:[V(-.17,.5,-.8),V(.17,.5,-.8)],
  wing:[V(-.17,1.46,.4),V(.17,1.46,.4)],wrist:[V(-.17-1.03*K,1.46,.4),V(.17+1.03*K,1.46,.4)]};
 const parts=[],add=(name,geo,seg,col)=>parts.push({name,geo,seg,col});

 // the body: a long lathe, deeper at the girth, with the belly lower than the back, then shoulders, hips and chest
 {const prof=[[-1.0,.02],[-.97,.17],[-.88,.3],[-.72,.38],[-.45,.4],[-.15,.4],[.15,.41],[.42,.4],[.62,.36],[.8,.28],[.92,.16],[.97,.02]];
  const g=new T.LatheGeometry(new T.SplineCurve(prof.map(([z,r])=>new T.Vector2(r,z))).getPoints(26).map(v=>new T.Vector2(Math.max(.002,v.x),v.y)),18);
  const p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);// lathe axis is y: make it z
   const along=y;let X=-x*.86,Y=z;Y*=Y<0?1.22:.97;X*=1.05;Y+=.045*Math.cos(along*2.2)-.03*Math.max(0,along-.4)*4*(Y>0?1:0);   // a deep belly, the back dipping behind the withers
   p.setXYZ(i,X*s,(1.14+Y)*s+oy,along*ZS*s+oz)}
  g.computeVertexNormals();
  add('body',join([g,blob(.12,1.2,-.6,.27,.62,1.0,1.1),blob(-.12,1.2,-.6,.27,.62,1.0,1.1),blob(0,1.31,-.74,.2,1.2,.62,1.05),
   blob(.11,1.16,.5,.24,.55,1.1,.85,.25),blob(-.11,1.16,.5,.24,.55,1.1,.85,.25),blob(0,1.04,.7,.25,.82,.95,.7),blob(0,1.42,.4,.15,.9,.55,1.4)]),'body','coat')}
 if(withNeck){
  // the neck, flattened from side to side with a crest along the top
  add('neck',join([tube([[0,1.06,.6],[0,1.4,.8],[0,1.72,.95],[0,1.93,1.03]],t=>.33-.2*t,.6,14,12),tube([[0,1.32,.4],[0,1.6,.66],[0,1.84,.86],[0,1.99,.97]],t=>.13-.06*t,.62,12,8)]),'neck','coat');
  // the mane falls to one side of the crest
  const m=[];for(let i=0;i<9;i++){const t=i/8,y=1.38+t*.62,z=.56+t*.44;m.push(blob(.05,y+.02,z-.02,.085,.45,1.25,.9,-.6),blob(.09,y-.09,z-.06,.07,.35,1.5,.75,-.4))}
  add('mane',join(m),'neck','hair');
  // the head: skull, cheek, a long face narrowing to the muzzle
  const h=J.head,H=(x,y,z)=>[x,(h.y-oy)/s+y,(h.z-oz)/s+z];
  add('head',join([blob(...H(0,.02,.04),.15,.82,.95,1),blob(...H(0,-.1,.06),.15,.72,.85,1.05),tube([H(0,0,.08),H(0,-.16,.28),H(0,-.3,.44)],t=>.12-.025*t,.78,10,12),
   cone(...H(.07,.13,-.02),.045,.19,-.35,-.25,6),cone(...H(-.07,.13,-.02),.045,.19,-.35,.25,6)]),'head','coat');
  add('muzzle',join([blob(...H(0,-.32,.47),.1,.85,.8,.95),blob(...H(0,-.38,.4),.075,.75,.6,.9)]),'head','dark');
  add('eyes',join([blob(...H(.105,.04,.12),.026,.6,1,1),blob(...H(-.105,.04,.12),.026,.6,1,1),blob(...H(.04,-.3,.53),.02,1,.8,.8),blob(...H(-.04,-.3,.53),.02,1,.8,.8)]),'head','eye');
  add('forelock',join([blob(...H(0,.13,.1),.07,.7,.6,1.3,.9),blob(...H(.02,.06,.18),.05,.6,.5,1.3,1.1)]),'head','hair');
  if(horn)add('horn',join([cone(...H(0,.13,.15),.04,.5,.62,0,10),tube(Array.from({length:12},(_,i)=>{const t=i/11,a=t*TAU*2.5,r=.04*(1-t);return H(Math.cos(a)*r,.15+Math.cos(.62)*.48*t+Math.sin(a)*r*.3,.15+Math.sin(.62)*.48*t)}),.009,1,30,5)]),'head','horn')}
 // legs: forearm and cannon in front, gaskin and cannon behind, each ending in a pastern and a hoof
 for(const k of[0,1]){const x=k?.16:-.16,xh=k?.17:-.17,L=k?'R':'L';
  add('arm'+L,join([tube([[x,1.1,.6],[x,.84,.62],[x,.55,.63]],t=>.15-.08*t,.85,8,10),blob(x,.9,.61,.135,.8,1.4,1)]),'f'+L,'coat');
  add('shin'+L,join([blob(x,.54,.635,.07,.95,1,1),tube([[x,.54,.635],[x,.3,.645],[x,.14,.66]],t=>.066-.012*t,1,6,8),blob(x,.13,.66,.066,.9,1,1.05),tube([[x,.13,.66],[x,.07,.69],[x,.06,.7]],.05,1,4,8)]),'f'+L+'2','coat');
  add('hoof'+L,(()=>{const g=new T.CylinderGeometry(.06*s,.08*s,.09*s,12);const p=V(x,.045,.71);g.translate(p.x,p.y,p.z);return g})(),'f'+L+'2','hoof');
  add('thigh'+L,join([blob(xh,1.0,-.62,.23,.7,1.35,1.1),blob(xh*.9,.82,-.66,.14,.8,1.3,1),tube([[xh,.98,-.62],[xh,.74,-.72],[xh,.5,-.8]],t=>.15-.08*t,.8,8,10)]),'h'+L,'coat');
  add('hshin'+L,join([blob(xh,.5,-.8,.075,.9,1,1.15),tube([[xh,.5,-.8],[xh,.3,-.78],[xh,.14,-.76]],t=>.066-.012*t,1,6,8),blob(xh,.13,-.76,.066,.9,1,1.05),tube([[xh,.13,-.76],[xh,.07,-.73],[xh,.06,-.72]],.05,1,4,8)]),'h'+L+'2','coat');
  add('hhoof'+L,(()=>{const g=new T.CylinderGeometry(.06*s,.08*s,.09*s,12);const p=V(xh,.045,-.71);g.translate(p.x,p.y,p.z);return g})(),'h'+L+'2','hoof')}
 // the tail: a short dock, then long hair that falls and fans a little
 add('tail',join([tube([[0,1.32,-.92],[0,1.24,-1.04],[0,1.1,-1.1]],t=>.075-.02*t,1,6,8),tube([[0,1.22,-1.04],[0,.92,-1.16],[.02,.55,-1.14],[.03,.28,-1.08]],t=>.06+.07*Math.sin(Math.min(1,t*1.2)*Math.PI)*(1-t*.5)+.01,.55,16,10),
  tube([[.04,1.18,-1.06],[.07,.86,-1.12],[.08,.5,-1.08]],t=>.035+.03*Math.sin(t*Math.PI),.6,10,6)]),'tail','hair');
 // wings: an arm with three rows of feathers, and a hand with the long flight feathers fanned from the wrist
 if(wings)for(const k of[0,1]){const sg=k?1:-1,L=k?'R':'L',w=J.wing[k],wx=(w.x)/s,wy=(w.y-oy)/s,wz=(w.z-oz)/s,inner=[],outer=[];
  const feather=(list,x,y,z,len,wd,yaw)=>{const g=new T.SphereGeometry(1,8,4);g.scale(wd*s,.016*s,len*s/2);g.translate(0,0,-len*s/2);g.rotateY(yaw);const p=V(x,y,z);g.translate(p.x,p.y,p.z);list.push(g)};
  inner.push(tube([[wx,wy,wz],[wx+sg*.5*K,wy+.03,wz+.04],[wx+sg*1.03*K,wy,wz]],t=>.06-.025*t,1,8,8));
  for(let i=0;i<8;i++){const u=(.08+i*.135)*K,F=.75+.25*K;feather(inner,wx+sg*u,wy-.012,wz-.02,(.62-.03*i)*F,.12*F,sg*.06);feather(inner,wx+sg*(u+.06*K),wy+.006,wz+.02,.38*F,.11*F,sg*.04);feather(inner,wx+sg*u,wy+.02,wz+.05,.22*F,.1*F,0)}
  add('wing'+L,join(inner),'w'+L,'wing');
  const ex=(J.wrist[k].x)/s;outer.push(tube([[ex,wy,wz],[ex+sg*.25*K,wy+.01,wz+.02],[ex+sg*.45*K,wy,wz-.02]],t=>.04-.02*t,1,6,6));
  for(let i=0;i<10;i++){const t=i/9,a=sg*(.1+t*1.32),len=(.62+.42*Math.sin(t*Math.PI*.75))*K;feather(outer,ex+sg*(.03+.04*i)*K,wy-.01+i*.002,wz+.01,len,.075*(.7+.3*K),a)}
  for(let i=0;i<6;i++)feather(outer,ex+sg*.06*i*K,wy+.018,wz+.04,.26*(.7+.3*K),.06*(.7+.3*K),sg*(.2+i*.15));
  add('wingTip'+L,join(outer),'w'+L+'2','wingTip')}
 return{parts,J}};

/* ---------- the joints, every frame ---------- */
const smooth=x=>x*x*(3-2*x);
B.pose=function(T,J,q,out){
 const M=T.Matrix4,tmp=new M(),R=new M(),Q=new M();
 const about=(parent,p,rx,ry,rz,o)=>{o.copy(parent).multiply(tmp.makeTranslation(p.x,p.y,p.z));R.makeRotationFromEuler(B._e.set(rx||0,ry||0,rz||0,'YXZ'));o.multiply(R).multiply(tmp.makeTranslation(-p.x,-p.y,-p.z));return o};
 const g=(k)=>out[k]||(out[k]=new M());
 const body=g('body');body.identity();B.init(T);
 const br=q.breathe||0,walk=q.walk||0,gal=q.gallop||0,ph=q.ph||0;
 // walking: four beats, hind then fore on each side; the body rises and falls a little and the head nods with each step
 const bob=walk*(.025*Math.cos(ph*TAU*2))+gal*.07*Math.sin(ph*TAU);body.makeTranslation(0,bob*J.s,0);if(br)body.multiply(Q.makeScale(1+br*.012,1+br*.012,1));
 if(gal)body.multiply(Q.makeRotationX(-.06*Math.cos(ph*TAU)*gal));
 const nod=walk*.07*Math.sin(ph*TAU*2-.6)+gal*.12*Math.sin(ph*TAU);
 about(body,J.neck,(q.neck||0)+nod,q.look||0,0,g('neck'));about(g('neck'),J.head,(q.head||0)-nod*.4,(q.look||0)*.4,0,g('head'));
 const legs=[['fL',J.shoulder[0],J.knee[0],.25,1],['fR',J.shoulder[1],J.knee[1],.75,1],['hL',J.hip[0],J.hock[0],0,0],['hR',J.hip[1],J.hock[1],.5,0]];
 const tuck=q.tuck||0;
 for(const[k,top,mid,off,front]of legs){let u=((ph+off+(gal?(front?.1:0):0))%1+1)%1,a,b;
  // stance (feet on the ground, moving back) for 60% of a step, then the swing forward with the joint folded
  if(u<.6){const t=u/.6;a=-.32*(1-2*t);b=front?0:.06}else{const t=(u-.6)/.4;a=.32-.64*smooth(t);b=Math.sin(t*Math.PI)*(front?.95:-.75)}
  a*=walk+gal*1.6;b*=walk+gal*1.3;
  // in the air: forelegs folded up under the chest, hind legs trailing
  if(tuck){a=a*(1-tuck)+(front?-.75:.55)*tuck;b=b*(1-tuck)+(front?1.9:-.35)*tuck}
  about(body,top,a,0,0,g(k));about(g(k),mid,b,0,0,g(k+'2'))}
 const sw=q.tail||0;about(body,J.tail,-(q.tailLift||0)-.05*walk,sw,0,g('tail'));
 // wings: folded flat along the back, or open; open wings flap up and down and the hand folds on the way up
 const op=q.wing||0,flap=q.flap||0,fold=q.fold||0;
 for(const k of[0,1]){const sg=k?1:-1,p=J.wing[k],w=J.wrist[k];
  const yaw=sg*(1-op)*1.5,roll=-(1-op)*1.05,dih=sg*(op*flap-(1-op)*.12);
  const W=g('w'+(k?'R':'L'));W.copy(body).multiply(tmp.makeTranslation(sg*(1-op)*.25*J.s,-(1-op)*.05*J.s,0)).multiply(tmp.makeTranslation(p.x,p.y,p.z)).multiply(Q.makeRotationY(yaw)).multiply(R.makeRotationZ(dih)).multiply(B._m.makeRotationX(roll)).multiply(tmp.makeTranslation(-p.x,-p.y,-p.z));
  about(W,w,0,sg*(op*fold*.7+(1-op)*.08),-sg*(op*fold*.5+(1-op)*.05),g('w'+(k?'R':'L')+'2'))}
 return out};
B._e=null;B._m=null;
B.init=T=>{if(!B._e){B._e=new T.Euler();B._m=new T.Matrix4()}};
})();
