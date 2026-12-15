/* Treasures of the Nile: the monsters in 3D, sculpted with engine/sculpt3d.js. Each one is a handful of smooth, muscled
   parts on pivots, with teeth, claws, horns and rags added, and its own animation that says how the parts move while it
   prowls, waits, roars or is beaten. The engine places them on the journey and in the battle panel; another theme
   pack gives its own creatures here (a troll, a wolf pack...).
   Size: about 3 to 4 units long, facing +z, standing on y = 0. All original designs. */
(function(){
let S=null;
const rnd=(i,k=0)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)},rr=(a,b,i,k)=>a+(b-a)*rnd(i,k);
const THEME_FOES={
 build(id,k){const T=k.THREE;if(!S)S=window.Sculpt3D(T);
  const mesh=(g,m,p=[0,0,0],r=[0,0,0],s=1)=>{const o=new T.Mesh(g,m);o.position.set(...p);o.rotation.set(...r);if(s.length)o.scale.set(...s);else o.scale.setScalar(s);o.castShadow=true;return o};
  const piv=(p=[0,0,0],par)=>{const g=new T.Group();g.position.set(...p);if(par)par.add(g);return g};
  const L=S.limb,B=S.blob,C=S.lin,mix=S.mix,nz=S.noise;
  const root=new T.Group(),P={};root.userData.top=2.8;
  const light=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
  const gold=S.hide({kind:'bone',sc:9,bump:.012,amt:.55,rough:.36,metal:.55,env:1.1,rim:0x5a3a10});
  const goldCol=(x,y,z,nx,ny,nzz,s)=>mix(C(0x3a2408),C(0xd89a2c),s*(.55+.45*nz(x*7,y*7,z*7)));
  // a soft halo of light round an eye or a flame
  const halo=k.foeHalo||(k.foeHalo=k.canvasTex(64,64,(x,w)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.55)');g.addColorStop(.45,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(255,255,255,0)');x.clearRect(0,0,w,w);x.fillStyle=g;x.fillRect(0,0,w,w)}));
  const flare=(par,p,size,col,op=.8)=>{const s=new T.Sprite(new T.SpriteMaterial({map:halo,color:col,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));s.position.set(...p);s.scale.setScalar(size);par.add(s);return s};
  P.eyes=[];
  // steady movement: steps add up as it walks, so the legs slow down and stop with the body instead of racing when the
  // speed changes; a roar swells and fades instead of switching on and off
  const mv={last:null,w:0,step:0,roar:0,wag:0},move=(t,m,w,rate)=>{const dt=mv.last==null?0:Math.max(0,Math.min(.1,t-mv.last));mv.last=t;mv.w+=(w-mv.w)*Math.min(1,dt*3.5);mv.step+=dt*rate*mv.w;mv.roar+=((m==='taunt'?1:0)-mv.roar)*Math.min(1,dt*6);mv.wag+=dt*(1+mv.roar*1.6);return mv};
  // a burning eye sunk in its socket: a slit of darkness, and light that spills out
  const eye=(par,x,y,z,r,col,hot,slit=true)=>{for(const s of[-1,1]){const e=piv([s*x,y,z],par);e.rotation.set(0,s*.25,s*.5);e.scale.set(1.35,.72,1);e.add(mesh(new T.SphereGeometry(r,16,12),light(col)),mesh(new T.SphereGeometry(r*.66,14,10),light(hot),[0,0,r*.42]));if(slit)e.add(mesh(new T.SphereGeometry(r*.5,10,8),light(0x080000),[0,0,r*.9],[0,0,s*-.5],[.3,1.5,.6]));P.eyes.push(flare(par,[s*x*1.02,y,z+r*1.5],r*9,col))}};
  // motes that rise off a monster: embers, flies, ghost-light
  const motes=(n,col,size,box,rise)=>{const g=new T.BufferGeometry(),p=new Float32Array(n*3),m=new T.PointsMaterial({map:halo,color:col,size,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});g.setAttribute('position',new T.BufferAttribute(p,3));g.boundingBox=new T.Box3(new T.Vector3(-.2,.5,-.2),new T.Vector3(.2,.9,.2)); // faded motes are parked far away: keep them out of the camera's measurements
   const o=new T.Points(g,m);o.frustumCulled=false;root.add(o);
   return t=>{m.size=size*root.getWorldScale(_w).x;for(let i=0;i<n;i++){const u=(t*rr(.25,.6,i,1)*rise+rnd(i,2))%1,a=rnd(i,3)*6.283+t*rr(-.7,.7,i,4);p[i*3]=Math.cos(a)*box[0]*rr(.35,1,i,5);p[i*3+1]=box[1]+u*box[3];p[i*3+2]=Math.sin(a)*box[2]*rr(.35,1,i,6);if(u>.92)p[i*3+1]=-99}g.attributes.position.needsUpdate=true}},_w=new T.Vector3();

  /* ================= the Sand Jackal: a starved hound of the tombs, with embers burning between its ribs ================= */
  if(id==='jackal'){
   const coat=S.hide({kind:'fur',sc:34,bump:.03,amt:.62,glow:0xff4a08,rim:0x7a2c08,rough:.88}),horn=S.hide({kind:'bone',sc:22,bump:.008,amt:.3,rough:.42,rim:0x40200a}),tuft=S.hide({kind:'fur',sc:20,bump:.02,amt:.4,rim:0x8a3208,rough:.9});
   const dark=C(0x1c1512),grey=C(0x4a3a30),skin=C(0x6b4e3e),fur=(x,y,z,nx,ny,nzz,s)=>mix(mix(dark,grey,nz(x*5,y*5,z*5)*.8),skin,Math.max(0,-ny)*.55);
   const b=piv([0,1.4,0],root);P.body=b;
   const rib=(x,y,z)=>{const m=Math.max(0,Math.min(1,(Math.abs(x)-.12)*7))*Math.max(0,Math.min(1,(z+.12)*6))*Math.max(0,Math.min(1,(.95-z)*6))*Math.max(0,Math.min(1,(.46-y)*5))*Math.max(0,Math.min(1,(y+.42)*6));return m*(.5+.5*Math.sin(z*27+y*4.5))};
   b.add(mesh(S.clay('jk-body',{cell:.036,ops:[B([0,.08,.45],[.38,.54,.62],.14),L([0,.14,.1],[0,.2,-.62],.25,.17,.16),B([0,.1,-.82],[.27,.31,.34],.12),L([0,.58,.8],[0,.42,-.1],.1,.075,.1),L([0,.42,-.1],[0,.4,-.9],.075,.08,.08),L([.2,.62,.62],[.35,.06,.74],.15,.21,.1).both(),B([.27,-.04,-.84],[.17,.37,.29],.09).both(),L([0,.36,.8],[0,.46,1.14],.32,.25,.14),L([.1,.52,-.75],[.3,.2,-.9],.09,.12,.07).both()],
    disp:(x,y,z)=>rib(x,y,z)*.04+(nz(x*9,y*9,z*9)-.5)*.022,col:(x,y,z,nx,ny,nzz,s)=>{const r=rib(x,y,z),c=mix(fur(x,y,z,nx,ny,nzz,s),C(0x8a6a52),r<.4&&Math.abs(x)>.16&&z>-.1&&y<.4?.28:0);return[c[0],c[1],c[2],r>.62&&y<.3?(r-.62)*1.9:0]}}),coat));
   const n=piv([0,.44,1.06],b);P.neck=n;n.add(mesh(S.clay('jk-neck',{cell:.036,ops:[L([0,-.08,-.16],[0,.1,.36],.28,.19,.08),L([.12,-.1,.02],[.07,-.02,.36],.1,.08,.06).both()],disp:(x,y,z)=>(nz(x*9,y*9,z*9)-.5)*.03,col:fur}),coat));
   const h=piv([0,.14,.4],n);P.head=h;h.scale.setScalar(1.3);
   // the skull shows through: heavy brows, sunken eyes, hollow cheeks and a wrinkled, snarling muzzle
   h.add(mesh(S.clay('jk-head',{cell:.0195,ops:[B([0,.1,-.02],[.235,.215,.3],.05),L([0,.04,.2],[0,-.035,.8],.155,.085,.09),L([0,.145,.16],[0,.04,.78],.07,.045,.07),B([0,.0,.89],[.07,.055,.055],.03),L([.045,.175,.33],[.23,.3,.1],.055,.06,.05).both(),L([.22,.0,.2],[.13,-.05,.52],.07,.045,.06).both(),B([.12,.115,.315],[.085,.052,.085],.03).dig().both(),B([.235,-.09,.42],[.08,.085,.16],.06).dig().both(),B([0,-.2,.55],[.085,.1,.4],.05).dig(),B([.034,.005,.945],[.018,.016,.03],.012).dig().both()],
    disp:(x,y,z)=>(z>.35&&z<.8&&Math.abs(x)>.04&&y>-.08?Math.sin(z*62+Math.abs(x)*34)*.0075*Math.min(1,(z-.35)*8):0)+(nz(x*17,y*17,z*17)-.5)*.012,
    col:(x,y,z,nx,ny,nzz,s)=>{let c=fur(x,y,z,nx,ny,nzz,s);const bone=Math.max(0,Math.min(1,(nz(x*7+3,y*7,z*7)-.5)*16))*(z>.12?1:.15);c=mix(c,C(0xc4a67e),bone*.85*(y>.2?.15:1));if(z>.84)c=C(0x0c0808);if(y<-.07&&z>.15)c=mix(c,C(0x5a1410),.8);const d=Math.hypot(Math.abs(x)-.12,y-.115,(z-.33)*.7);return[c[0],c[1],c[2],d<.13?(.13-d)*3.4:0]}}),coat));
   eye(h,.118,.112,.3,.036,0xff3a08,0xffd060);
   const tooth=(x,y,z,l,dn,i)=>({p:[x,y,z],d:[x*.5,dn,.18],l,r:.014+l*.085,b:[0,0,-.12*dn],c0:0x7a5a34,c1:0xf4e6c4}),up=[],low=[];
   for(const s of[-1,1]){up.push(tooth(s*.07,-.045,.76,.25,-1,1),tooth(s*.028,-.07,.84,.075,-1,2));for(let i=0;i<6;i++)up.push(tooth(s*(.088+i*.008),-.05,.67-i*.07,rr(.07,.13,i,s+2),-1,i));low.push(tooth(s*.052,.015,.62,.19,1,3),tooth(s*.02,.02,.67,.06,1,4));for(let i=0;i<5;i++)low.push(tooth(s*(.066+i*.009),.01,.53-i*.07,rr(.06,.11,i,s+5),1,i))}
   h.add(mesh(S.spikes('jk-up',up),horn));
   const jaw=piv([0,-.1,.1],h);P.jaw=jaw;jaw.add(mesh(S.clay('jk-jaw',{cell:.0195,ops:[L([0,-.05,.1],[0,-.045,.64],.085,.052,.05),L([.15,.03,-.04],[.07,-.05,.32],.06,.05,.05).both(),B([0,.04,.36],[.05,.05,.34],.04).dig()],disp:(x,y,z)=>(nz(x*15,y*15,z*15)-.5)*.014,col:(x,y,z,nx,ny,nzz,s)=>ny>.2?C(0x4a0f0c):fur(x,y,z,nx,ny,nzz,s)}),coat),mesh(S.spikes('jk-low',low),horn),
    mesh(S.clay('jk-tongue',{cell:.018,ops:[L([0,.0,.1],[0,.035,.4],.05,.045,.04),L([0,.035,.4],[.015,-.03,.66],.044,.028,.04),L([0,.06,.1],[0,.085,.45],.012,.008,.02).dig()],col:()=>C(0x9a1c1c)}),S.hide({kind:'bone',sc:40,bump:.004,amt:.2,rough:.25})));
   // ropes of drool between the fangs
   P.drool=[-1,1].map((s,i)=>{const o=mesh(new T.ConeGeometry(.008,.26,5),new T.MeshStandardMaterial({color:0xffe8c8,transparent:true,opacity:.5,roughness:.05}),[s*.066,-.2,.75],[Math.PI,0,0]);h.add(o);return o});
   // tall, torn ears laid half back
   for(const s of[-1,1]){const e=mesh(S.sheet('jk-ear',12,8,(u,v)=>{const tear=(u>.4&&u<.5&&v>.35?.5:1)*(u>.66&&u<.74&&v<-.4?.55:1),w=.15*Math.pow(Math.sin(Math.PI*Math.min(1,u*.86+.17)),.8)*(1-u*.35)*tear;return{p:[v*w,u*.74,-.02-v*v*w*-.9+u*u*-.2],c:mix(mix(C(0x1c1512),C(0x6e2c22),Math.max(0,1-Math.abs(v)*1.5)*.8),C(0x0c0808),u*u)}}),S.hide({kind:'fur',sc:30,bump:.015,amt:.4,rim:0x7a2c08,side:T.DoubleSide}),[s*.15,.24,-.08],[-.28,s*.35,s*-.3]);h.add(e)}
   // the mane: hundreds of stiff, dark spikes of fur down the neck and back
   const hair=(key,N,at)=>{const l=[];for(let i=0;i<N;i++)l.push(at(i));return S.spikes(key,l,{seg:4,rings:3})},DK=0x0e0a09,TIP=0x6a3a1e;
   b.add(mesh(hair('jk-mane',130,i=>{const t=rnd(i,1),z=1.1-t*1.95,a=(rnd(i,2)-.5)*2*(1.15-t*.6),R=z>.2?.3:.2,y=.36+(z>.2?.16:.12);return{p:[Math.sin(a)*R,y+Math.cos(a)*R*.55-.06,z],d:[Math.sin(a)*.9,.85,-.75],l:rr(.2,.46,i,3)*(1.15-t*.45),r:rr(.022,.042,i,4),b:[0,-.28,-.45],c0:DK,c1:TIP,flat:.5}}),tuft));
   n.add(mesh(hair('jk-ruff',95,i=>{const a=(rnd(i,1)-.5)*4.6,z=rr(-.16,.3,i,2),R=.22-z*.1;return{p:[Math.sin(a)*R,.02+z*.3+Math.cos(a)*R,z],d:[Math.sin(a),Math.cos(a)*.9,-.8],l:rr(.18,.42,i,3),r:rr(.02,.038,i,4),b:[0,-.25,-.4],c0:DK,c1:TIP,flat:.5}}),tuft));
   h.add(mesh(hair('jk-brow',34,i=>{const a=(rnd(i,1)-.5)*2.6;return{p:[Math.sin(a)*.2,.12+Math.cos(a)*.16,rr(-.2,.04,i,2)],d:[Math.sin(a)*.8,.6,-1],l:rr(.14,.3,i,3),r:.022,b:[0,.1,-.2],c0:DK,c1:TIP,flat:.5}}),tuft));
   // long, wasted legs with hooked claws
   const claws=(key,z,y)=>S.spikes(key,[-1,0,1].map(i=>({p:[i*.075,y,z+(i?0:.03)],d:[i*.25,-.12,1],l:.2,r:.032,b:[0,-.55,0],c0:0x1a1210,c1:0xcdb48a})),{seg:6,rings:5}),toes=(y,z)=>[-1,0,1].map(i=>L([i*.05,y+.05,z],[i*.075,y,z+.19+(i?0:.03)],.052,.04,.03));
   const fore=S.clay('jk-fore',{cell:.03,ops:[L([0,.02,0],[.02,-.5,-.14],.15,.095,.08),L([.02,-.5,-.14],[0,-1.08,.04],.1,.056,.05),B([.02,-.5,-.18],[.07,.08,.08],.05),L([0,-1.08,.04],[0,-1.3,.12],.06,.075,.05),...toes(-1.34,.12)],disp:(x,y,z)=>(nz(x*10,y*10,z*10)-.5)*.02,col:fur}),
    hind=S.clay('jk-hind',{cell:.03,ops:[L([0,.05,0],[0,-.42,.22],.2,.115,.09),L([0,-.42,.22],[0,-.86,-.2],.105,.052,.06),B([0,-.87,-.23],[.05,.07,.06],.04),L([0,-.86,-.2],[0,-1.3,.02],.052,.062,.05),...toes(-1.34,.02)],disp:(x,y,z)=>(nz(x*10,y*10,z*10)-.5)*.02,col:fur});
   P.legs=[];for(const[x,z,f]of[[-.31,.72,1],[.31,.72,1],[-.25,-.84,0],[.25,-.84,0]]){const l=piv([x,-.02,z],b);l.add(mesh(f?fore:hind,coat),mesh(f?claws('jk-cf',.28,-1.34):claws('jk-ch',.18,-1.34),horn));P.legs.push(l);if(f){l.add(mesh(S.clay('jk-cuff',{cell:.022,ops:[L([0,-.86,-.02],[0,-1.0,.02],.1,.105,.02),L([0,-.8,-.04],[0,-1.06,.04],.07,.062,.02).dig()],disp:(x,y,z)=>(nz(x*14,y*14,z*14)-.5)*.018,col:goldCol}),gold))}}
   // a whip of a tail, all vertebrae and hackles
   P.tail=[];let par=b,at=[0,.3,-1.08];for(let i=0;i<5;i++){const t=piv(at,par);const r=.085-i*.013;t.add(mesh(S.clay('jk-t'+i,{cell:.022,ops:[L([0,0,.04],[0,0,-.3],r,r*.78,.03),B([0,r*.6,-.13],[r*.5,r*.8,.06],.03)],col:fur}),coat),mesh(hair('jk-th'+i,12,q=>({p:[rr(-.04,.04,q,i),.03,-q*.026],d:[rr(-.7,.7,q,i+9),1,-1.2],l:rr(.12,.26,q,i+4)*(1+(i==4)*.6),r:.02,b:[0,-.2,-.4],c0:DK,c1:TIP,flat:.5})),tuft));P.tail.push(t);par=t;at=[0,0,-.28]}
   // a broken collar of spiked gold with a cracked red stone
   n.add(mesh(S.clay('jk-collar',{cell:.026,ops:[L([0,-.01,-.1],[0,.03,.04],.33,.31,.02),L([0,-.06,-.3],[0,.1,.2],.275,.255,.02).dig(),B([.27,.2,-.02],[.1,.12,.2],.02).dig()],disp:(x,y,z)=>(nz(x*12,y*12,z*12)-.5)*.03,col:goldCol}),gold),mesh(S.spikes('jk-cs',[...Array(9)].map((_,i)=>{const a=-2.2+i*.55;return{p:[Math.sin(a)*.3,-Math.cos(a)*.3+.01,-.02],d:[Math.sin(a),-Math.cos(a),.1],l:.17,r:.035,c0:0x6a4616,c1:0xf0c060}})),gold));
   flare(n,[0,-.3,.06],.34,0xff2a10,.6);n.add(mesh(new T.OctahedronGeometry(.06,0),light(0xff3a18),[0,-.3,.04]));
   P.core=flare(b,[0,.0,.45],1.5,0xff4a10,.3);P.core.material.depthTest=true;const em=motes(26,0xff7a28,.075,[.5,.9,1,2.1],1);
   root.userData.top=3.3;root.userData.anim=(t,m,w0)=>{S.tick(t);em(t);move(t,m,w0,8);const w=mv.w,roar=mv.roar,s=Math.sin(mv.step);P.legs.forEach((l,i)=>l.rotation.x=(i==0||i==3?s:-s)*.5*w+(i<2?.06:-.04));
    b.position.y=1.4+Math.abs(s)*.07*w+Math.sin(t*1.9)*.018-roar*.06;b.rotation.x=.05-roar*.12;P.tail.forEach((q,i)=>{q.rotation.x=.34-i*.1+Math.sin(t*2.2-i*.6)*.1;q.rotation.y=Math.sin(mv.wag*2.6-i*.7)*.2});
    P.neck.rotation.x=.3+Math.sin(t*1.3)*.05-roar*.36;P.head.rotation.x=.02-roar*.02+Math.sin(t*1.9)*.03;P.head.rotation.y=Math.sin(t*.7)*.28*(1-roar);P.head.rotation.z=Math.sin(t*.9)*.07+roar*Math.sin(t*9)*.025;
    P.jaw.rotation.x=.42+Math.sin(t*1.9)*.05+roar*(.42+.07*Math.sin(t*27));P.drool.forEach((d,i)=>{d.scale.y=.6+.5*Math.abs(Math.sin(t*.8+i*2))});const fl=.75+.25*Math.sin(t*7)*Math.sin(t*3.1);P.eyes.forEach(e=>e.material.opacity=fl);P.core.material.opacity=.2+.12*Math.sin(t*2.1)+roar*.2}}

  /* ================= the Mummy: a corpse that was never at rest, screaming through its rotten bandages ================= */
  else if(id==='mummy'){
   const wrap=S.hide({kind:'wrap',sc:13,bump:.045,amt:.6,glow:0x5dff3a,rim:0x2c4a1c,rough:.95}),bone=S.hide({kind:'bone',sc:15,bump:.02,amt:.5,glow:0x5dff3a,rim:0x2a4018,rough:.6}),rag=S.hide({kind:'wrap',sc:16,bump:.02,amt:.5,rim:0x24361a,rough:.95,side:T.DoubleSide});
   const clean=C(0x9c8a64),dirt=C(0x3a2c1a),mould=C(0x3c4a26),linen=(x,y,z,nx,ny,nzz,s)=>mix(mix(clean,dirt,Math.min(1,nz(x*4,y*4,z*4)*1.15)),mould,Math.max(0,nz(x*3+9,y*3,z*3)-.6)*1.8),ivory=(x,y,z)=>mix(C(0xc8b486),C(0x4e3c22),Math.min(1,nz(x*9,y*9,z*9)*1.1));
   const b=piv([0,1.2,0],root);P.body=b;
   b.add(mesh(S.clay('mm-body',{cell:.037,ops:[B([0,0,0],[.27,.17,.17],.08),L([0,.02,-.02],[0,.55,.02],.17,.2,.12),B([0,.93,.04],[.44,.46,.3],.14),L([.12,1.2,.02],[.6,1.2,-.02],.17,.185,.12).both(),B([0,1.18,-.2],[.42,.32,.27],.14),L([0,1.2,.06],[0,1.46,.3],.16,.115,.09),B([.13,.82,.34],[.22,.3,.21],.03).dig(),B([-.2,.42,.22],[.1,.07,.1],.02).dig()],
    disp:(x,y,z)=>{const q=y*7.2+Math.sin(x*3+1)*.9+x*1.7,f=q-Math.floor(q);return-.02*(f<.12?f/.12:1-(f-.12)*.5)+(nz(x*8,y*8,z*8)-.5)*.03},col:(x,y,z,nx,ny,nzz,s)=>{const d=Math.hypot((x-.13)/.24,(y-.82)/.32,(z-.3)/.26),c=d<1?C(0x1a120a):linen(x,y,z,nx,ny,nzz,s);return[c[0],c[1],c[2],d<1?.35*(1-d*.6):0]}}),wrap));
   // ribs bared in the torn chest, with something burning behind them
   const ribs=[];for(let i=0;i<5;i++){const y=1.04-i*.115;ribs.push(L([-.05,y+.04,.345],[.17,y-.005,.37],.026,.028,.02),L([.17,y-.005,.37],[.34,y-.06,.22],.028,.022,.02))}ribs.push(L([-.05,1.1,.34],[-.04,.6,.36],.032,.026,.03));
   b.add(mesh(S.clay('mm-ribs',{cell:.018,ops:ribs,disp:(x,y,z)=>(nz(x*20,y*20,z*20)-.5)*.01,col:ivory}),bone));P.core=flare(b,[.12,.82,.3],1,0x66ff40,.6);
   const h=piv([0,1.52,.36],b);P.head=h;h.scale.setScalar(1.28);
   // the face: a bare skull, with scraps of skin left on it
   h.add(mesh(S.clay('mm-skull',{cell:.0185,ops:[B([0,.21,-.04],[.25,.265,.3],.05),L([0,.05,.12],[0,-.07,.17],.17,.12,.07),L([.185,.045,.15],[.09,.0,.265],.052,.048,.045).both(),L([.025,.175,.272],[.21,.215,.17],.05,.042,.04).both(),B([.1,.098,.285],[.079,.074,.12],.022).dig().both(),B([0,-.015,.32],[.033,.052,.08],.018).dig(),B([.27,.11,.1],[.06,.12,.13],.05).dig().both(),B([.18,-.12,.22],[.06,.08,.1],.04).dig().both(),L([.06,.42,.1],[.16,.28,.2],.012,.008,.012).dig()],
    disp:(x,y,z)=>(nz(x*15,y*15,z*15)-.5)*.014,col:(x,y,z,nx,ny,nzz,s)=>{const c=mix(ivory(x,y,z),C(0x3a2614),Math.max(0,nz(x*6+4,y*6,z*6)-.5)*1.5),d=Math.hypot(Math.abs(x)-.1,y-.1,(z-.29)*.6);return[c[0],c[1],c[2],d<.115?(.115-d)*3.6:0]}}),bone));
   eye(h,.1,.098,.235,.034,0x58ff2a,0xe8ffb0,false);
   const tk=(x,y,z,l,dn,i)=>({p:[x,y,z],d:[x*.25+rr(-.12,.12,i,1),dn,.05],l,r:.021,pow:.42,c0:0x8a7244,c1:0x5a4522}),ut=[],lt=[];for(let i=-4;i<=4;i++){const a=i*.21,x=Math.sin(a)*.125,z=.16+Math.cos(a)*.125;if(i!=2)ut.push(tk(x,-.135,z-.005,rr(.05,.085,i+9,2),-1,i+9));if(i!=-1)lt.push(tk(x*.94,.0,z+.0,rr(.045,.08,i+9,4),1,i+29))}
   h.add(mesh(S.spikes('mm-ut',ut,{seg:6,rings:4}),bone));const jaw=piv([0,-.09,.03],h);P.jaw=jaw;jaw.add(mesh(S.clay('mm-jaw',{cell:.018,ops:[L([.17,.07,.0],[.155,-.11,.06],.032,.042,.03).both(),L([.155,-.11,.06],[.06,-.15,.235],.042,.044,.03).both(),L([-.06,-.15,.235],[.06,-.15,.235],.046,.046,.03),B([0,-.17,.27],[.06,.04,.035],.03)],disp:(x,y,z)=>(nz(x*17,y*17,z*17)-.5)*.012,col:ivory}),bone));{const g=mesh(S.spikes('mm-lt',lt,{seg:6,rings:4}),bone,[0,-.115,-.035]);jaw.add(g)}
   // strings of old sinew across the open mouth
   P.sinew=[-1,1].map(s=>{const o=mesh(new T.CylinderGeometry(.008,.012,.3,5),new T.MeshStandardMaterial({color:0x5a2a18,roughness:.6}),[s*.135,-.17,.13],[.1,0,0]);h.add(o);return o});
   // bandages still clinging to the skull
   const band=(key,r,w,tilt,p,arc,st,par2)=>par2.add(mesh(S.sheet(key,26,3,(u,v)=>{const a=st+u*arc,R=r*(1+.04*Math.sin(u*19)),e=w*(1+.3*Math.sin(u*31+v));return{p:[Math.sin(a)*R,v*e,Math.cos(a)*R*1.1],c:linen(u*5,v*2,tilt[0]*9)}}),rag,p,tilt));
   band('mm-b1',.268,.055,[.34,0,.2],[0,.28,-.02],5.4,-2.4,h);band('mm-b2',.265,.045,[-.5,0,-.16],[0,.2,-.04],4.2,1.1,h);band('mm-b3',.2,.05,[.2,0,.35],[0,-.03,-.06],3.6,1.5,h);
   // a dead king's crown, bent and snapped
   h.add(mesh(S.clay('mm-crown',{cell:.02,ops:[L([0,.32,-.04],[0,.39,-.05],.272,.262,.015),L([0,.24,-.04],[0,.5,-.05],.25,.235,.01).dig(),B([-.2,.4,.16],[.07,.09,.09],.01).dig()],disp:(x,y,z)=>(nz(x*13,y*13,z*13)-.5)*.022,col:goldCol}),gold),mesh(S.spikes('mm-cs',[...Array(9)].map((_,i)=>{const a=-2.6+i*.65;return{p:[Math.sin(a)*.26,.38,-.045+Math.cos(a)*.26],d:[Math.sin(a)*.3,1,Math.cos(a)*.3],l:[.3,.1,.26,.34,.42,.12,.3,.22,.08][i],r:.045,c0:0x6a4616,c1:0xe8b850,flat:.5}})),gold));
   // arms reaching out, and hands that are nothing but bone
   const arm=S.clay('mm-arm',{cell:.032,ops:[L([0,0,0],[.1,-.3,.34],.15,.095,.07),L([.1,-.3,.34],[0,-.12,.92],.1,.07,.06),B([.1,-.32,.33],[.08,.08,.08],.05)],disp:(x,y,z)=>{const q=z*9+y*4+x*3,f=q-Math.floor(q);return-.016*(f<.14?f/.14:1-(f-.14)*.5)+(nz(x*9,y*9,z*9)-.5)*.02},col:linen}),fing=[[-.075,.02,.14,-.25],[-.027,.035,.17,-.08],[.027,.035,.165,.08],[.073,.02,.13,.25]],hops=[B([0,0,.02],[.085,.036,.1],.03),L([0,0,-.1],[0,0,0],.05,.05,.03)],cl=[];
   fing.forEach(([x,y,l,sp],i)=>{const a=[x,y*.6,.09],m=[x+sp*l*.6,y+.05,.09+l],e=[x+sp*l*1.1,y-.02,.09+l*1.85];hops.push(L(a,m,.023,.019,.012),L(m,e,.02,.016,.012),B(m,[.025,.025,.025],.01));cl.push({p:[e[0],e[1],e[2]-.01],d:[sp*.4,-.35,1],l:.2,r:.02,b:[0,-.7,-.1],c0:0x4a3a20,c1:0x14100a})});{const a=[.08,-.01,.0],m=[.17,-.02,.09],e=[.19,-.06,.2];hops.push(L(a,m,.025,.02,.012),L(m,e,.02,.016,.012));cl.push({p:e,d:[.1,-.4,1],l:.16,r:.019,b:[-.2,-.6,0],c0:0x4a3a20,c1:0x14100a})}
   const hand=S.clay('mm-hand',{cell:.0145,ops:hops,disp:(x,y,z)=>(nz(x*24,y*24,z*24)-.5)*.007,col:ivory}),nails=S.spikes('mm-nail',cl,{seg:6,rings:5});
   P.arms=[];P.hands=[];for(const s of[-1,1]){const a=piv([s*.6,1.2,0],b);const q=piv([0,0,0],a);q.scale.x=s;q.add(mesh(arm,wrap));const hd=piv([0,-.11,1],q);hd.scale.setScalar(1.3);hd.add(mesh(hand,bone),mesh(nails,bone));P.arms.push(a);P.hands.push(hd)}
   const leg=S.clay('mm-leg',{cell:.034,ops:[L([0,.05,0],[.03,-.55,.1],.125,.075,.06),B([.03,-.55,.13],[.085,.09,.07],.05),L([.03,-.55,.1],[0,-1.08,-.05],.08,.055,.06),L([0,-1.12,-.06],[.02,-1.15,.2],.065,.055,.05)],disp:(x,y,z)=>{const q=y*9+x*4+z*2,f=q-Math.floor(q);return-.018*(f<.14?f/.14:1-(f-.14)*.5)+(nz(x*9,y*9,z*9)-.5)*.024},col:linen});
   P.legs=[];for(const s of[-1,1]){const l=piv([s*.19,-.02,0],b);const q=mesh(leg,wrap);q.scale.x=s;l.add(q);P.legs.push(l)}
   // rags: long strips with torn ends that never stop moving
   const strip=i=>S.sheet('mm-r'+i,12,3,(u,v)=>{const w=(.055+.03*rnd(i,1))*(1-u*.45)*(u>.75?.55+.45*rnd(Math.floor(v*2+9),i+Math.floor(u*12)):1);return{p:[v*w+Math.sin(u*5+i)*.05*u,-u*(.75+rnd(i,2)*.6),Math.sin(u*4+i*2)*.07*u],c:mix(linen(u*3+i,v,i),C(0x1c140a),u*.55)}});
   b.add(mesh(S.sheet('mm-cloth',8,40,(u,v)=>{const a=v*3.15,R=.27+u*.07+.018*Math.sin(v*38)*u,h2=.34+.3*rnd(Math.floor(v*11+20),3);return{p:[Math.sin(a)*R,.09-u*h2,Math.cos(a)*R*.82],c:mix(mix(C(0x4a3a22),C(0x2a1c10),nz(v*9,u*3,2)),C(0x0e0a06),u*.7)}}),rag));
   P.rags=[];const hang=(par2,p,i,s=1)=>{const o=mesh(strip(i%6),rag,p);o.scale.setScalar(s);o.userData.ph=i*1.7;par2.add(o);P.rags.push(o)};for(let i=0;i<7;i++){const a=i*.9;hang(b,[Math.sin(a)*.27,.08,Math.cos(a)*.18],i,.85)}for(let i=0;i<3;i++)hang(b,[-.35+i*.35,1.25,-.36],i+2,1.15);P.arms.forEach((a,j)=>{for(let i=0;i<3;i++)hang(a,[(j?1:-1)*.04,-.28,.3+i*.26],i+j*3,.62)});hang(h,[-.2,.1,-.12],4,.5);
   const em=motes(22,0x7dff4a,.06,[.75,.2,.65,3.1],.55);root.userData.top=3.7;
   root.userData.anim=(t,m,w0)=>{S.tick(t);em(t);move(t,m,w0,3.6);const w=mv.w,roar=mv.roar,s=Math.sin(mv.step);P.legs[0].rotation.x=s*.4*w+.05;P.legs[1].rotation.x=-s*.4*w-.1;
    b.rotation.x=.16-roar*.2+Math.sin(t*1.1)*.02;b.rotation.z=s*.1*w+Math.sin(t*.8)*.03;b.position.y=1.2+Math.abs(Math.cos(mv.step))*.05*w;
    P.head.rotation.z=Math.sin(t*.7)*.2;P.head.rotation.x=-.12+Math.sin(t*1.3)*.07-roar*.3;P.head.rotation.y=Math.sin(t*.5)*.2;
    P.jaw.rotation.x=.32+Math.sin(t*1.3)*.08+roar*(.4+.05*Math.sin(t*30));P.sinew.forEach(q=>q.scale.y=.8+P.jaw.rotation.x*.55);
    P.arms.forEach((a,i)=>{a.rotation.x=-.12+(i?.22:-.12)+Math.sin(t*1.4+i*2)*.1-roar*.35;a.rotation.y=(i?-1:1)*(.12-roar*.3)});P.hands.forEach((q,i)=>{q.rotation.x=.15+Math.sin(t*2.3+i*1.5)*.22-roar*.4});
    P.rags.forEach(r=>{r.rotation.x=.12+Math.sin(t*2.1+r.userData.ph)*.2;r.rotation.z=Math.sin(t*1.6+r.userData.ph*2)*.16});const fl=.8+.2*Math.sin(t*9)*Math.sin(t*2.3);P.eyes.forEach(e=>e.material.opacity=fl);P.core.material.opacity=.42+.2*Math.sin(t*2.1)+roar*.25}}

  /* ================= the Crocodile Spirit: an ancient, scarred devourer with ghost-fire under its hide ================= */
  else if(id==='croc'){
   const hide=S.hide({kind:'scale',sc:10.5,bump:.06,amt:.62,glow:0x14ffc0,rim:0x0e5a4a,rough:.6}),fine=S.hide({kind:'scale',sc:19,bump:.03,amt:.6,glow:0x14ffc0,rim:0x0e5a4a,rough:.55}),horn=S.hide({kind:'bone',sc:16,bump:.012,amt:.4,rough:.45,rim:0x10302a}),flesh=S.hide({kind:'bone',sc:26,bump:.008,amt:.35,rough:.3,glow:0x18ffb0});
   const top=C(0x14241a),side=C(0x33452a),pale=C(0x7c7a52),slime=C(0x0c1a1a),rep=(x,y,z,nx,ny,nzz,s)=>{let c=mix(top,side,Math.min(1,nz(x*3,y*3,z*3)*1.2));c=mix(c,pale,Math.max(0,-ny-.2)*.9);return mix(c,slime,Math.max(0,nz(x*2+5,y*2,z*2)-.55)*1.6)},crack=(x,y,z,s)=>Math.min(.42,Math.max(0,nz(x*2.2+3,y*2.2,z*2.2)-.5)*2.2);
   const b=piv([0,.8,0],root);P.body=b;
   b.add(mesh(S.clay('cr-body',{cell:.045,ops:[B([0,0,.1],[.64,.45,1.02],.16),L([.3,.2,.72],[.62,-.08,.78],.25,.21,.14).both(),L([.26,.12,-.72],[.54,-.1,-.76],.23,.2,.14).both(),L([0,.14,.8],[0,.2,1.36],.44,.36,.16),L([0,.04,-.75],[0,-.02,-1.45],.4,.26,.16),L([0,.4,.7],[0,.36,-.7],.14,.12,.12)],disp:(x,y,z)=>(nz(x*5,y*5,z*5)-.5)*.05,col:(x,y,z,nx,ny,nzz,s)=>{const c=rep(x,y,z,nx,ny,nzz,s);return[c[0],c[1],c[2],ny>-.3?crack(x,y,z,s):0]}}),hide));
   // two jagged rows of armour plates, and a saw down the middle
   const plate=(x,y,z,l,i)=>({p:[x,y-.05,z],d:[x*.9,1,-.45+rr(-.12,.12,i,1)],l:l*rr(.8,1.2,i,2),r:l*.42,side:[0,0,1],flat:.34,pow:.7,b:[0,0,-.22],c0:0x16221a,c1:0x8c8a62}),pl=[];for(let i=0;i<9;i++){const z=1.05-i*.28;pl.push(plate(0,.52-Math.max(0,-z-.4)*.18,z,.3+.1*Math.sin(i*1.1+.8),i));for(const s of[-1,1])pl.push(plate(s*.24,.46-Math.max(0,-z-.4)*.18,z-.1,.24,i+s*20+40),plate(s*.44,.3-Math.max(0,-z-.4)*.1,z,.15,i+s*30+80))}
   b.add(mesh(S.spikes('cr-plates',pl,{seg:6,rings:4}),horn));
   const h=piv([0,.26,1.34],b);P.head=h;h.scale.setScalar(1.22);
   h.add(mesh(S.clay('cr-head',{cell:.027,ops:[B([0,.08,.06],[.33,.2,.32],.08),L([.12,.06,.28],[.075,.0,1.16],.15,.085,.09).both(),L([0,.14,.2],[0,.04,1.1],.09,.06,.08),B([0,.015,1.24],[.18,.1,.14],.07),B([.06,.1,1.27],[.05,.045,.06],.04).both(),L([.09,.2,.36],[.26,.31,.04],.075,.085,.05).both(),B([.31,.0,-.04],[.13,.18,.2],.08).both(),B([.205,.2,.265],[.06,.046,.08],.022).dig().both(),B([.06,.135,1.31],[.018,.018,.03],.012).dig().both(),L([.27,.17,.3],[.1,.1,.75],.012,.01,.015).dig()],
    disp:(x,y,z)=>(nz(x*9,y*9,z*9)-.5)*.035+(z>.3&&y>0?Math.sin(z*30)*.006:0),col:(x,y,z,nx,ny,nzz,s)=>{let c=rep(x,y,z,nx,ny,nzz,s);if(ny<-.55&&Math.abs(x)<.17)c=C(0x4a1212);const d=Math.hypot(Math.abs(x)-.2,y-.2,(z-.28)*.7);return[c[0],c[1],c[2],d<.13?(.13-d)*3.4:crack(x,y,z,s)*.55]}}),fine));
   eye(h,.197,.2,.245,.042,0xffb400,0xfff4a0);
   // teeth of every size, jutting out of both jaws
   const tt=(x,y,z,l,dn,i)=>({p:[x,y,z],d:[Math.sign(x)*rr(.12,.5,i,1),dn,rr(-.15,.2,i,2)],l,r:.02+l*.1,b:[Math.sign(x)*-.12,0,-.1],c0:0x6a5a34,c1:0xe8dcb4}),u=[],lw=[];for(const s of[-1,1])for(let i=0;i<12;i++){const z=1.3-i*.094,w=z>1.12?.155:.15+(1.12-z)*.07;u.push(tt(s*w,-.045,z,[.17,.1,.23,.12,.08,.19,.12,.22,.1,.14,.09,.08][i],-1,i+s*13+20));lw.push(tt(s*(w-.02),.03,z-.07,[.2,.09,.14,.21,.09,.12,.17,.09,.13,.08,.1,.07][i],1,i+s*13+60))}
   h.add(mesh(S.spikes('cr-ut',u),horn));const jaw=piv([0,-.06,-.02],h);P.jaw=jaw;
   jaw.add(mesh(S.clay('cr-jaw',{cell:.027,ops:[L([.24,-.02,.0],[.1,-.07,.6],.1,.075,.07).both(),L([.1,-.07,.6],[.07,-.07,1.12],.075,.06,.06).both(),B([0,-.06,1.18],[.15,.07,.12],.06),L([0,-.1,.1],[0,-.1,.95],.1,.06,.08),B([.1,-.17,.15],[.16,.1,.25],.08).both()],disp:(x,y,z)=>(nz(x*9,y*9,z*9)-.5)*.03,col:(x,y,z,nx,ny,nzz,s)=>ny>.45&&Math.abs(x)<.2?C(0x5a1616):rep(x,y,z,nx,ny,nzz,s)}),fine),mesh(S.spikes('cr-lt',lw),horn),
    mesh(S.clay('cr-tongue',{cell:.028,ops:[L([0,.0,.15],[0,.0,.85],.085,.05,.05),L([0,.07,.2],[0,.05,.9],.016,.01,.02).dig()],disp:(x,y,z)=>(nz(x*14,y*14,z*14)-.5)*.02,col:()=>C(0x7a1c20)}),flesh));
   P.throat=flare(h,[0,-.08,.32],.8,0x18ffb0,.5);
   // a heavy, dragging tail, saw-toothed to the tip
   P.tail=[];let par=b,at=[0,-.02,-1.36];for(let i=0;i<6;i++){const q=piv(at,par),r=.27-i*.04;q.add(mesh(S.clay('cr-t'+i,{cell:.036,ops:[L([0,0,.06],[0,0,-.46],r,Math.max(.03,r-.045),.04),L([0,r*.8,0],[0,r*.7,-.42],r*.3,r*.24,.05)],disp:(x,y,z)=>(nz(x*7+i,y*7,z*7)-.5)*.035,col:(x,y,z,nx,ny,nzz,s)=>{const c=rep(x+i,y,z,nx,ny,nzz,s);return[c[0],c[1],c[2],crack(x+i,y,z,s)*.7]}}),hide),mesh(S.spikes('cr-tp'+i,[0,1,2].flatMap(j=>i<3?[-1,1].map(s=>plate(s*r*.45,r*.85,-j*.15,.2-i*.02,i*9+j+s)):[plate(0,r*.95,-j*.15,.24-i*.015,i*9+j)]),{seg:6,rings:4}),horn));P.tail.push(q);par=q;at=[0,0,-.43]}
   // thick, bowed legs with digging claws
   const feet=(cx,cy,cz)=>[-1,0,1,2].map(i=>L([cx+.02,cy+.06,cz],[cx+i*.1-.03,cy,cz+.24-Math.abs(i-.5)*.03],.075,.05,.04)),cf=(cx,cy,cz)=>[-1,0,1,2].map(i=>({p:[cx+i*.1-.03,cy,cz+.25-Math.abs(i-.5)*.03],d:[(i-.5)*.15,-.1,1],l:.22,r:.042,b:[0,-.45,0],c0:0x201a12,c1:0xb8aa80}));
   const lf=S.clay('cr-leg',{cell:.036,ops:[L([0,0,0],[.34,-.12,.02],.21,.16,.1),L([.34,-.12,.02],[.42,-.62,.1],.165,.11,.08),...feet(.42,-.72,.1)],disp:(x,y,z)=>(nz(x*7,y*7,z*7)-.5)*.04,col:(x,y,z,nx,ny,nzz,s)=>{const c=rep(x,y,z,nx,ny,nzz,s);return[c[0],c[1],c[2],crack(x+2,y,z,s)*.6]}}),lc=S.spikes('cr-claw',cf(.42,-.72,.1),{seg:6,rings:5});
   P.legs=[];for(const[s,z]of[[-1,.8],[1,.8],[-1,-.72],[1,-.72]]){const l=piv([s*.5,-.04,z],b),q=piv([0,0,0],l);q.scale.x=s;q.add(mesh(lf,hide),mesh(lc,horn));P.legs.push(l)}
   // hunters have tried before: their spears are still in it
   const wood=new T.MeshStandardMaterial({color:0x4a3018,roughness:.9});for(const[x,y,z,rx,rzz,l]of[[.26,.36,.25,-.5,-.45,1.15],[-.3,.34,-.35,-.75,.4,.8],[.12,.4,-.62,-.95,-.15,.95]]){const s=piv([x,y,z],b);s.rotation.set(rx,0,rzz);s.add(mesh(new T.CylinderGeometry(.024,.028,l,7),wood,[0,l/2,0]),mesh(S.spikes('cr-splint',[0,1,2,3].map(i=>({p:[Math.cos(i*1.6)*.012,0,Math.sin(i*1.6)*.012],d:[Math.cos(i*1.6)*.15,1,Math.sin(i*1.6)*.15],l:.1+i*.03,r:.013,c0:0x4a3018,c1:0xa07a48}))),S.hide({kind:'bone',sc:30,rough:.9}),[0,l-.02,0]),mesh(S.sheet('cr-rag',6,2,(u,v)=>({p:[.03+u*.4,-.07*v*(1-u*.6)-u*.14,Math.sin(u*6)*.05],c:mix(C(0x6a1414),C(0x200808),u)})),S.hide({kind:'wrap',sc:20,rough:.95,side:T.DoubleSide}),[0,l*.8,0]))}
   // a snapped golden shackle from the temple that once held it
   h.add(mesh(S.clay('cr-band',{cell:.026,ops:[L([0,.02,-.3],[0,.02,-.17],.4,.41,.02),L([0,.02,-.45],[0,.02,0],.345,.35,.02).dig(),B([-.3,.25,-.24],[.14,.1,.2],.02).dig()],disp:(x,y,z)=>(nz(x*9,y*9,z*9)-.5)*.04,col:goldCol}),gold));
   const em=motes(30,0x2affc4,.085,[.85,.35,1.7,1.7],.7);root.userData.top=2.5;
   root.userData.anim=(t,m,w0)=>{S.tick(t);em(t);move(t,m,w0,4.6);const w=mv.w,roar=mv.roar,s=Math.sin(mv.step);P.legs.forEach((l,i)=>{l.rotation.y=(i==0||i==3?s:-s)*.42*w;l.rotation.x=(i==0||i==3?Math.max(0,s):Math.max(0,-s))*-.25*w});
    b.rotation.y=s*.1*w;b.position.y=.8+Math.sin(t*1.4)*.03;b.rotation.x=-.04-roar*.1;P.tail.forEach((q,i)=>{q.rotation.y=Math.sin(mv.wag*1.7-i*.6)*(.17+.02*i);q.rotation.x=i?-.015:.1});
    const snap=Math.pow(Math.max(0,Math.sin(t*.85)),14);P.head.rotation.x=-.16-snap*.12-roar*.12;P.head.rotation.y=Math.sin(t*.6)*.2;P.head.rotation.z=Math.sin(t*.45)*.06+roar*Math.sin(t*8)*.02;P.jaw.rotation.x=.4+Math.sin(t*1.4)*.05+snap*.25+roar*(.36+.05*Math.sin(t*24));
    const fl=.75+.25*Math.sin(t*5.3)*Math.sin(t*2);P.eyes.forEach(e=>e.material.opacity=fl);P.throat.material.opacity=.32+.15*Math.sin(t*2.1)+roar*.35}}

  /* ================= the Cobra Sorceress: a horned serpent that wears the dead and holds black fire in her claws ================= */
  else if(id==='cobra'){
   const sc=S.hide({kind:'scale',sc:15,bump:.026,amt:.6,glow:0xff20c8,rim:0x6a1a7a,rough:.55}),face=S.hide({kind:'scale',sc:27,bump:.012,amt:.5,glow:0xff20c8,rim:0xa03ab0,rough:.5}),hoodM=S.hide({kind:'scale',sc:13,bump:.014,amt:.55,glow:0xff20c8,rim:0x5a1468,rough:.75,side:T.DoubleSide}),horn=S.hide({kind:'bone',sc:18,bump:.012,amt:.4,rough:.4,rim:0x3a1844}),bone=S.hide({kind:'bone',sc:15,bump:.018,amt:.5,glow:0xff20c8,rim:0x2a1030,rough:.65});
   const black=C(0x120d1a),violet=C(0x3a1c4e),belly=C(0x8a6a4c),skinC=(x,y,z,nx,ny,nzz,s)=>mix(black,violet,Math.min(1,nz(x*4,y*4,z*4)*1.25)),coilC=(t,up,out)=>{const r=(t*23)%1,c=mix(mix(black,violet,nz(t*60,up*2,out*2)),belly,up<-.45?.8:0);return r<.1?[...C(0xb07a20),0]:[c[0],c[1],c[2],r>.5&&r<.6?.3:0]};
   // coils piled on the bones of everyone who came before
   const pts=[];for(let i=0;i<=44;i++){const a=i/44*Math.PI*4.5+.6,r=1.12-i/44*.62;pts.push([Math.cos(a)*r,.27+Math.pow(i/44,1.3)*.66,Math.sin(a)*r])}
   root.add(mesh(S.tube('cb-coil',pts,t=>.06+.23*Math.pow(Math.min(1,t*2.6),.6),150,14,coilC),sc));
   const up=piv([0,.75,0],root);P.up=up;const spine=[[.05,-.1,-.35],[0,.25,-.3],[0,.75,-.02],[0,1.25,-.1],[0,1.75,-.12],[0,2.1,.08]];
   up.add(mesh(S.tube('cb-neck',spine,t=>.3-.1*t+.06*Math.sin(t*3.14),60,18,(t,u2,o)=>{const f=u2<-.2,r=(t*17)%1,c=f?mix(belly,C(0x4a3024),r<.22?.9:0):mix(black,violet,nz(t*40,u2*2,o*2));return[c[0],c[1],c[2],!f&&r<.16?.25:0]}),sc));
   const h=piv([0,2.12,.06],up);P.head=h;h.scale.setScalar(1.35);
   // the hood: spread wide, ribbed like a bat's wing, with a death's head burning on it
   const skull=(x,y)=>{const X=Math.abs(x),e=Math.hypot((X-.45)/.15,(y+.2-(X-.45)*.55)/.095),m=X>.1&&X<.62&&Math.abs(y+.62-X*X*.75)<.085*(1-X*.7)&&Math.abs(((X*11+.2)%1)-.5)<.36;return e<1||m?1:0};
   const hw=u=>.2+.66*Math.pow(Math.sin(Math.PI*Math.min(1,.1+u*.83)),.75);
   const hood=mesh(S.sheet('cb-hood',44,60,(u,v)=>{const w=hw(u),x=v*w*(1+.05*Math.cos(v*22)*Math.abs(v)),y=.34-u*1.45,z=-.16+v*v*.24*Math.sin(Math.PI*u)-.1*Math.sin(Math.PI*u)+.018*Math.cos(v*31),g=skull(x,y),edge=Math.max(0,Math.abs(v)-.86)*7;let c=mix(black,violet,nz(x*5,y*5,1)*.9+.1);c=mix(mix(c,black,.45),C(0x7a4a2a),Math.max(0,1-Math.abs(x)/.14)*.6);c=mix(c,C(0x9a6a20),edge*.8);return{p:[x,y,z],c:g?C(0x5a0a4a):c,g:g*1.05}}),hoodM,[0,0,-.02]);h.add(hood);P.hood=hood;
   h.add(mesh(S.spikes('cb-hs',[...Array(22)].map((_,i)=>{const s=i%2?1:-1,u=.08+(i>>1)*.083,w=hw(u);return{p:[s*w*.98,.34-u*1.45,-.16+.14*Math.sin(Math.PI*u)-.02],d:[s,.35-u*1.1,.1],l:.16+.1*Math.sin(Math.PI*u),r:.03,b:[0,.2,.2],c0:0x1a1020,c1:0xc8a878}})),horn));
   // a viper's face: flared jaws, brows like blades, and eyes set deep
   h.add(mesh(S.clay('cb-head',{cell:.0215,ops:[B([0,.06,.0],[.23,.165,.3],.06),L([0,.045,.18],[0,-.005,.47],.165,.095,.07),B([.19,.0,-.04],[.14,.12,.2],.07).both(),L([.05,.15,.38],[.25,.25,.02],.05,.062,.04).both(),L([0,.14,.05],[0,.09,.45],.05,.04,.05),B([.135,.1,.27],[.07,.042,.085],.022).dig().both(),B([.04,.03,.56],[.015,.013,.03],.01).dig().both(),B([0,-.17,.3],[.14,.11,.33],.04).dig(),B([.12,.02,.42],[.025,.022,.03],.02).dig().both()],
    disp:(x,y,z)=>(nz(x*14,y*14,z*14)-.5)*.014,col:(x,y,z,nx,ny,nzz,s)=>{let c=mix(skinC(x,y,z,nx,ny,nzz,s),C(0x8a5a94),Math.max(0,ny*.5+.25)*.55);if(ny<-.4&&y<.0)c=C(0x5a1024);const d=Math.hypot(Math.abs(x)-.135,y-.1,(z-.28)*.7);return[c[0],c[1],c[2],d<.12?(.12-d)*3.6:0]}}),face));
   eye(h,.13,.102,.25,.036,0xff1ec0,0xffd0f4);
   const hs=[];for(const s of[-1,1]){hs.push({p:[s*.15,.19,-.04],d:[s*.5,.75,-.45],l:.78,r:.085,b:[s*.1,.28,-.55],c0:0x1c1220,c1:0xb89870},{p:[s*.22,.12,-.12],d:[s*.95,.2,-.5],l:.46,r:.06,b:[0,.35,-.1],c0:0x1c1220,c1:0xb89870},{p:[s*.215,.23,.1],d:[s*.4,.9,.1],l:.16,r:.032,b:[0,0,-.3],c0:0x1c1220,c1:0xb89870},{p:[s*.12,.2,.26],d:[s*.25,.9,.2],l:.11,r:.025,b:[0,0,-.3],c0:0x1c1220,c1:0xb89870},{p:[s*.2,-.08,.02],d:[s*.7,-.6,.1],l:.2,r:.035,b:[0,-.2,.3],c0:0x1c1220,c1:0xb89870})}for(let i=0;i<5;i++)hs.push({p:[0,.2-i*.012,.16-i*.1],d:[0,1,-.35],l:.13+i*.035,r:.035,b:[0,0,-.4],c0:0x1c1220,c1:0xb89870});
   h.add(mesh(S.spikes('cb-horns',hs,{seg:8,rings:8}),horn));
   h.add(mesh(S.spikes('cb-fangs',[-1,1].flatMap(s=>[{p:[s*.085,-.02,.44],d:[s*.12,-1,.28],l:.36,r:.034,b:[0,0,-.42],c0:0xc8b488,c1:0xfffbe8},{p:[s*.13,-.01,.3],d:[s*.25,-1,.05],l:.12,r:.02,c0:0xc8b488,c1:0xfffbe8},{p:[s*.145,.0,.2],d:[s*.25,-1,.0],l:.09,r:.018,c0:0xc8b488,c1:0xfffbe8}]),{seg:7,rings:7}),horn));
   const jaw=piv([0,-.06,-.02],h);P.jaw=jaw;jaw.add(mesh(S.clay('cb-jaw',{cell:.0215,ops:[L([.17,.0,.0],[.07,-.03,.42],.062,.042,.05).both(),B([0,-.03,.46],[.085,.04,.05],.04),L([0,-.05,.06],[0,-.04,.4],.1,.05,.06)],disp:(x,y,z)=>(nz(x*14,y*14,z*14)-.5)*.012,col:(x,y,z,nx,ny,nzz,s)=>ny>.3?C(0x7a1430):mix(skinC(x,y,z),belly,ny<-.3?.7:0)}),face),mesh(S.spikes('cb-lt',[-1,1].flatMap(s=>[{p:[s*.06,.0,.46],d:[s*.15,1,.15],l:.15,r:.02,b:[0,0,-.3],c0:0xc8b488,c1:0xfffbe8},{p:[s*.09,.0,.35],d:[s*.2,1,0],l:.08,r:.016,c0:0xc8b488,c1:0xfffbe8},{p:[s*.11,.01,.25],d:[s*.2,1,0],l:.07,r:.015,c0:0xc8b488,c1:0xfffbe8}])),horn));
   // a long forked tongue, and venom that gathers on the fangs and falls
   const tg=piv([0,.01,.2],jaw);P.tongue=tg;tg.add(mesh(S.tube('cb-tg',[[0,0,0],[0,.03,.2],[0,.0,.42]],()=>.02,14,6,()=>C(0xa01030)),S.hide({kind:'bone',rough:.25,amt:.1,bump:0})));for(const s of[-1,1])tg.add(mesh(S.tube('cb-tf'+s,[[0,0,.41],[s*.03,.01,.52],[s*.1,.05,.64]],t=>.015*(1-t*.85),10,5,()=>C(0x8a0c28)),S.hide({kind:'bone',rough:.25,amt:.1,bump:0})));
   P.venom=[-1,1].map((s,i)=>{const o=mesh(new T.SphereGeometry(.02,8,8),light(0x9dff3a),[s*.09,-.4,.42]);o.castShadow=false;h.add(o);return o});
   h.add(mesh(S.clay('cb-crown',{cell:.02,ops:[L([0,.2,.06],[0,.245,.04],.2,.195,.015),L([0,.1,.06],[0,.35,.04],.18,.172,.01).dig()],disp:(x,y,z)=>(nz(x*13,y*13,z*13)-.5)*.016,col:goldCol}),gold),mesh(new T.OctahedronGeometry(.05,0),light(0xff40d8),[0,.24,.27],[0,0,0],[.8,1.4,.6]));flare(h,[0,.24,.3],.36,0xff30d0,.6);
   // wasted arms with rings of gold, cupping dark fire
   const arm=S.clay('cb-arm',{cell:.027,ops:[L([0,0,0],[.36,-.2,.1],.09,.062,.06),L([.36,-.2,.1],[.42,.06,.55],.065,.044,.05),B([.37,-.22,.09],[.055,.055,.055],.04)],disp:(x,y,z)=>(nz(x*12,y*12,z*12)-.5)*.014,col:skinC});
   const hop=[B([0,0,0],[.06,.03,.075],.03),L([0,0,-.07],[0,0,0],.036,.04,.03)],hc=[];[[-.05,-.45],[-.017,-.14],[.017,.14],[.05,.45]].forEach(([x,sp])=>{const a=[x,.0,.055],m=[x+sp*.1,-.01,.17],e=[x+sp*.15,.07,.27];hop.push(L(a,m,.017,.014,.01),L(m,e,.015,.012,.01));hc.push({p:e,d:[sp*.1,.75,.6],l:.17,r:.015,b:[0,.4,-.5],c0:0x2a1830,c1:0xd8b890})});hop.push(L([.055,0,-.01],[.13,.05,.04],.018,.014,.01));hc.push({p:[.13,.05,.04],d:[.3,1,.3],l:.14,r:.014,b:[-.3,.2,0],c0:0x2a1830,c1:0xd8b890});
   const hand=S.clay('cb-hand',{cell:.0125,ops:hop,col:skinC}),nails=S.spikes('cb-nails',hc,{seg:6,rings:5}),ring=S.clay('cb-ring',{cell:.016,ops:[L([.405,.0,.45],[.41,.02,.49],.066,.066,.01),L([.395,-.04,.4],[.42,.06,.55],.05,.05,.01).dig()],col:goldCol});
   P.arms=[];P.orbs=[];for(const s of[-1,1]){const a=piv([s*.2,1.02,.04],up),q=piv([0,0,0],a);q.scale.x=s;q.add(mesh(arm,sc),mesh(ring,gold));const hd=piv([.42,.07,.6],q);hd.scale.setScalar(1.25);hd.add(mesh(hand,sc),mesh(nails,horn));P.arms.push(a);const o=piv([.43,.3,.8],q);o.add(mesh(new T.IcosahedronGeometry(.075,1),light(0xffb0f0)));const f1=flare(o,[0,0,0],.75,0xff28c8,.85),f2=flare(o,[0,.08,0],.42,0x8a3cff,.9);P.orbs.push({o,f1,f2})}
   // the dead: skulls and bones half buried in her coils
   const sk=S.clay('cb-skull',{cell:.026,ops:[B([0,.1,-.03],[.16,.165,.19],.04),L([0,.0,.09],[0,-.07,.11],.105,.075,.05),L([.11,.02,.09],[.06,.0,.165],.034,.03,.03).both(),B([.06,.045,.17],[.047,.046,.07],.014).dig().both(),B([0,-.025,.2],[.02,.032,.05],.01).dig()],disp:(x,y,z)=>(nz(x*18,y*18,z*18)-.5)*.01,col:(x,y,z)=>{const c=mix(C(0xb8a478),C(0x4a3820),Math.min(1,nz(x*11,y*11,z*11)*1.1)),d=Math.hypot(Math.abs(x)-.06,y-.045,z-.15);return[c[0],c[1],c[2],d<.06?.5:0]}});
   [[.62,.17,1.22,.5,.3],[-.55,.16,1.28,-.35,-.25],[1.25,.16,.45,1.2,.5],[-1.28,.17,.3,-1.3,.2],[.05,.14,1.5,.1,-.6]].forEach(([x,y,z,ry,rzz],i)=>root.add(mesh(sk,bone,[x,y,z],[-.1,ry,rzz],1.05+i%3*.12)));
   root.add(mesh(S.clay('cb-bones',{cell:.03,pad:.05,ops:[...Array(9)].flatMap((_,i)=>{const a=i*.72+.35,r=1.32+rnd(i,1)*.2,x=Math.cos(a)*r,z=Math.sin(a)*r,d=a+1.2+rnd(i,2),l=.22,q=[x+Math.cos(d)*l,.06,z+Math.sin(d)*l],e=[x-Math.cos(d)*l,.07+rnd(i,3)*.08,z-Math.sin(d)*l];return[L(q,e,.028,.028,.01),B(q,[.05,.04,.05],.02),B(e,[.05,.04,.05],.02)]}),col:()=>C(0x8a7a56)}),bone));
   // the golden feathers she stole, turning slowly round her
   P.feathers=[];for(let i=0;i<3;i++){const f=mesh(S.sheet('cb-feather',16,4,(u,v)=>{const w=.085*Math.pow(Math.sin(Math.PI*Math.min(1,.08+u*.9)),.7)*(1-.25*(Math.sin(u*40)>.75?1:0));return{p:[v*w,u*.62,-v*v*.03+u*u*.1],c:mix(C(0xffcf50),C(0x7a4a08),Math.abs(v)*.6+(1-u)*.3)}}),S.hide({kind:'bone',sc:30,bump:.004,amt:.2,rough:.35,metal:.3,env:1.2,rim:0xb07a18,side:T.DoubleSide}));root.add(f);P.feathers.push(f)}
   const em=motes(30,0xff5ae0,.07,[1.15,.2,1.15,3],.6);root.userData.top=4;
   root.userData.anim=(t,m,w0)=>{S.tick(t);em(t);move(t,m,w0,1);const roar=mv.roar,sw=Math.sin(t*1.15);P.up.rotation.z=sw*.09;P.up.rotation.x=.04+Math.sin(t*.9)*.05+roar*.16;P.head.rotation.y=Math.sin(t*.7)*.26-sw*.05;P.head.rotation.z=-sw*.1;P.head.rotation.x=.06-Math.sin(t*.9)*.05-roar*.2;
    P.hood.scale.set(1+.035*Math.sin(t*1.8)+roar*(.16+.02*Math.sin(t*26)),1,1);P.jaw.rotation.x=.5+Math.sin(t*1.8)*.06+roar*(.4+.04*Math.sin(t*22));
    const lick=Math.max(0,Math.sin(t*2.7)),q=Math.max(lick>.55?1:.15,roar);P.tongue.scale.set(1,1,q);P.tongue.rotation.y=Math.sin(t*23)*.12*q;P.tongue.rotation.x=-.2+Math.sin(t*17)*.1*q;
    P.venom.forEach((v,i)=>{const u=(t*.55+i*.47)%1;v.position.y=-.4-(u>.45?Math.pow((u-.45)/.55,2)*1.1:0);v.scale.set(1,u<.45?u*3:1.7,1);v.visible=u<.97});
    P.arms.forEach((a,i)=>{a.rotation.x=Math.sin(t*1.5+i*2.4)*.1-roar*.35;a.rotation.z=(i?1:-1)*(.12+.07*Math.sin(t*1.2+i)+roar*.2)});P.orbs.forEach((o,i)=>{const f=.8+.2*Math.sin(t*11+i*3)*Math.sin(t*4.1);o.f1.scale.setScalar(.75*f+roar*.35);o.f2.scale.setScalar(.45*(1.6-f));o.o.position.y=.3+Math.sin(t*2.4+i)*.025;o.o.rotation.y=t*2});
    P.feathers.forEach((f,i)=>{const a=t*.55+i*2.09;f.position.set(Math.cos(a)*1.45,1.5+Math.sin(t*1.3+i*2)*.25,Math.sin(a)*1.45);f.rotation.set(.35,-a+1.57,.5)});const fl=.8+.2*Math.sin(t*6)*Math.sin(t*2.7);P.eyes.forEach(e=>e.material.opacity=fl)}}
  return root},
 // how fast each walks (1 = normal), and whether it patrols or stays put
 pace:{jackal:1.4,mummy:.6,croc:.8,cobra:0},
 scale:3.6,
 ring:0xff3a1a,         // the glow under each monster on the map
 // the battle portrait: the point it watches, and how much it takes in (the face and claws, close and from below)
 view:{jackal:{at:[0,1.75,1.25],r:1.22},mummy:{at:[0,2.4,.5],r:1.16},croc:{at:[0,.95,1.35],r:1.3,lift:.16,yaw:-.1},cobra:{at:[0,2.62,.25],r:1.36}},
 // the light in its lair: the colour that creeps up from below, the cold edge behind it, and the dark it stands in
 mood:{jackal:{under:0xff5a14,edge:0xffa060,dark:'#3a1408'},mummy:{under:0x5cff34,edge:0xb0ffd0,dark:'#12301a'},croc:{under:0x18ffc0,edge:0x7affe8,dark:'#07302c'},cobra:{under:0xff24c8,edge:0xc08aff,dark:'#300a38'}}
};
window.THEME_FOES=THEME_FOES;
})();
