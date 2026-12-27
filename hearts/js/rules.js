/* Hearts of the Fifty-Two: the cards. Nothing here knows about faces or screens, so it can be tested on its own.
   A card is 0 to 51: family (hearts, diamonds, clubs, spades) times 13, plus age from Ace (0) to King (12).
   You may play a card that's one older or one younger than the top of either pile. A King and an Ace go together too. */
(function(root){'use strict';
const R={};R.rank=c=>c%13;R.suit=c=>c/13|0;R.label=r=>['A','2','3','4','5','6','7','8','9','10','J','Q','K'][r];R.SUITS=['hearts','diamonds','clubs','spades'];
R.near=(a,b)=>{const d=(a%13-b%13+13)%13;return d===1||d===12};
R.random=seed=>{let s=seed>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
R.shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* Each way of laying out the cards is a picture. Rows go from back to front; the numbers are half-cards from the left (0 to 8). */
const L=[['The Green',[1,3,5,7],[0,2,4,6,8],[1,3,5,7],[0,2,4,6,8]],['Two Hills',[1,7],[0,2,6,8],[1,3,5,7],[0,2,4,6,8],[1,3,5,7]],['The Heart',[2,6],[1,3,5,7],[0,2,4,6,8],[1,3,5,7],[2,4,6],[4]],['The Cottage',[4],[3,5],[2,4,6],[1,3,5,7],[1,3,5,7],[1,7]],
 ['The Kite',[4],[3,5],[2,4,6],[1,3,5,7],[2,4,6],[3,5],[4]],['The Bridge',[1,3,5,7],[0,2,4,6,8],[0,2,6,8],[0,8],[1,7]],['The Boat',[4],[3,5],[4],[0,2,4,6,8],[1,3,5,7],[2,4,6]],['The Bell',[4],[3,5],[2,4,6],[2,4,6],[1,3,5,7],[0,2,4,6,8]],['The Fan',[0,2,4,6,8],[1,3,5,7],[2,4,6],[3,5],[4],[0,8]],['The Gate',[0,2,4,6,8],[1,3,5,7],[0,2,6,8],[1,7],[0,2,6,8]]];
R.STEP=.34; // how far down each row sits, in card heights
R.LAYOUTS=L.map(([name,...rows])=>{const c=[];rows.forEach((r,y)=>r.forEach(x=>c.push({x,y})));const on=c.map((a,i)=>{let m=0;c.forEach((b,j)=>{if(b.y>a.y&&Math.abs(b.x-a.x)<2&&(b.y-a.y)*R.STEP<.9)m|=1<<j});return m});return{name,cards:c,on,rows:rows.length,full:(1<<c.length)-1}});
R.open=(lay,m)=>{const o=[];for(let i=0;i<lay.cards.length;i++)if(m>>i&1&&!(lay.on[i]&m))o.push(i);return o};
/* Looks for a way to clear the table from here. Gives the steps, [card place, pile] or [-1, pile] for a new card, or null. */
R.solve=(g,limit=30000,rnd=null)=>{const lay=R.LAYOUTS[g.lay],seen=new Set;let n=0;
 const go=(m,k,a,b,path)=>{if(!m)return path;const ra=a%13,rb=b%13,key=m*40+k+','+(ra<rb?ra*13+rb:rb*13+ra);if(seen.has(key))return null;seen.add(key);if(++n>limit)return null;
  const o=R.open(lay,m),mv=[];for(const i of o){if(R.near(g.table[i],a))mv.push([i,0]);if(R.near(g.table[i],b))mv.push([i,1])}if(rnd)R.shuffle(mv,rnd);
  for(const[i,p]of mv){const c=g.table[i],q=go(m&~(1<<i),k,p?a:c,p?c:b,path.concat([[i,p]]));if(q)return q;if(n>limit)return null}
  if(k<g.stock.length)for(const p of rnd&&rnd()<.5?[1,0]:[0,1]){const c=g.stock[k],q=go(m,k+1,p?a:c,p?c:b,path.concat([[-1,p]]));if(q)return q;if(n>limit)return null}
  return null};
 return go(g.left,g.used,g.piles[0].at(-1),g.piles[1].at(-1),[])};
/* A new hand that can certainly be won. ease 0 to 1: how many spare cards there are. Also gives one winning way. */
R.deal=(seed,ease=.6,lay=null)=>{const r=R.random(seed),q=lay??(r()*R.LAYOUTS.length|0);for(let t=0;;t++){const d=R.shuffle([...Array(52).keys()],r),n=R.LAYOUTS[q].cards.length,stock=Math.min(52-n-2,Math.round(13+ease*17)+(t>40?4:0)),g={lay:q,table:d.slice(0,n),stock:d.slice(n+2,n+2+stock),used:0,left:R.LAYOUTS[q].full,piles:[[d[n]],[d[n+1]]],steps:[]};const way=R.solve(g,9000,r);if(way)return{g,way}}};
R.moves=g=>{const o=[];for(const i of R.open(R.LAYOUTS[g.lay],g.left))for(const p of[0,1])if(R.near(g.table[i],g.piles[p].at(-1)))o.push([i,p]);return o};
/* Plays one step and says who met whom */
R.play=(g,i,p)=>{const top=g.piles[p].at(-1);if(i<0){if(g.used>=g.stock.length)return null;g.piles[p].push(g.stock[g.used++]);g.steps.push([-1,p]);return{card:g.piles[p].at(-1),met:null}}
 if(!(g.left>>i&1)||R.LAYOUTS[g.lay].on[i]&g.left||!R.near(g.table[i],top))return null;g.left&=~(1<<i);g.piles[p].push(g.table[i]);g.steps.push([i,p]);return{card:g.table[i],met:[g.table[i],top]}};
R.undo=g=>{const s=g.steps.pop();if(!s)return null;g.piles[s[1]].pop();if(s[0]<0)g.used--;else g.left|=1<<s[0];return s};
/* Where a new card should go when the player leaves it to us: never onto a pile that could still be played on, if the other can't */
R.spare=g=>{const m=R.moves(g),a=m.some(x=>x[1]===0),b=m.some(x=>x[1]===1);if(a!==b)return a?1:0;let last=-1;for(const s of g.steps)if(s[0]<0)last=s[1];return last===0?1:0};
R.meetings=(g,way)=>{const h=JSON.parse(JSON.stringify(g)),o=[];for(const[i,p]of way){const q=R.play(h,i,p);if(q&&q.met)o.push(q.met)}return o};
R.over=g=>!g.left?'clear':!R.moves(g).length&&g.used>=g.stock.length?'stuck':null;
if(typeof module!=='undefined')module.exports=R;root.Rules=R})(typeof window!=='undefined'?window:globalThis);
