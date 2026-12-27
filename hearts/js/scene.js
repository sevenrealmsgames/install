/* The village green. One lifelike picture for each season, with the people standing in it, each the right size for how far away they are. */
(function(){'use strict';const W=2400,H=1344,F=24/36*W,EYE=3.1,SKY=H/2-.012*W,PPM=400*(160/36)/9; // the camera that took the pictures: see making/village.py and making/people.py
const $=i=>document.getElementById(i),world=$('world'),folk=$('folk'),view=$('view'),A={x:W/2,z:1,y:H/2,men:new Map};
A.at=(x,d)=>({x:W/2+F*x/d,y:SKY+F*EYE/d,s:F/d/PPM});
A.season=(n,hush)=>{const s=['spring','summer','autumn','winter'][n];if(A.now===s)return;A.now=s;view.src=`pictures/village/${s}.webp`;$('scene').classList.toggle('snowy',s==='winter')};
/* the picture for somebody's age, or the nearest age there is one for */
const near=(k,p)=>{const m=window.Have?Have[k][p.pool]:8191,has=r=>r>=0&&r<13&&m>>r&1;let r=p.r;for(let d=0;d<13;d++){if(has(p.r-d)){r=p.r-d;break}if(has(p.r+d)){r=p.r+d;break}}return`pictures/${k}/${String(p.pool).padStart(3,'0')}-${String(r).padStart(2,'0')}.webp`};A.face=p=>near('faces',p);A.body=p=>near('bodies',p);
/* puts somebody on the green, or moves them. look: 1 to face right, -1 to face left */
A.put=(id,p,x,d,look,o={})=>{const q=A.at(x,d);let e=A.men.get(id);const fresh=!e;if(fresh){e=document.createElement('div');e.className='man';e.dataset.id=p.i;folk.append(e);A.men.set(id,e);if(o.from!=null){e.style.transition='none';e.style.left=A.at(o.from,d).x+'px';e.classList.add('out')}}
 e.dataset.id=p.i;e.title=p.n;e.style.backgroundImage=`url(${A.body(p)})`;const left=Cast[p.pool][4]===1,flip=(look>0)===left?-1:1;e.style.top=q.y+'px';e.style.zIndex=1000-d*50|0;e.style.transform=`scale(${flip*q.s},${q.s})`;
 if(fresh&&o.from!=null){e.offsetWidth;e.style.transition='';e.classList.remove('out')}e.style.left=q.x+'px';return e};
A.drop=(id,to)=>{const e=A.men.get(id);if(!e)return;A.men.delete(id);if(to!=null){e.style.left=A.at(to,9).x+'px'}e.classList.add('out');setTimeout(()=>e.remove(),600)};A.clear=()=>{for(const e of A.men.values())e.remove();A.men.clear()};
/* what part of the picture is seen */
A.look=(x,y,z,soft)=>{const b=$('scene').getBoundingClientRect();z=Math.max(z,b.width/W,b.height/H);x=Math.max(b.width/2/z,Math.min(W-b.width/2/z,x));y=Math.max(b.height/2/z,Math.min(H-b.height/2/z,y));A.x=x;A.y=y;A.z=z;world.classList.toggle('soft',!!soft);world.style.transform=`translate(${b.width/2-x*z}px,${b.height/2-y*z}px) scale(${z})`};
A.wide=()=>{const b=$('scene').getBoundingClientRect();const z=Math.max(b.height/1080,b.width/1900);A.look(A.x,H-b.height/z/2,z)};A.near=()=>{const b=$('scene').getBoundingClientRect(),z=Math.min(1.1,Math.max(b.height/560,b.width/1500));A.look(W/2,SKY+F*EYE/8.2-.2*b.height/z,z)};
let drag=null;$('scene').addEventListener('pointerdown',e=>{if(document.body.dataset.screen!=='home'||e.target.closest('button'))return;drag={x:e.clientX,w:A.x,moved:0}});addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;drag.moved=Math.max(drag.moved,Math.abs(d));A.look(drag.w-d/A.z,A.y,A.z)});addEventListener('pointerup',()=>{A.dragged=drag&&drag.moved>8;drag=null});addEventListener('pointercancel',()=>drag=null);
window.Scene=A})();
