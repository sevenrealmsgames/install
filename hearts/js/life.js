/* Hearts of the Fifty-Two: the village and everybody's lives. No screens here, so whole generations can be tested in a moment.
   A year is 8 hands. Then everybody is one card older, the Kings sail for the sunny islands, and four babies arrive as the new Aces. */
(function(root){'use strict';const N=typeof module!=='undefined',R=N?require('./rules.js'):root.Rules,W=N?require('./words.js'):root.Words,C=N?require('./cast.js'):root.Cast;
const L={HANDS:8,FRIEND:4,BEST:11,SWEET:3,ASK:7,GROWN:6};const YEARS=[1,4,7,11,14,17,21,26,33,42,52,64,78];L.YEARS=YEARS;
const key=(a,b)=>a<b?a+'-'+b:b+'-'+a;L.key=key;
L.rnd=S=>{S.rs=(S.rs*16807+11)%2147483647;return(S.rs%1000003)/1000003};const pick=(S,a)=>a[L.rnd(S)*a.length|0];
L.love=p=>p.r<6&&p.kt!=null?W.KID[p.kt]:W.THINGS[p.t];L.family=n=>{const k=n-52;return k<0?n/13|0:(k+(k>>2)%2*2)%4};const view=p=>({...p,love:L.love(p)});
L.fill=(S,t,a,b,c)=>W.fill(t,{a:a!=null&&view(S.people[a]),b:b!=null&&view(S.people[b]),c:c!=null&&view(S.people[c])});
/* ---- a new village ---- */
L.create=(seed,name)=>{const S={v:1,seed,rs:seed%2147483647||7,name:name||'Thimble Green',year:1,hand:0,played:0,next:0,people:{},deck:[],bonds:{},sweet:{},wait:{},log:[],used:{},freeze:false,stats:{met:0,wishes:0,cleared:0,wed:0,born:0}};
 for(let n=0;n<52;n++)add(S,{pool:n,s:n/13|0,r:n%13,x:C[n][0]});
 // who belongs to whom: some couples to begin with, and most children have a mother or father in the pack
 const P=Object.values(S.people),by=(s,r)=>P[s*13+r];const pairs=[[0,12,1,11],[2,12,3,12],[1,12,2,11],[3,11,0,10],[1,10,3,9],[2,9,0,8],[3,8,1,7],[2,7,1,8],[0,9,2,10]];for(const[a,b,c,d]of pairs){const p=by(a,b),q=by(c,d);if(p.x!==q.x||n2(p,q)<.5){p.sp=q.i;q.sp=p.i;S.bonds[key(p.i,q.i)]=14;p.home=q.home=newHome(S)}}
 const par=[8,8,9,9,10,10,11,12];for(let s=0;s<4;s++)for(let r=0;r<8;r++){const m=by(s,par[r]);const k=by(s,r);k.ma=m.i;if(m.sp!=null)k.pa=m.sp}
 // two pairs are already a little sweet on each other, so there's something to hope for from the first hand
 let m=0;for(let r=6;r<11&&m<2;r++)for(let a=0;a<4&&m<2;a++)for(let b=0;b<4&&m<2;b++){const p=by(a,r),q=by(b,r+1);if(a!==b&&L.spark(S,p.i,q.i)&&!Object.keys(S.sweet).some(k=>k.split('-').some(i=>+i===p.i||+i===q.i))){S.sweet[key(p.i,q.i)]=1;S.bonds[key(p.i,q.i)]=3+m;m++}}
 return S};
const n2=(p,q)=>((p.i*7919+q.i*104729)%1000)/1000;
function add(S,o){const i=S.next++,taken=new Set(S.deck.map(d=>S.people[d].n)),names=(o.x==='f'?W.F:W.M).filter(n=>!taken.has(n)),p={i,n:pick(S,names),pool:o.pool,s:o.s,r:o.r,x:o.x,b:S.year-o.r,t:L.rnd(S)*W.THINGS.length|0,kt:L.rnd(S)*W.KID.length|0,g:L.rnd(S)<.08?1:0};if(o.ma!=null)p.ma=o.ma;if(o.pa!=null)p.pa=o.pa;S.people[i]=p;S.deck[o.s*13+o.r]=i;return p}
L.who=(S,c)=>S.people[S.deck[c]];
L.kin=(S,a,b)=>{const up=i=>{const p=S.people[i],o=[i];for(const q of[p.ma,p.pa])if(q!=null){o.push(q);const g=S.people[q];for(const h of[g&&g.ma,g&&g.pa])if(h!=null)o.push(h)}return o};const A=S.people[a],B=S.people[b];if(A.s===B.s)return true;const x=up(a),y=up(b);return x.some(i=>y.includes(i))};
/* could these two fall in love? Only grown-ups, only when both are free, never within a family. A few people prefer their own sex */
L.spark=(S,a,b)=>{const A=S.people[a],B=S.people[b];if(A.r<L.GROWN||B.r<L.GROWN||A.sp!=null||B.sp!=null||L.kin(S,a,b))return false;if(S.apart&&S.apart[key(a,b)]>S.played)return false;const ok=(A.x!==B.x)?!A.g&&!B.g:A.g&&B.g;return ok&&n2(a<b?A:B,a<b?B:A)>.12};
L.bond=(S,a,b)=>S.bonds[key(a,b)]||0;
L.tie=(S,a,b)=>{const A=S.people[a],B=S.people[b],n=L.bond(S,a,b);if(A.sp===b)return'wed';if(S.sweet[key(a,b)])return'sweet';if(A.ma===b||A.pa===b||B.ma===a||B.pa===a)return'kin';if(n>=L.BEST)return'best';if(n>=L.FRIEND)return'friend';return A.s===B.s?'kin':''};
/* ---- a hand: the cards, and three wishes that can certainly be granted ---- */
L.newHand=S=>{const first=S.played<2,lay=first?[5,0][S.played]:null,{g,way}=R.deal((S.seed*31+S.played*7919+S.year)>>>0,first?1:.85,lay);const seen=new Set,o=[];
 for(const[x,y]of R.meetings(g,way)){const a=S.deck[x],b=S.deck[y],k=key(a,b);if(seen.has(k))continue;seen.add(k);o.push({a,b,v:L.hope(S,a,b)})}
 return{g,wishes:L.three(S,o),met:[],lay:R.LAYOUTS[g.lay].name}};
/* how much the village would like these two to meet today */
L.hope=(S,a,b)=>{const k=key(a,b),A=S.people[a],B=S.people[b],n=L.bond(S,a,b);let v=L.rnd(S)*1.6;
  if(S.rows&&S.rows[k])v+=6;else if(S.sweet[k])v+=n>=L.ASK-3?7:5;else if(L.spark(S,a,b))v+=3+Math.min(2,n*.5);else if(A.sp===b)v+=.6;else if(A.ma===b||A.pa===b||B.ma===a||B.pa===a)v+=1.6;else if(n>=2&&n<L.FRIEND)v+=2.2;else if(Math.abs(A.r-B.r)===12)v+=2.4;else if(n>=L.BEST)v-=1;if(S.wait[k]>S.played)v-=5;return v};
L.three=(S,o)=>{o.sort((p,q)=>q.v-p.v);const w=[],busy={};for(const q of o){if(w.length===3)break;if((busy[q.a]||0)+(busy[q.b]||0)>0)continue;busy[q.a]=busy[q.b]=1;w.push({a:q.a,b:q.b,t:wish(S,q.a,q.b),done:false})}return w};
/* a day with one of the other solitaires. The wishes are for people who could meet in that game */
L.newGame=(S,g)=>{const o=[],k=g.k;for(let x=0;x<52;x++)for(let y=x+1;y<52;y++){const p=x%13,q=y%13,d=Math.abs(p-q),r=(x<26)===(y<26);if(k==='pyramid'?p+q===11:k==='peaks'?d===1||d===12:k==='spider'?d===1:d===1&&!r)o.push({a:S.deck[x],b:S.deck[y],v:L.hope(S,S.deck[x],S.deck[y])})}return{g,kind:k,wishes:L.three(S,o),met:[]}};
L.grant=(S,a,b)=>fresh(S,'grant',W.GRANT,a,b);L.homeward=(S,a)=>fresh(S,'homeward',W.HOMEWARD,a);L.one=(S,k,list)=>fresh(S,k,list);
function wish(S,a,b){const A=S.people[a],B=S.people[b],n=L.bond(S,a,b),t=L.tie(S,a,b),k=key(a,b),say=(x,p=a,q=b)=>L.fill(S,x,p,q);
 if(S.rows&&S.rows[k])return say(pick(S,W.MAKEUP));
 if(t==='sweet')return say(n>=L.ASK-3?'{a} has something to ask {b}.':pick(S,['{a} hopes to bump into {b}. Again.','{a} would like to see {b}, for no reason at all.','{a} has {a.gift} for {b}.']));if(L.spark(S,a,b))return say(pick(S,['{a} would like to get to know {b}.','{a} noticed {b} across the green.','{a} wonders if {b} likes {a.of}.']));
 if(t==='wed')return say('{a} would like a walk with {b}.');const[o,y]=A.r>B.r?[a,b]:[b,a];if(Math.abs(A.r-B.r)===12)return say('{a} would like to hold little {b}.',o,y);if(A.ma===b||A.pa===b||B.ma===a||B.pa===a)return say(pick(S,['{a} would like an hour with {b}.','{b} misses {a}.']),o,y);
 if(A.r<6&&B.r<6)return say(pick(S,['{a} wants to play with {b}.','{a} has a very shiny stone to show {b}.']));return say(pick(S,['{a} would like a chat with {b}.','{a} owes {b} a visit.','{a} wants to show {b} {a.his} {a.of1}.','{a} hasn\'t seen {b} for a while.']))}
L.met=(S,H,cards)=>{const a=S.deck[cards[0]],b=S.deck[cards[1]];H.met.push([a,b]);const w=H.wishes.find(q=>!q.done&&key(q.a,q.b)===key(a,b));if(w)w.done=H.met.length;return{a,b,wish:w||null}};
L.unmet=H=>{const n=H.met.length;H.met.pop();for(const w of H.wishes)if(w.done===n)w.done=false};
/* one line about two people who have just met */
L.line=(S,a,b)=>{if(L.cross(S,a,b))return fresh(S,'say-row',W.SAY.row,a,b);const A=S.people[a],B=S.people[b],t=L.tie(S,a,b);let k='any',x=a,y=b;if(A.r===0||B.r===0){k=A.r===0&&B.r===0?'kids':'baby';if(A.r===0&&B.r)[x,y]=[b,a]}else if(t==='wed'||t==='sweet')k=t;else if(A.r<6&&B.r<6)k='kids';else if(t==='best')k='best';else if(t==='kin'&&L.rnd(S)<.5){k='kin';if(B.r>A.r)[x,y]=[b,a]}else if(A.r>10&&B.r>10)k='elder';return fresh(S,'say-'+k,W.SAY[k],x,y)};
/* picks words that haven't been used for the longest time, so stories don't repeat */
function fresh(S,k,list,a,b,c){const u=S.used[k]=S.used[k]||[];let i=[...list.keys()].filter(q=>!u.includes(q));if(!i.length){S.used[k]=u.slice(-Math.max(1,list.length>>1));i=[...list.keys()].filter(q=>!S.used[k].includes(q))}const q=pick(S,i);S.used[k].push(q);return L.fill(S,list[q],a,b,c)}
/* ---- the end of a hand: what came of it. Gives the stories to tell; one may ask the player a question ---- */
L.endHand=(S,H)=>{const out=[],seen={},clear=H.won!=null?H.won:!H.g.left;S.stats.met+=H.met.length;if(clear)S.stats.cleared++;for(const[a,b]of H.met){const k=key(a,b);seen[k]=seen[k]||{a,b,n:0};if(!H.kind||H.kind==='green'||!seen[k].n)seen[k].n++}for(const w of H.wishes)if(w.done){const k=key(w.a,w.b);if(seen[k])seen[k].n+=2;S.stats.wishes++}
 const told=new Set,tell=(kind,a,b,text,more)=>{out.push({kind,a,b,text,...more});told.add(a);told.add(b)},note=(kind,a,b,text)=>{S.log.push({y:S.year,h:S.hand,k:kind,a,b,t:text})},rest=[];
 for(const k in seen){const{a,b,n}=seen[k],was=S.bonds[k]||0,now=S.bonds[k]=was+n,A=S.people[a],B=S.people[b],kids=A.r<6&&B.r<6;
  if(S.rows&&S.rows[k]){const r=S.rows[k];r.n-=n;if(r.n<=0||H.wishes.some(w=>w.done&&key(w.a,w.b)===k)){delete S.rows[k];const t=kids?fresh(S,'mendkids',W.MENDKIDS,a,b):fresh(S,'mend',W.MEND,a,b);tell('mend',a,b,t);note('mend',a,b,t)}continue}
  if(S.sweet[k]&&A.sp==null&&B.sp==null&&now>=L.ASK&&!(S.wait[k]>S.played)){if(!out.some(q=>q.ask)){const[x,y]=L.rnd(S)<.5?[a,b]:[b,a];tell('ask',x,y,fresh(S,'ask',W.TALE.ask,x,y),{ask:true});continue}}
  else if(!S.sweet[k]&&now>=L.SWEET&&L.spark(S,a,b)){S.sweet[k]=1;const t=fresh(S,'sweet',W.TALE.sweet,a,b);tell('sweet',a,b,t);note('sweet',a,b,t);continue}
  else if(was<L.FRIEND&&now>=L.FRIEND&&A.r&&B.r&&A.sp!==b&&A.s!==B.s){const t=fresh(S,kids?'kidfriend':'friend',kids?W.TALE.kidfriend:W.TALE.friend,a,b);rest.push([3,'friend',a,b,t]);note('friend',a,b,t);continue}
  else if(was<L.BEST&&now>=L.BEST&&!kids&&A.r&&B.r&&A.sp!==b&&!S.sweet[k]){const t=fresh(S,'best',W.TALE.best,a,b);rest.push([4,'best',a,b,t]);note('best',a,b,t);continue}
  let d='any',x=a,y=b;if(A.r===0&&B.r===0)continue;if(A.r===0||B.r===0){d='baby';if(A.r===0)[x,y]=[b,a]}else if(A.sp===b)d='wed';else if(kids)d='kids';else if(L.tie(S,a,b)==='kin'){d='kin';if(B.r>A.r)[x,y]=[b,a]}else if(A.r>10&&B.r>10)d='elder';else if((A.r<6)!==(B.r<6)){d='mixed';if(B.r>A.r)[x,y]=[b,a]}rest.push([L.rnd(S)*2+(H.wishes.some(w=>w.done&&key(w.a,w.b)===k)?1.5:0),'',x,y,d])}
 drama(S,seen,told,tell,note);
 // one very small triumph every day, reported as national news
 {const c=[];for(const k in seen){const{a,b}=seen[k],A=S.people[a],B=S.people[b];if(told.has(a)||told.has(b)||L.cross(S,a,b))continue;const[x,y]=A.r===0?[b,a]:B.r===0?[a,b]:L.rnd(S)<.5?[a,b]:[b,a],X=S.people[x],Y=S.people[y],t=Y.r===0?X.r>=L.GROWN?'baby':'':X.r<6?Y.r<6?'kids':'':X.sp===y?'wed':X.r>=10&&L.rnd(S)<.6?'elder':'any';if(t)c.push([x,y,t])}
  if(c.length){const[x,y,t]=pick(S,c),s=fresh(S,'win-'+t,W.WIN[t],x,y);rest.push([2.6+L.rnd(S),'win',x,y,s]);S.stats.wins=(S.stats.wins||0)+1}}
 rest.sort((p,q)=>q[0]-p[0]);const want=out.length>2?out.length:3;for(const[,kind,a,b,t]of rest){if(out.length>=want)break;if(told.has(a)||told.has(b))continue;tell(kind||t,a,b,kind?t:fresh(S,t,W.TALE[t],a,b))}
 S.hand++;S.played++;return{stories:out,clear,wishes:H.wishes.filter(w=>w.done).length}};
L.answer=(S,a,b,yes)=>{const k=key(a,b);if(!yes){S.wait[k]=S.played+3;return fresh(S,'later',W.TALE.later,a,b)}S.people[a].sp=b;S.people[b].sp=a;delete S.sweet[k];for(const q in S.sweet)if(q.split('-').some(i=>+i===a||+i===b))delete S.sweet[q];S.stats.wed++;const t=fresh(S,'yes',W.TALE.yes,a,b)+' '+L.moveIn(S,a,b);S.log.push({y:S.year,h:S.hand-1,k:'wed',a,b,t});return t};
/* ---- the year turns ---- */
L.yearOver=S=>S.hand>=L.HANDS;
L.turn=S=>{S.hand=0;S.year++;if(S.freeze)return{sail:[],babies:[],frozen:true};const old=S.deck.slice(),sail=[],babies=[];
 // the babies' parents are chosen before anybody is older
 const homes=[0,1,2,3].map(s=>{const P=old.map(i=>S.people[i]).filter(p=>p.s===s&&p.r>=L.GROWN&&p.r<=9),kids=p=>Object.values(S.people).filter(k=>k.ma===p.i||k.pa===p.i).length;const two=P.filter(p=>p.sp!=null&&S.people[p.sp].r<=10&&S.people[p.sp].r>=L.GROWN&&S.deck.includes(p.sp)).sort((p,q)=>kids(p)-kids(q)||p.r-q.r);const alone=P.filter(p=>p.sp==null).sort((p,q)=>kids(p)-kids(q)||q.r-p.r);return{s,p:two[0]||alone[0]||P[0],two:!!two[0]}});
 const seen=n=>!root.Have||root.Have.faces[n]>0&&root.Have.bodies[n]>0,oldest=q=>{const i=S.deck.find(i=>i!=null&&S.people[i].pool===q);return i==null?99:S.people[i].r};const used={};for(const h of homes)if(h.two){const k=key(h.p.i,h.p.sp);if(used[k])h.twin=true;used[k]=1}
 const deck=new Array(52);for(const i of old){const p=S.people[i];if(p.r===12){const q=p.sp!=null&&S.people[p.sp].r<12?p.sp:null;const t=fresh(S,'sail',W.SAIL,i)+(q!=null?' '+L.fill(S,W.TOGETHER,i,q):'');sail.push({a:i,text:t});p.gone=S.year;S.log.push({y:S.year,h:0,k:'sail',a:i,t})}else{p.r++;deck[p.s*13+p.r]=i}}
 S.deck=deck;const busy=new Set(deck.filter(i=>i!=null).map(i=>S.people[i].pool));
 for(const h of homes){const p=h.p,q=h.two?S.people[p.sp]:null,mix=z=>{const u=C[p.pool],v=q?C[q.pool]:u;return(u[z]+v[z])/2};let best=null;for(let n=52;n<C.length;n++){if(busy.has(n)||L.family(n)!==h.s||!seen(n))continue;const d=Math.abs(C[n][1]-mix(1))+Math.abs(C[n][2]-mix(2))+Math.abs(C[n][3]-mix(3))+L.rnd(S)*.25+(S.seenPool&&S.seenPool[n]?.5:0);if(!best||d<best[0])best=[d,n]}
  let n=best&&best[1];if(!best){const all=[];for(let q=52;q<C.length;q++)if(L.family(q)===h.s&&seen(q))all.push(q);n=all.sort((a,b)=>oldest(a)-oldest(b)).pop()}busy.add(n);(S.seenPool=S.seenPool||{})[n]=1;const b=add(S,{pool:n,s:h.s,r:0,x:C[n][0],ma:p.i,pa:q?q.i:null});if(b.pa==null)delete b.pa;S.stats.born++;const t=q?fresh(S,'born',W.BORN,p.i,q.i):fresh(S,'cousin',W.COUSIN,p.i,null,b.i);babies.push({i:b.i,a:p.i,b:q?q.i:null,text:t,twin:!!h.twin});S.log.push({y:S.year,h:0,k:'born',a:b.i,b:p.i,t})}
 for(const k in S.rows||{}){const[a,b]=k.split('-');if(S.people[a].gone||S.people[b].gone)delete S.rows[k]}for(const k in S.bonds){const[a,b]=k.split('-');if((S.people[a].gone||S.people[b].gone)&&S.bonds[k]<L.FRIEND)delete S.bonds[k]}return{sail,babies}};
/* ---- the soap opera: falling out, making up, splitting up, and homes ---- */
L.cross=(S,a,b)=>!!(S.rows&&S.rows[key(a,b)]);
function newHome(S){const used=new Set(Object.values(S.people).filter(p=>!p.gone&&p.home).map(p=>p.home)),f=W.COTTAGE.filter(n=>!used.has(n));return f.length?pick(S,f):'Number '+(10+used.size)}
L.moveIn=(S,a,b)=>{const A=S.people[a],B=S.people[b],h=t=>t.replace(/\{h\}/g,A.home);if(A.home&&!B.home){B.home=A.home;return h(L.fill(S,W.MOVEIN,a,b))}if(B.home&&!A.home){A.home=B.home;return L.fill(S,W.MOVEIN,b,a).replace(/\{h\}/g,B.home)}A.home=B.home=newHome(S);return h(fresh(S,'move',W.MOVE,a,b))};
const ROWKIND={wed:3,sweet:2,friend:1.4,best:1.4,kin:1,kids:1};
function drama(S,seen,told,tell,note){if(S.played<3)return;const R0=S.rows=S.rows||{},apart=k=>{(S.apart=S.apart||{})[k]=S.played+24};
 for(const k in R0){const r=R0[k],[a,b]=k.split('-').map(Number),A=S.people[a],B=S.people[b],age=S.played-r.h;if(A.gone||B.gone){delete R0[k];continue}if(told.has(a)||told.has(b))continue;
  if(A.sp===b&&age>=6&&L.rnd(S)<.3){const[x,y]=L.rnd(S)<.5?[a,b]:[b,a],X=S.people[x],h=S.people[y].home||'the house';delete A.sp;delete B.sp;delete X.home;delete R0[k];S.bonds[k]=2;apart(k);S.stats.split=(S.stats.split||0)+1;const t=fresh(S,'split',W.SPLIT,x,y).replace(/\{h\}/g,h);tell('split',x,y,t);note('split',x,y,t);return}
  if(S.sweet[k]&&age>=4&&L.rnd(S)<.35){delete S.sweet[k];delete R0[k];S.bonds[k]=1;apart(k);const t=fresh(S,'parted',W.PARTED,a,b);tell('parted',a,b,t);note('parted',a,b,t);return}
  if(age>=(A.r<6&&B.r<6?2:A.sp===b||S.sweet[k]?14:9)){delete R0[k];const t=A.r<6&&B.r<6?fresh(S,'mendkids',W.MENDKIDS,a,b):fresh(S,'mend',W.MEND,a,b);tell('mend',a,b,t);note('mend',a,b,t);return}}
 if(Object.keys(R0).length>=3||L.rnd(S)>.3)return;let best=null;
 for(const k in seen){if(R0[k])continue;const{a,b}=seen[k],A=S.people[a],B=S.people[b];if(told.has(a)||told.has(b)||A.r<2||B.r<2)continue;let t=L.tie(S,a,b);if(A.r<6&&B.r<6)t=t==='kin'&&A.s===B.s&&!(A.ma===b||A.pa===b||B.ma===a||B.pa===a)?'kids':t==='friend'||t==='best'?'kids':'';else if(t==='kin'&&!(A.ma===b||A.pa===b||B.ma===a||B.pa===a))t='';else if((A.r<6)!==(B.r<6)&&t!=='kin')t='';const w=ROWKIND[t];if(!w)continue;const v=w*L.rnd(S);if(!best||v>best[0])best=[v,a,b,t==='best'?'friend':t]}
 if(!best)return;const[,a,b,kind]=best,[x,y]=kind==='kin'&&S.people[b].r>S.people[a].r?[b,a]:L.rnd(S)<.5?[a,b]:[b,a];R0[key(a,b)]={n:2+(L.rnd(S)*2|0),h:S.played};const t=fresh(S,'row-'+kind,W.ROW[kind],x,y);tell('row',x,y,t);note('row',x,y,t)}
/* villages begun before there were homes: couples who are already married get one */
L.settle=S=>{S.stats={met:0,wishes:0,cleared:0,wed:0,born:0,...S.stats};for(const i of S.deck){const p=S.people[i];if(i!=null&&p.sp!=null&&!p.home&&!S.people[p.sp].gone)L.moveIn(S,p.i,p.sp)}};
/* one line of village gossip, about the latest goings-on */
L.gossip=S=>{for(let j=S.log.length-1;j>=Math.max(0,S.log.length-24);j--){const q=S.log[j],G=W.GOSSIP[q.k];if(!G||q.b==null)continue;const A=S.people[q.a],B=S.people[q.b];if(!A||!B||A.gone||B.gone)continue;if(q.k==='row'&&!L.cross(S,q.a,q.b))continue;if(q.k==='sweet'&&!S.sweet[key(q.a,q.b)])continue;if(q.k==='wed'&&(A.sp!==q.b||!A.home))continue;return L.fill(S,G[(S.played+j)%G.length],q.a,q.b).replace(/\{h\}/g,A.home||'')}return''};
L.children=(S,i)=>Object.values(S.people).filter(p=>p.ma===i||p.pa===i);L.friends=(S,i)=>Object.entries(S.bonds).filter(([k,n])=>n>=L.FRIEND&&k.split('-').map(Number).includes(i)).map(([k,n])=>({i:k.split('-').map(Number).find(q=>q!==i),n})).filter(q=>S.people[i].sp!==q.i).sort((a,b)=>b.n-a.n);
if(N)module.exports=L;root.Life=L})(typeof window!=='undefined'?window:globalThis);
