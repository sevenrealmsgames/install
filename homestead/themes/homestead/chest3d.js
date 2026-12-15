/* Stars of the Homestead: the treasure chests in 3D. A chest of oak planks with bands and studs, a rounded lid on a hinge, a star
   for a lock and a sprig of leaves, and inside a glow and a heap of coins. Three kinds: oak, silver, and the monsters' chest,
   which is grown over with brambles. The engine (engine/chest3d.js) shows them in cards, rocks them while they wait, and swings
   the lid open. Units: the chest is 1.6 wide, 1.0 deep, about 1.35 tall with the lid shut; front faces +z, standing on y = 0. */
(function(){
const THEME_CHEST={
 colours:{
  wood:{body:0x8a6236,grain:'#4a3014',band:0x5a666a,trim:0xf0cc6a,inside:0xffe0a0,metal:0.6},
  gold:{body:0xdce6ee,grain:'#8a9aa8',band:0x1f6a4a,trim:0xffe08a,inside:0xfff4c8,metal:0.7},
  monster:{body:0x34402a,grain:'#141c10',band:0x2a2418,trim:0x9aee6a,inside:0xc8ff9a,metal:0.2}},
 build(kind,k){const T=k.THREE,C=this.colours[kind]||this.colours.wood,M=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:0.6},o));
  const planks=k.canvasTex(256,128,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.strokeStyle=C.grain;x.globalAlpha=0.55;x.lineWidth=3;
   for(let i=1;i<4;i++){x.beginPath();x.moveTo(0,i*h/4);x.lineTo(w,i*h/4);x.stroke()}x.globalAlpha=0.25;x.lineWidth=1;
   for(let i=0;i<40;i++){const y=Math.random()*h;x.beginPath();x.moveTo(Math.random()*w,y);x.bezierCurveTo(w*0.3,y+3,w*0.6,y-3,Math.random()*w,y+1);x.stroke()}});
  const wood=M(C.body,{map:planks,metalness:kind=='gold'?0.6:0.05,roughness:kind=='gold'?0.3:0.75}),band=M(C.band,{metalness:C.metal,roughness:0.35}),
   trim=M(C.trim,{metalness:kind=='monster'?0:0.9,roughness:0.25,emissive:kind=='monster'?C.trim:0x000000,emissiveIntensity:kind=='monster'?0.8:0}),
   dark=M(0x1a0e06),glow=M(kind=='monster'?0x3a6a1a:0xb8841a,{emissive:kind=='monster'?0x5aa820:0xc88a20,emissiveIntensity:0,roughness:0.5}),coin=M(0xffc63a,{metalness:0.9,roughness:0.25,emissive:0x664400,emissiveIntensity:0.3});
  const box=(w,h,d)=>new T.BoxGeometry(w,h,d),mesh=(g,m,p,r=[0,0,0],s=[1,1,1])=>{const o=new T.Mesh(g,m);o.position.set(...p);o.rotation.set(...r);o.scale.set(...s);return o};
  const g=new T.Group();
  // the body: planks, a metal skirt, two bands and gold corners
  g.add(mesh(box(1.6,0.85,1),wood,[0,0.45,0]),mesh(box(1.68,0.1,1.08),band,[0,0.05,0]),mesh(box(1.66,0.07,1.06),band,[0,0.86,0]));
  for(const x of[-0.52,0.52])g.add(mesh(box(0.13,0.87,1.04),band,[x,0.45,0]));
  for(const x of[-0.8,0.8])for(const z of[-0.5,0.5])g.add(mesh(box(0.1,0.18,0.1),trim,[x,0.14,z]),mesh(box(0.1,0.14,0.1),trim,[x,0.8,z]));
  g.add(mesh(box(0.3,0.32,0.05),trim,[0,0.62,0.52]),mesh(box(0.06,0.12,0.02),dark,[0,0.6,0.55]),mesh(new T.CylinderGeometry(0.035,0.035,0.02,10),dark,[0,0.67,0.55],[Math.PI/2,0,0]));
  const st=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?.06:.14;st[i?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q)}st.closePath();const sg=new T.ExtrudeGeometry(st,{depth:.03,bevelEnabled:false});
  // inside: a warm glow and a heap of coins, hidden until the lid opens
  g.add(mesh(box(1.4,0.02,0.82),glow,[0,0.895,0]));
  for(let i=0;i<42;i++){const a=i*2.4,r=Math.sqrt(i/42);g.add(mesh(new T.CylinderGeometry(0.1,0.1,0.032,16),coin,[Math.cos(a)*r*0.6,0.91+(1-r)*0.13+(i%3)*0.012,Math.sin(a)*r*0.32],[0.32*Math.sin(i*1.7),0,0.32*Math.cos(i*2.3)]))}
  // the lid: a half barrel on a hinge along the back edge, with bands and a hasp
  const lid=new T.Group();lid.position.set(0,0.89,-0.5);g.add(lid);
  const dome=new T.CylinderGeometry(0.5,0.5,1.6,24,1,false,0,Math.PI);dome.rotateZ(Math.PI/2);
  lid.add(mesh(dome,wood,[0,0,0.5]),mesh(dome,M(kind=='monster'?0x10180c:kind=='gold'?0x1c4a38:0x3a2814,{side:T.BackSide,roughness:0.9}),[0,0,0.5],[0,0,0],[0.985,0.97,0.97]));
  for(const x of[-0.52,0.52]){const t=new T.TorusGeometry(0.51,0.05,8,20,Math.PI);t.rotateY(Math.PI/2);lid.add(mesh(t,band,[x,0,0.5]))}
  const rimT=new T.TorusGeometry(0.505,0.035,6,20,Math.PI);rimT.rotateY(Math.PI/2);lid.add(mesh(rimT,trim,[-0.79,0,0.5]),mesh(rimT,trim,[0.79,0,0.5]));
  lid.add(mesh(box(1.66,0.06,0.07),band,[0,0.02,1.0]),mesh(box(0.2,0.24,0.06),trim,[0,-0.06,1.03]));
  if(kind=='gold'){const jm=[0x5aa0ff,0xf4f8ff,0xff7ab8];[-0.3,0,0.3].forEach((x,i)=>lid.add(mesh(new T.OctahedronGeometry(0.075,0),M(jm[i],{roughness:0.1,metalness:0.1,emissive:jm[i],emissiveIntensity:0.25}),[x,0.43,0.78])))}
  lid.add(mesh(sg,M(kind=='monster'?0x9aee6a:0xffd860,{metalness:.7,roughness:.25,emissive:kind=='monster'?0x3a7a1a:0x4a3400}),[0,.2,.985],[-.42,0,0],[1.25,1.25,1]));
  const leafG=new T.SphereGeometry(1,8,5),lf=(p,x,y,z,a,q,m)=>p.add(mesh(leafG,m,[x,y,z],[.5,0,a],[q*.5,q,.02])),green=M(kind=='gold'?0xe8f0f6:0x5a9a44,{roughness:.5,metalness:kind=='gold'?.8:0}),berry=M(0xd8304a,{roughness:.3});
  if(kind=='monster'){const vine=M(0x4a5a2a,{roughness:.8}),thorn=M(0xd8c88a),briar=(p,pts)=>{const K=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));p.add(mesh(new T.TubeGeometry(K,30,.035,6),vine,[0,0,0]));for(let i=0;i<11;i++){const q=K.getPointAt((i+.5)/11);p.add(mesh(new T.ConeGeometry(.022,.13,5),thorn,[q.x,q.y+.03,q.z+.05],[.9,0,(i%3-1)*.8]));if(i%3==1)lf(p,q.x+.05,q.y+.05,q.z+.05,i,.1,green)}};
   briar(lid,[[-.84,.02,.9],[-.5,.45,.82],[0,.56,.5],[.45,.4,.86],[.84,.06,.7]]);briar(lid,[[-.8,.2,.2],[-.3,.56,.45],[.2,.42,.86],[.82,.2,.96]]);briar(g,[[-.86,.1,.3],[-.6,.5,.58],[-.1,.28,.6],[.4,.6,.6],[.86,.3,.4]]);for(const s of[-1,1])g.add(mesh(new T.SphereGeometry(.07,10,8),trim,[s*.3,.6,.54]))}
  // rows of studs on the bands, and a sprig of leaves and berries on the oak and silver chests
  const stud=new T.SphereGeometry(0.028,8,6);for(const x of[-0.52,0.52]){for(const y of[0.18,0.42,0.66])g.add(mesh(stud,trim,[x,y,0.53]));for(let i=1;i<5;i++){const a=i*0.62;lid.add(mesh(stud,trim,[x,Math.sin(a)*0.565,0.5+Math.cos(a)*0.565]))}}
  if(kind!='monster'){for(const[x,a,q]of[[-.13,1.1,.17],[.13,-1.1,.17],[0,0,.2]])lf(lid,x,.47,.8,a,q,green);for(const[x,y]of[[-.04,.42],[.05,.4],[0,.47]])lid.add(mesh(new T.SphereGeometry(.035,8,6),kind=='gold'?M(0xf4f8ff,{roughness:.15,emissive:0x6a8ac0,emissiveIntensity:.5}):berry,[x,y,.9]))}
  // light that behaves like light: a soft bloom at the mouth, faint shafts that melt away at their edges and as they rise,
  // and specks of gold dust drifting up through them. It swells as the lid opens, then holds steady.
  const col=new T.Color(C.inside),add={transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false};
  const soft=k.canvasTex(128,128,(x,w)=>{const q=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.18,'rgba(255,255,255,.62)');q.addColorStop(.45,'rgba(255,255,255,.2)');q.addColorStop(.75,'rgba(255,255,255,.04)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,w,w)});
  const bloom=new T.Sprite(new T.SpriteMaterial(Object.assign({map:soft,color:col,opacity:0},add)));bloom.position.set(0,1.05,0.1);
  const core=new T.Sprite(new T.SpriteMaterial(Object.assign({map:soft,color:0xfffbe8,opacity:0},add)));core.position.set(0,0.98,0.1);
  const U={uK:{value:0},uT:{value:0},uC:{value:col}};
  const shaft=new T.ShaderMaterial(Object.assign({uniforms:U,side:T.DoubleSide,
   vertexShader:'varying vec2 vU;varying vec3 vN,vP;void main(){vU=uv;vN=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);vP=-p.xyz;gl_Position=projectionMatrix*p;}',
   fragmentShader:'uniform float uK,uT;uniform vec3 uC;varying vec2 vU;varying vec3 vN,vP;void main(){float a=vU.x*6.2832;'
    +'float edge=pow(abs(dot(normalize(vN),normalize(vP))),2.4);float rise=pow(1.-vU.y,1.7)*smoothstep(0.,.08,vU.y);'
    +'float s=.5+.28*sin(a*5.+uT*.35)+.22*sin(a*9.-uT*.5+1.7);gl_FragColor=vec4(mix(uC,vec3(1.,.98,.9),.35*(1.-vU.y)),uK*edge*rise*s*.5);}'},add));
  const rays=new T.Group();rays.add(mesh(new T.CylinderGeometry(1.15,0.5,1.5,40,1,true),shaft,[0,1.65,0]),mesh(new T.CylinderGeometry(0.7,0.3,1.25,32,1,true),shaft,[0,1.52,0]));
  const N=26,seed=[...Array(N)].map(()=>[Math.random(),Math.random()*6.28,Math.random(),0.1+Math.random()*0.16]),dp=new Float32Array(N*3),dc=new Float32Array(N*3);
  const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));dg.setAttribute('color',new T.BufferAttribute(dc,3));
  const dust=new T.Points(dg,new T.PointsMaterial(Object.assign({map:soft,size:0.15,vertexColors:true},add)));dust.frustumCulled=false;
  g.add(rays,bloom,core,dust);
  const shine=(on,t)=>{const f=1+0.03*Math.sin(t*2.3)+0.02*Math.sin(t*5.1+1);U.uK.value=on;U.uT.value=t;rays.visible=bloom.visible=core.visible=dust.visible=on>0.01;
   bloom.material.opacity=on*0.6*f;bloom.scale.set(2.5*(0.5+0.5*on),1.9*(0.5+0.5*on),1);core.material.opacity=on*0.6*f;core.scale.set(1.5,0.6,1);
   for(let i=0;i<N;i++){const[a,b,r,v]=seed[i],h=(a+t*v)%1,w=(0.15+r*0.45)*(0.8+h*0.7),l=on*Math.sin(Math.PI*h)*(0.6+0.4*Math.sin(t*3+b));
    dp[i*3]=Math.cos(b+t*0.25)*w*1.2;dp[i*3+1]=0.95+h*1.15;dp[i*3+2]=Math.sin(b+t*0.25)*w*0.7;dc[i*3]=col.r*l;dc[i*3+1]=col.g*l;dc[i*3+2]=col.b*l}
   dg.attributes.position.needsUpdate=dg.attributes.color.needsUpdate=true};
  return{g,lid,glow,shine}}
};
window.THEME_CHEST=THEME_CHEST;
})();
