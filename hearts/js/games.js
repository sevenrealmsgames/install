/* Hearts of the Fifty-Two: the five classic solitaires. Only the rules: no faces and no screens, so every game can be tested on its own.
   Every game is a row of piles (g.p), each a list of cards with the top one last. Cards are 0 to 51 as in rules.js; Spider uses two packs, so 52 to 103 are the same people again.
   A move is {a: from pile, i: from which card up, b: to pile}. Everything that happens is kept as small steps, so any move can be taken back. */
(function(root){'use strict';
const N=typeof module!=='undefined',R=N?require('./rules.js'):root.Rules,D=N?(()=>{try{return require('./deals.js')}catch(e){return{}}})():root.Deals||{};
const G={},rank=c=>c%13,suit=c=>(c%52)/13|0,red=c=>suit(c)<2,top=a=>a[a.length-1],range=(a,b)=>Array.from({length:b-a},(_,i)=>a+i);G.rank=rank;G.suit=suit;
/* where each game keeps its piles */
G.AT={klondike:{stock:0,waste:1,home:range(2,6),cols:range(6,13)},spider:{stock:0,home:range(1,9),cols:range(9,19)},freecell:{cells:range(0,4),home:range(4,8),cols:range(8,16)},pyramid:{stock:0,waste:1,gone:2,spots:range(3,31)},peaks:{stock:0,waste:1,spots:range(2,30)}};
/* the pyramid and the three peaks: where each card sits (x in half cards), and which two lie on top of it */
const PYR=[];for(let r=0;r<7;r++)for(let c=0;c<=r;c++)PYR.push({x:6-r+c*2,y:r});const PEAK=[[3,9,15],[2,4,8,10,14,16],range(0,9).map(i=>i*2+1),range(0,10).map(i=>i*2)].flatMap((r,y)=>r.map(x=>({x,y})));
const over=S=>S.map(q=>S.map((o,i)=>o.y===q.y+1&&Math.abs(o.x-q.x)===1?i:-1).filter(i=>i>=0));G.SPOTS={pyramid:PYR,peaks:PEAK};const ON={pyramid:over(PYR),peaks:over(PEAK)};
G.open=(g,p)=>{const s=G.AT[g.k].spots;if(!s)return true;const j=p-s[0];return j<0||ON[g.k][j].every(i=>!g.p[s[0]+i].length)};
/* The families may change places without changing the game, so one good deal makes eight */
const TURN=[[0,1,2,3],[1,0,2,3],[0,1,3,2],[1,0,3,2],[2,3,0,1],[3,2,0,1],[2,3,1,0],[3,2,1,0]];
/* lv: Klondike 1 or 3 cards at a time; Spider 1, 2 or 4 (how choosy people are about families) */
G.deal=(k,seed,lv=1,turn=0)=>{const A=G.AT[k],n=k==='spider'?104:52,d=R.shuffle([...Array(n).keys()],R.random(seed*7+{klondike:1,spider:2,freecell:3,pyramid:4,peaks:5}[k])).map(c=>(c>51?52:0)+TURN[turn][suit(c)]*13+rank(c)),p=Array.from({length:{klondike:13,spider:19,freecell:16,pyramid:31,peaks:30}[k]},()=>[]),dn=[];
 if(k==='klondike'){A.cols.forEach((t,j)=>{for(let i=0;i<=j;i++){const c=d.pop();p[t].push(c);if(i<j)dn.push(c)}});p[0]=d}
 else if(k==='spider'){A.cols.forEach((t,j)=>{const m=j<4?6:5;for(let i=0;i<m;i++){const c=d.pop();p[t].push(c);if(i<m-1)dn.push(c)}});p[0]=d}
 else if(k==='freecell')d.forEach((c,i)=>p[8+i%8].push(c));
 else{for(const s of A.spots)p[s].push(d.pop());if(k==='peaks')p[1].push(d.pop());p[0]=d}
 return{k,lv,p,dn,steps:[]}};
const same=(g,a,b)=>g.lv===1||(g.lv===2?red(a)===red(b):suit(a)===suit(b)),fits=(g,c,t)=>rank(t)===rank(c)+1&&(g.k==='spider'||red(c)!==red(t));
/* the first card of the longest run that may be picked up together from a column */
G.run=(g,p)=>{const a=g.p[p];let i=a.length-1;while(i>0&&!g.dn.includes(a[i-1])&&fits(g,a[i],a[i-1])&&(g.k!=='spider'||same(g,a[i],a[i-1])))i--;return i};
const room=(g,to)=>{const A=G.AT.freecell,c=A.cells.filter(i=>!g.p[i].length).length,e=A.cols.filter(i=>!g.p[i].length&&i!==to).length;return(c+1)<<e};
G.can=(g,a,i,b)=>{const A=G.AT[g.k],P=g.p[a],c=P&&P[i];if(c==null||a===b||g.dn.includes(c)||a===A.stock)return false;const T=g.p[b],t=top(T),last=i===P.length-1;
 if(g.k==='pyramid'){if(!last||a===2||!G.open(g,a))return false;if(b===2)return rank(c)===12;return b!==0&&t!=null&&G.open(g,b)&&rank(c)+rank(t)===11}
 if(g.k==='peaks')return a>1&&b===1&&G.open(g,a)&&R.near(c%52,t%52);
 if(g.k!=='spider'&&A.home.includes(b))return last&&!A.home.includes(a)&&b===A.home[suit(c)]&&T.length===rank(c);
 if(A.cells&&A.cells.includes(b))return last&&!T.length&&!A.cells.includes(a);
 if(!A.cols.includes(b)||g.k==='spider'&&A.home.includes(a))return false;if(A.cols.includes(a)){if(i<G.run(g,a))return false}else if(!last)return false;
 if(g.k==='freecell'&&P.length-i>room(g,b))return false;return t==null?g.k!=='klondike'||rank(c)===12:fits(g,c,t)};
/* every move there is. wise: leave out the ones that get nobody anywhere */
G.moves=(g,wise)=>{const A=G.AT[g.k],o=[],P=g.p;
 if(A.spots){const s=A.spots.filter(i=>P[i].length&&G.open(g,i));if(g.k==='pyramid'){if(P[1].length)s.push(1);s.forEach((a,x)=>{if(rank(top(P[a]))===12)o.push({a,i:P[a].length-1,b:2});else for(const b of s.slice(x+1))if(G.can(g,a,P[a].length-1,b))o.push({a,i:P[a].length-1,b})})}else for(const a of s)if(G.can(g,a,0,1))o.push({a,i:0,b:1})}
 else{const from=[...(A.waste!=null?[A.waste]:[]),...(A.cells||[]),...A.cols];for(const a of from){const n=P[a].length;if(!n)continue;const col=A.cols.includes(a),lo=col?G.run(g,a):n-1;
   if(g.k!=='spider'){const h=A.home[suit(P[a][n-1])];if(G.can(g,a,n-1,h))o.push({a,i:n-1,b:h})}
   let blank=false;for(const b of A.cols){if(b===a)continue;const e=!P[b].length;if(e&&blank)continue;for(let i=lo;i<n;i++){if(!G.can(g,a,i,b))continue;if(wise){if(e&&i===0&&col)continue;if(!e&&i>0&&col&&!g.dn.includes(P[a][i-1])&&fits(g,P[a][i],P[a][i-1])&&(g.k!=='spider'||same(g,P[a][i],P[a][i-1])||!same(g,P[a][i],top(P[b])))&&g.k!=='klondike')continue;if(e&&i>lo&&g.k!=='freecell')continue;if(g.k==='klondike'&&col&&i>0&&!g.dn.includes(P[a][i-1])){const u=P[a][i-1];if(P[A.home[suit(u)]].length!==rank(u))continue}}o.push({a,i,b})}if(e)blank=true}
   if(A.cells&&col){const f=A.cells.find(q=>!P[q].length);if(f!=null)o.push({a,i:n-1,b:f})}}}
 if(A.stock!=null){if(P[0].length){if(g.k!=='spider'||!wise||A.cols.every(c=>P[c].length))o.push({a:0})}else if(A.waste!=null&&g.k!=='peaks'&&P[1].length>1)o.push({a:1,b:0,all:1})}
 return o};
/* Does a move. Says who met whom, and how many went home */
const put=(g,o,q)=>{const[a,b,n,v]=q,x=g.p[a].splice(g.p[a].length-n,n);if(v)x.reverse();g.p[b].push(...x);o.push(q)};
G.play=(g,m)=>{const A=G.AT[g.k],o=[];let met=null,home=0;const flip=p=>{const t=top(g.p[p]);if(t!=null&&g.dn.includes(t)){g.dn.splice(g.dn.indexOf(t),1);o.push([t])}};
 if(m.all){if(g.p[0].length||!g.p[1].length)return null;put(g,o,[1,0,g.p[1].length,1])}
 else if(m.a===0&&A.stock===0){if(!g.p[0].length)return null;if(g.k==='spider')for(const c of A.cols){if(g.p[0].length)put(g,o,[0,c,1,0])}else put(g,o,[0,1,g.k==='klondike'?Math.min(g.lv,g.p[0].length):1,1])}
 else{if(!G.can(g,m.a,m.i,m.b))return null;const c=g.p[m.a][m.i],t=top(g.p[m.b]);
  if(g.k==='pyramid'){put(g,o,[m.a,2,1,0]);if(m.b!==2){put(g,o,[m.b,2,1,0]);met=[c%52,t%52]}}
  else{put(g,o,[m.a,m.b,g.p[m.a].length-m.i,0]);if(A.home&&A.home.includes(m.b))home=1;else if(t!=null&&(A.cols||[]).concat(g.k==='peaks'?[1]:[]).includes(m.b))met=[c%52,t%52];if(A.cols&&A.cols.includes(m.a))flip(m.a)}}
 if(g.k==='spider')for(const c of A.cols){const a=g.p[c],s=a.length-13;if(s<0||rank(a[s])!==12||g.dn.includes(a[s]))continue;let ok=true;for(let i=s+1;i<a.length&&ok;i++)ok=rank(a[i-1])===rank(a[i])+1&&same(g,a[i],a[i-1]);if(ok){put(g,o,[c,A.home.find(h=>!g.p[h].length),13,0]);home=13;flip(c)}}
 g.steps.push({o});return{met,home}};
G.undo=g=>{const s=g.steps.pop();if(!s)return null;for(const q of s.o.slice().reverse()){if(q.length===1)g.dn.push(q[0]);else{const x=g.p[q[1]].splice(g.p[q[1]].length-q[2],q[2]);if(q[3])x.reverse();g.p[q[0]].push(...x)}}return s};
G.left=g=>{const A=G.AT[g.k];return A.spots?A.spots.filter(i=>g.p[i].length).length:(g.k==='spider'?104:52)-A.home.reduce((n,h)=>n+g.p[h].length,0)};
G.won=g=>G.left(g)===0;
/* The shortest way, by any moves at all, to turn a card over, send somebody home or use a card from the pack. Cards may come back out of their home for it.
   null: we looked everywhere and there is none. undefined: too much to look through, so we can't say */
const pack=(g,m)=>G.AT[g.k].stock===0&&(m.a===0||!!m.all);
G.way=(g,limit=1200,ms=40)=>{const A=G.AT[g.k],t0=Date.now(),down=g.dn.length,left=G.left(g),id=x=>(A.cells?A.cells.map(i=>x.p[i].join()).sort():[x.p[0].length,A.waste?x.p[1].length:0]).concat(A.spots?A.spots.map(i=>x.p[i].length):A.cols.map(i=>x.p[i].join()).sort()).join(';');
 const seen=new Set([id(g)]),Q=[{g:copy(g)}];for(let n=0;n<Q.length;n++){if(n>=limit||!(n&15)&&Date.now()-t0>ms)return;const x=Q[n],mv=G.moves(x.g).filter(m=>g.k!=='spider'||!pack(g,m));
  if(A.home&&g.k!=='spider')for(const a of A.home)for(const b of[...A.cols,...(A.cells||[])]){const i=x.g.p[a].length-1;if(G.can(x.g,a,i,b))mv.push({a,i,b})}
  for(const m of mv){const c=copy(x.g);G.play(c,m);const q={g:c,m,up:x};if(c.dn.length<down||G.left(c)<left||g.k==='klondike'&&m.a===1&&!m.all){const o=[];for(let y=q;y.up;y=y.up)o.push(y.m);return o.reverse()}const k=id(c);if(!seen.has(k)){seen.add(k);Q.push(q)}}}
 return null};
/* Nothing left to try? Only said when it is certain. (The player can always take moves back, or call it a day before this) */
G.stuck=g=>{if(G.won(g))return false;const A=G.AT[g.k];if(g.k==='pyramid'){const s=A.spots.filter(i=>g.p[i].length&&G.open(g,i)).map(i=>rank(top(g.p[i]))),d=[...g.p[0],...g.p[1]].map(rank);return!s.some((r,i)=>r===12||d.includes(11-r)||s.some((q,j)=>j>i&&q+r===11))&&!s.includes(12)}
 if(g.k==='peaks')return!G.moves(g).length;if(g.k==='spider'&&g.p[0].length||G.moves(g,true).some(m=>!pack(g,m)))return false;return G.way(g)===null};
/* When every card can be seen, the rest of Klondike or FreeCell can play itself */
G.auto=g=>{const A=G.AT[g.k];if(A.spots||g.k==='spider'||g.dn.length)return null;if(g.k==='klondike'&&(g.p[0].length||g.p[1].length>1))return null;if(g.k==='freecell'&&A.cols.some(c=>g.p[c].some((x,i)=>i&&rank(g.p[c][i-1])<rank(x))))return null;for(const a of[...(A.waste!=null?[A.waste]:[]),...(A.cells||[]),...A.cols]){const n=g.p[a].length;if(n&&G.can(g,a,n-1,A.home[suit(g.p[a][n-1])]))return{a,i:n-1,b:A.home[suit(g.p[a][n-1])]}}return null};
/* ---- looking ahead: used to find deals that can be won, and for hints ---- */
const copy=g=>({k:g.k,lv:g.lv,p:g.p.map(a=>a.slice()),dn:g.dn.slice(),steps:[]});G.copy=copy;
const key=g=>{const A=G.AT[g.k],P=g.p;if(g.k==='pyramid'){const u=Array(13).fill(0);P[0].concat(P[1]).forEach(c=>u[rank(c)]++);return A.spots.map(i=>P[i].length).join('')+u.join('')+'.'+P[0].length}if(g.k==='peaks')return A.spots.map(i=>P[i].length).join('')+P[0].length+'.'+rank(top(P[1]));
 if(g.k==='freecell')return A.cells.map(i=>P[i][0]??'').sort().join()+'|'+A.cols.map(i=>P[i].join()).sort().join(';');if(g.k==='spider')return P[0].length+'|'+A.cols.map(i=>P[i].map(c=>c%52).join()+(P[i].filter(c=>g.dn.includes(c)).length)).sort().join(';');return P[0].length+'|'+P[1].length+'|'+A.cols.map(i=>P[i].join()).join(';')};
const far=g=>{const A=G.AT[g.k],P=g.p;let h=0;if(A.spots)return G.left(g)*4+(g.k==='peaks'?(23-P[0].length)*.8:0);
 if(g.k==='spider'){h=g.dn.length*5+P[0].length*.6;for(const c of A.home)if(!P[c].length)h+=22;for(const c of A.cols){const a=P[c];if(!a.length)h-=9;for(let i=1;i<a.length;i++)if(!g.dn.includes(a[i-1]))h+=fits(g,a[i],a[i-1])?same(g,a[i],a[i-1])?-.8:1.2:4.5}return h}
 h=G.left(g)*2+g.dn.length*(g.k==='klondike'?6:0);for(const c of A.cols){const a=P[c];for(let i=1;i<a.length;i++){const lo=Math.min(...a.slice(0,i).map(rank));if(rank(a[i])>lo)h+=1.6}if(!a.length)h-=2}if(A.cells)h+=A.cells.filter(i=>P[i].length).length*1.2;
 for(let s=0;s<4;s++){const need=P[A.home[s]].length;if(need<13)for(const c of A.cols){const i=P[c].findIndex(x=>suit(x)===s&&rank(x)===need);if(i>=0)h+=(P[c].length-1-i)*1.4}}return h};
/* Best guesses first. Gives {win: [moves]} or {first: the most hopeful move} */
G.look=(g,limit=4000,ms=1e9)=>{const t0=Date.now(),Q=[],up=i=>{while(i){const j=i-1>>1;if(Q[j].f<=Q[i].f)break;[Q[i],Q[j]]=[Q[j],Q[i]];i=j}},pop=()=>{const a=Q[0],b=Q.pop();if(Q.length){Q[0]=b;let i=0;for(;;){let j=2*i+1;if(j>=Q.length)break;if(j+1<Q.length&&Q[j+1].f<Q[j].f)j++;if(Q[j].f>=Q[i].f)break;[Q[i],Q[j]]=[Q[j],Q[i]];i=j}}return a};
 const seen=new Set([key(g)]),path=n=>{const o=[];for(;n.up;n=n.up)o.push(n.m);return o.reverse()};let n=0,best=null;Q.push({g:copy(g),f:0,d:0});
 while(Q.length&&n++<limit&&(n&31||Date.now()-t0<ms)){const x=pop();for(const m of G.moves(x.g,true)){const c=copy(x.g);if(!G.play(c,m))continue;c.steps=[];const k=key(c);if(seen.has(k))continue;seen.add(k);const draw=m.a===0||m.all,q={g:c,m,up:x,d:x.d+(draw?.25:1)};if(G.won(c))return{win:path(q),n};const h=far(c);q.f=h+q.d*.22;Q.push(q);up(Q.length-1);if(!best||h<best.h)best={h,q}}}
 return{win:null,first:best?path(best.q)[0]:null,n,out:!Q.length}};
/* How many times this game has already looked exactly like this */
G.been=g=>{const c={...copy(g),steps:g.steps.slice()},now=JSON.stringify(g.p);let n=0;while(G.undo(c))if(JSON.stringify(c.p)===now)n++;return n};
/* The next move to suggest, or null when there is nothing worth trying. A way to win, once seen, is remembered to the end, so that the next hint can't lose it again.
   The Pyramid and the hills are small enough to look a good deal further. If no win is in sight and we keep coming back to the same cards, it looks for any way forward, and remembers that too */
let plan=new Map;const mark=g=>g.k+g.lv+JSON.stringify(g.p),keepTo=(g,way)=>{if(plan.size>3000)plan=new Map;const c=copy(g);for(const m of way){plan.set(mark(c),m);G.play(c,m)}};
G.hint=g=>{const at=mark(g),small=!!G.AT[g.k].spots;if(plan.has(at))return plan.get(at);const r=G.look(g,small?60000:2500,small?140:220);if(r.win){keepTo(g,r.win);return r.win[0]}const round=G.been(g)>1;if(r.first&&!round&&!(pack(g,r.first)&&G.stuck(g)))return r.first;
 const w=G.way(g);if(w){plan=new Map;keepTo(g,w);return w[0]}if(g.k==='spider'&&g.p[0].length)return{a:0};return w===null||round?null:G.moves(g,true)[0]||G.moves(g)[0]||null};
/* The move a tap should make: home if it can, else onto the best column */
G.tap=(g,a,i)=>{const A=G.AT[g.k],P=g.p[a],n=P.length;if(A.spots||!n)return null;const c=[];if(A.home&&g.k!=='spider'&&i===n-1&&G.can(g,a,i,A.home[suit(P[i])]))return{a,i,b:A.home[suit(P[i])]};
 for(const b of A.cols)if(G.can(g,a,i,b)){const T=g.p[b],t=top(T);c.push([t==null?0:10+(g.k==='spider'&&same(g,P[i],t)?5:0)+T.length*.01,b])}if(A.cells&&A.cols.includes(a)&&i===n-1){const f=A.cells.find(q=>!g.p[q].length);if(f!=null)c.push([1,f])}
 if(c.length&&!(i===0&&A.cols.includes(a)&&Math.max(...c.map(q=>q[0]))<10)){c.sort((x,y)=>y[0]-x[0]);return{a,i,b:c[0][1]}}return null};
/* A deal we know can be won. which: any number; ease 0 (easiest) to 1 */
G.good=(k,which,lv=1,ease=null)=>{const L=(D[k]||{})[k==='spider'||k==='klondike'?lv:1]||[];if(!L.length)return G.deal(k,which%100000+1,lv,which%8);const n=ease==null?L.length:Math.max(1,Math.ceil(L.length*ease));return G.deal(k,L[which%n],lv,(which/n|0)%8)};
if(N)module.exports=G;root.Games=G})(typeof window!=='undefined'?window:globalThis);
