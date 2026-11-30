const ORIGIN='https://naoya-lab.github.io';const headers={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json','Cache-Control':'no-store'};const res=(v,status=200)=>new Response(JSON.stringify(v),{status,headers});const mills=[[0,1,2],[3,4,5],[6,7,8],[9,10,11],[12,13,14],[15,16,17],[18,19,20],[21,22,23],[0,9,21],[3,10,18],[6,11,15],[1,4,7],[16,19,22],[8,12,17],[5,13,20],[2,14,23]],me=mills.flatMap(([a,b,c])=>[[a,b],[b,c]]);const be=[];for(let i=0;i<25;i++)for(let j=i+1;j<25;j++){const x=Math.abs(i%5-j%5),y=Math.abs((i/5|0)-(j/5|0));if(x+y===1||x===1&&y===1&&(i%5+(i/5|0))%2===0)be.push([i,j])}
function cubePattern(level){
 const n=level==='hard'?9:level==='easy'?4:6,rnd=m=>Math.floor(Math.random()*m),pick=a=>a[rnd(a.length)];
 const range=(a,b)=>a+rnd(b-a+1);
 if(level==='easy'){const h=Array.from({length:n*n},()=>rnd(5));h[n*n/2]=Math.max(1,h[n*n/2]);return {n,h}}
 // Independently vary terrace widths, elevations, symmetry and rectangular subtractions.
 function cuts(){const k=range(2,Math.min(n,5)),c=[];while(c.length<k-1){let x=range(1,n-1);if(!c.includes(x))c.push(x)}return c.sort((a,b)=>a-b)}
 const group=(i,c)=>c.filter(t=>i>=t).length;
 function profile(c){let a=Array.from({length:c.length+1},()=>range(0,Math.max(1,Math.floor(n/2))));if(rnd(2))a.sort((x,y)=>x-y);if(rnd(2))a.reverse();return a}
 for(let attempt=0;attempt<80;attempt++){
 const cx=cuts(),cz=cuts(),ax=profile(cx),az=profile(cz),type=rnd(12),base=range(0,2),rot=rnd(4),flip=rnd(2),sym=rnd(4);
 const x0=range(0,n-2),x1=range(x0+1,n-1),z0=range(0,n-2),z1=range(z0+1,n-1),lift=range(1,Math.ceil(n/3));
 const centerX=range(1,n-2),centerZ=range(1,n-2),period=range(2,4),scale=range(1,2);
 const h=[];
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){
 let a=flip?n-1-x:x,b=z;for(let r=0;r<rot;r++)[a,b]=[n-1-b,a];
 if(sym===1||sym===3)a=Math.min(a,n-1-a);
 if(sym===2||sym===3)b=Math.min(b,n-1-b);
 const u=group(a,cx),v=group(b,cz),X=ax[u],Z=az[v],inside=a>=x0&&a<=x1&&b>=z0&&b<=z1;
 let k;
 switch(type){
 case 0:k=base+X+Z;break;
 case 1:k=base+Math.max(X,Z)+Number(inside)*lift;break;
 case 2:k=base+Math.min(X+1,Z+1)*scale;break;
 case 3:k=base+X+Z-(inside?lift:0);break;
 case 4:k=base+X+((u+v)%2)*lift;break;
 case 5:k=base+Math.max(0,n-1-Math.abs(a-centerX)-Math.abs(b-centerZ))/scale;k=Math.floor(k);break;
 case 6:k=base+Math.min(a,b,n-1-a,n-1-b)*scale+(inside?lift:0);break;
 case 7:k=base+X+(v%2?Z:0)+(inside?lift:0);break;
 case 8:k=base+((a+b)%period===0?lift:0)+Math.min(X,Z);break;
 case 9:k=inside?0:base+Math.max(X,Z)+1;break;
 case 10:k=base+Math.abs(X-Z)+((u+v)%2)*lift;break;
 default:k=base+Math.min(n,Math.floor((Math.abs(a-centerX)+Math.abs(b-centerZ))/scale))+Number(inside)*lift;
 }
 h.push(Math.max(0,Math.min(n,k)));
 }
 const sum=h.reduce((a,b)=>a+b,0),levels=new Set(h);
 // Avoid nearly flat or overly dense structures; every column is solid from the ground.
 if(sum<n*n||sum>n*n*n*.78||levels.size<3||h.filter(v=>v>0).length<n*n*.45)continue;
 // Require a connected footprint, so the puzzle is a single structure.
 const first=h.findIndex(v=>v>0),seen=new Set([first]),q=[first];
 for(let j=0;j<q.length;j++){const i=q[j];for(const k of [i%n?i-1:-1,i%n<n-1?i+1:-1,i>=n?i-n:-1,i<n*(n-1)?i+n:-1])if(k>=0&&h[k]>0&&!seen.has(k)){seen.add(k);q.push(k)}}
 if(seen.size!==h.filter(v=>v>0).length)continue;
 return {n,h};
 }
 return {n,h:Array.from({length:n*n},(_,i)=>1+Math.floor(i%n/2)+Math.floor(Math.floor(i/n)/3))};
}
function init(g){if(g==='cube')return{pattern:null,startAt:0,done:false,winner:null,answers:[null,null],level:'normal'};if(g==='wall'){const b=Array(49).fill(0);for(const i of [0,6,16,32])b[i]=1;for(const i of [42,48,18,30])b[i]=2;return{b,turn:1,done:false,winner:null,walls:[],score:[0,0,0],owner:Array(49).fill(0),last:-1}}const b=Array(g==='gom'?81:g==='m'?24:25).fill(0);if(g==='b')for(const i of [0,4,20,24])b[i]=2;return{b,turn:1,left:[0,g==='m'?9:20,g==='m'?9:0],capture:false,done:false,winner:null,quiet:0,taken:0,last:-1}}
const count=(s,p)=>s.b.filter(v=>v===p).length, mill=(s,i,p)=>mills.some(m=>m.includes(i)&&m.every(j=>s.b[j]===p)),adj=(g,i,j)=>(g==='m'?me:be).some(([a,b])=>a===i&&b===j||a===j&&b===i);
function caps(s){const a=s.b.flatMap((v,i)=>v===3-s.turn?[i]:[]),o=a.filter(i=>!mill(s,i,3-s.turn));return o.length?o:a}
function moves(g,s,p){const b=s.b;if(g==='m'&&s.left[p]>0||g==='b'&&p===1&&s.left[1]>0)return b.flatMap((v,i)=>v?[]:[[-1,i]]);let a=[];for(let i=0;i<b.length;i++)if(b[i]===p)for(let j=0;j<b.length;j++)if(!b[j]){if(adj(g,i,j)||g==='m'&&count(s,p)===3)a.push([i,j]);else if(g==='b'&&p===2){let x=(i%5+j%5)/2,y=((i/5|0)+(j/5|0))/2,k=y*5+x;if(Number.isInteger(x)&&Number.isInteger(y)&&b[k]===1&&adj(g,i,k)&&adj(g,k,j))a.push([i,j,k])}}return a}
function finish(s,w){s.done=true;s.winner=w}
function next(g,s){s.capture=false;s.turn=3-s.turn;if(g==='b'&&s.taken>=5)return finish(s,2);if(g==='m'&&s.left[1]+s.left[2]===0&&count(s,s.turn)<3||!moves(g,s,s.turn).length)return finish(s,3-s.turn);if(s.quiet>=100)finish(s,0)}
function wkey(i,j){return Math.min(i,j)*49+Math.max(i,j)}
function wn(i){return [i%7>0?i-1:-1,i%7<6?i+1:-1,i>=7?i-7:-1,i<42?i+7:-1].filter(j=>j>=0)}
function wd(s,i){const a=new Set([i]);let q=[i];for(let k=0;k<2;k++){const next=[];for(const x of q)for(const j of wn(x))if(!s.walls.includes(wkey(x,j))&&(!s.b[j]||j===i)&&!a.has(j)){a.add(j);next.push(j)}q=next}return [...a].filter(j=>wn(j).some(k=>!s.walls.includes(wkey(j,k))))}
function wscore(s){let seen=new Set(),score=[0,0,0],mixed=false,owner=Array(49).fill(0);for(let i=0;i<49;i++){if(seen.has(i))continue;let q=[i],p=new Set();seen.add(i);for(let k=0;k<q.length;k++){let x=q[k];if(s.b[x])p.add(s.b[x]);for(let j of wn(x))if(!seen.has(j)&&!s.walls.includes(wkey(x,j))){seen.add(j);q.push(j)}}if(p.size>1)mixed=true;else if(p.size===1){let t=[...p][0];score[t]+=q.length;for(let j of q)owner[j]=t}}return{score,mixed,owner}}
function wmove(s,a){if(a.length!==3)throw Error('駒・移動先・壁を選択');const [i,j,k]=a;if(s.b[i]!==s.turn||!wd(s,i).includes(j)||!wn(j).includes(k)||s.walls.includes(wkey(j,k)))throw Error('不正な手');s.b[i]=0;s.b[j]=s.turn;s.walls.push(wkey(j,k));s.last=j;const r=wscore(s);s.score=r.score;s.owner=r.owner;if(!r.mixed){finish(s,r.score[1]===r.score[2]?0:r.score[1]>r.score[2]?1:2);return}s.turn=3-s.turn;if(!s.b.some((v,i)=>v===s.turn&&wd(s,i).length)){s.turn=3-s.turn;if(!s.b.some((v,i)=>v===s.turn&&wd(s,i).length))finish(s,r.score[1]===r.score[2]?0:r.score[1]>r.score[2]?1:2)}}
function move(g,s,a){if(!Array.isArray(a)||a.length>3||!a.every(Number.isInteger))throw Error('不正な操作');if(g==='wall')return wmove(s,a);if(g==='gom'){const i=a[0];if(a.length!==1||i<0||i>=81||s.b[i])throw Error('空きマスを選んでください');const p=s.turn;s.b[i]=p;s.last=i;for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){let c=1;for(const d of [-1,1]){let x=i%9+d*dx,y=(i/9|0)+d*dy;while(x>=0&&x<9&&y>=0&&y<9&&s.b[y*9+x]===p){c++;x+=d*dx;y+=d*dy}}if(c>=5)return finish(s,p)}if(s.b.every(Boolean))return finish(s,0);s.turn=3-p;return}
if(s.capture){if(a.length!==1||!caps(s).includes(a[0]))throw Error('捕獲できません');s.b[a[0]]=0;s.quiet=0;return next(g,s)}const m=moves(g,s,s.turn).find(v=>v.length===a.length&&v.every((x,i)=>x===a[i]));if(!m)throw Error('移動できません');const [i,j,k]=m;if(i<0)s.left[s.turn]--;else s.b[i]=0;s.b[j]=s.turn;s.quiet++;if(g==='m'&&mill(s,j,s.turn)&&caps(s).length){s.capture=true;return}if(g==='b'&&k!==undefined){s.b[k]=0;s.taken++;s.quiet=0}next(g,s)}
export class GameRoom{constructor(ctx){this.ctx=ctx}async fetch(req){let q;try{q=await req.json()}catch{return res({error:'不正な要求'},400)}const {op,game,token,rev,a,level,side}=q;if(!['gom','m','b','wall','cube'].includes(game)||typeof token!=='string'||!/^[a-f0-9-]{36}$/.test(token))return res({error:'不正な要求'},400);try{return await this.ctx.storage.transaction(async t=>{let r=await t.get('room');if(r&&Date.now()-r.updated>86400000)r=null;if(op==='create'){if(r)throw Error('この合言葉は使用中です');r={game,players:[token],hostSide:game==='cube'?1:side==='2'?2:side==='random'?(crypto.getRandomValues(new Uint32Array(1))[0]%2+1):1,state:init(game),rev:0,ready:[],updated:Date.now()};if(game==='cube')r.state.level=['easy','normal','hard'].includes(level)?level:'normal'}else{if(!r||r.game!==game)throw Error('ルームがありません');if(op==='join'&&!r.players.includes(token)){if(r.players.length===2)throw Error('満員です');r.players.push(token);if(r.hostSide===2)r.players.reverse();r.rev++;if(game==='cube'){r.state.pattern=cubePattern(r.state.level);r.state.startAt=Date.now()+3500}}if(!r.players.includes(token))throw Error('参加情報がありません');const p=r.players.indexOf(token)+1;if(op==='answer'&&game==='cube'){const s=r.state;if(r.players.length!==2||s.done||!s.startAt||Date.now()<s.startAt||!Number.isInteger(a)||a<1||a>729)throw Error('現在は回答できません');if(s.answers[p-1])throw Error('回答済みです');const correct=a===s.pattern.h.reduce((x,y)=>x+y,0);if(!correct){s.answers[p-1]={correct:false,time:Date.now()-s.startAt};if(s.answers.every(Boolean)){s.done=true;s.winner=0}}else{s.answers[p-1]={correct:true,time:Date.now()-s.startAt};s.done=true;s.winner=p}r.rev++}else if(op==='move'){if(game==='cube'||r.players.length!==2||r.state.done||r.state.turn!==p||r.rev!==rev)throw Error('現在は操作できません');move(game,r.state,a);r.rev++}else if(op==='rematch'){if(!r.state.done)throw Error('対戦中です');if(!r.ready.includes(token))r.ready.push(token);if(r.ready.length===2){r.players.reverse();const oldLevel=r.state.level;r.state=init(game);if(game==='cube'){r.state.level=oldLevel;r.state.pattern=cubePattern(oldLevel);r.state.startAt=Date.now()+3500}r.ready=[];r.rev++}}else if(op==='leave'){await t.delete('room');return res({ended:true})}else if(!['join','state'].includes(op))throw Error('不明な操作')}r.updated=Date.now();if(op!=='state')await t.put('room',r);const s=structuredClone(r.state);if(game==='gom'&&!s.done)s.b=s.b.map(v=>v?1:0);return res({state:s,me:r.players.length===1?(r.hostSide||1):r.players.indexOf(token)+1,players:r.players.length,rev:r.rev,ready:r.ready.includes(token)})})}catch(e){return res({error:e.message},409)}}}
export default{async fetch(req,env){if(req.method==='OPTIONS')return new Response(null,{headers});const u=new URL(req.url),m=u.pathname.match(/^\/room\/(gom|m|b|wall|cube)\/(\d{6})$/);if(req.method!=='POST'||!m)return res({error:'Not found'},404);if(req.headers.get('Origin')&&req.headers.get('Origin')!==ORIGIN)return res({error:'Forbidden'},403);if(Number(req.headers.get('Content-Length'))>4096)return res({error:'Too large'},413);const q=await req.text();if(q.length>4096)return res({error:'Too large'},413);let v;try{v=JSON.parse(q)}catch{return res({error:'Invalid JSON'},400)}if(v.game!==m[1])return res({error:'Invalid game'},400);return env.ROOM.get(env.ROOM.idFromName(m[1]+':'+m[2])).fetch(new Request(req.url,{method:'POST',body:q}))}}