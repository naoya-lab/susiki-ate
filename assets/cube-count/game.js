
'use strict';const $=id=>document.getElementById(id);function cubePattern(level){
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

const NET='https://susiki-board-versus.zshijintian.workers.dev';let pattern=null,startAt=0,endAt=0,room=null,net=null,busy=false,poll=null,faces=[],lastAngle=0,clockOffset=0;const online=()=>$('mode').value==='online';const now=()=>Date.now()+clockOffset;const ctx=$('canvas').getContext('2d');const total=()=>pattern?.h.reduce((a,b)=>a+b,0)||0;
function mesh(p){const f=[],n=p.n,h=p.h,at=(x,z)=>x<0||z<0||x>=n||z>=n?0:h[z*n+x];for(let z=0;z<n;z++)for(let x=0;x<n;x++)for(let y=0;y<at(x,z);y++){const a=x-n/2,b=z-n/2,c=y;const v=(dx,dy,dz)=>[a+dx,c+dy,b+dz];if(y===at(x,z)-1)f.push({v:[v(0,1,0),v(1,1,0),v(1,1,1),v(0,1,1)],normal:[0,1,0],color:'#f4d99e'});if(y>=at(x-1,z))f.push({v:[v(0,0,0),v(0,1,0),v(0,1,1),v(0,0,1)],normal:[-1,0,0],color:'#c49b62'});if(y>=at(x+1,z))f.push({v:[v(1,0,0),v(1,1,0),v(1,1,1),v(1,0,1)],normal:[1,0,0],color:'#d3ae76'});if(y>=at(x,z-1))f.push({v:[v(0,0,0),v(1,0,0),v(1,1,0),v(0,1,0)],normal:[0,0,-1],color:'#c49b62'});if(y>=at(x,z+1))f.push({v:[v(0,0,1),v(1,0,1),v(1,1,1),v(0,1,1)],normal:[0,0,1],color:'#d3ae76'})}return f}
function setPattern(p,t){pattern=p;startAt=t;endAt=0;faces=p?mesh(p):[];$('answer').value='';$('result').textContent='';lastAngle=0}
function paint(){requestAnimationFrame(paint);const canvas=$('canvas'),w=Math.min(1000,Math.round(canvas.clientWidth*(devicePixelRatio||1)));if(w<2)return;if(canvas.width!==w||canvas.height!==w){canvas.width=w;canvas.height=w}ctx.clearRect(0,0,w,w);const active=!!pattern&&now()>=startAt;const t=active?Math.max(0,(endAt||now())-startAt):0;$('clock').textContent=(t/1000).toFixed(1)+' 秒';if(!active){ctx.fillStyle='#475569';ctx.font=(w*.065)+'px system-ui';ctx.textAlign='center';ctx.fillText(pattern?'開始まで '+Math.ceil((startAt-now())/1000)+' 秒':'問題待機中',w/2,w/2);return}const angle=t/1000*Math.PI/15;lastAngle=angle;const c=Math.cos(angle),s=Math.sin(angle),e=.66,ce=Math.cos(e),se=Math.sin(e),center=Math.max(...pattern.h)/2,scale=w/(pattern.n*1.9+2);const project=([x,y,z])=>{let X=x*c-z*s,Z=x*s+z*c,Y=y-center;return [w/2+X*scale,w/2-(Y*ce-Z*se)*scale,Y*se+Z*ce]};const items=[];for(const f of faces){const [nx,ny,nz]=f.normal;if(ny*se+(nx*s+nz*c)*ce<=.0001)continue;const p=f.v.map(project);items.push({p,depth:p.reduce((v,q)=>v+q[2],0)/4,color:f.color})}items.sort((a,b)=>a.depth-b.depth);for(const f of items){ctx.beginPath();f.p.forEach((v,i)=>i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]));ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle='#725737';ctx.lineWidth=Math.max(1,w*.0014);ctx.stroke()}if(!endAt&&(!online()||net?.players===2&&!net?.state.answers[net.me-1]))$('submit').disabled=busy;else $('submit').disabled=true}
function solo(){setPattern(cubePattern($('level').value),Date.now());$('status').textContent='数え始めてください';$('submit').disabled=false}
function ui(){$('roomPanel').hidden=!online();$('new').hidden=online();$('level').disabled=!!room;for(const id of ['code','random','create','join'])$(id).disabled=!!room||busy;$('leave').hidden=!room;$('again').hidden=!room||!net?.state.done;$('again').disabled=busy||!!net?.ready;$('submit').disabled=busy||!pattern||!!endAt||now()<startAt||online()&&(!net||net.players!==2||!!net.state.answers[net.me-1]);}
function apply(j){const old=net;net=j;const s=j.state;if(s.pattern&&(!old||old.state.startAt!==s.startAt)){setPattern(s.pattern,s.startAt)}const mine=s.answers[j.me-1],opp=s.answers[2-j.me];$('status').textContent=j.players<2?'相手を待っています':s.done?'対戦終了':mine?'回答済み・相手の回答待ち':opp?'相手は回答済み':'正解までの時間を競います';if(mine&&!endAt)endAt=startAt+mine.time;if(s.done){if(!endAt)endAt=now();$('result').textContent=(s.winner===0?'引き分け':s.winner===j.me?'あなたの勝利！':'相手の勝利')+' 正解 '+total()+'個 ｜ あなた '+(mine?(mine.correct?'正解 ':'不正解 ')+(mine.time/1000).toFixed(2)+'秒':'未回答')+' ｜ 相手 '+(opp?(opp.correct?'正解 ':'不正解 ')+(opp.time/1000).toFixed(2)+'秒':'未回答')}}
function stop(){clearInterval(poll);poll=null;room=null;net=null;busy=false;clockOffset=0;setPattern(null,0);ui()}
async function req(op,a){if(!room||busy)return;const current=room;busy=true;ui();try{const r=await fetch(NET+'/room/cube/'+current.code,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,game:'cube',token:current.token,level:$('level').value,a}),signal:AbortSignal.timeout(10000)});const j=await r.json();if(room!==current)return;if(!r.ok)throw Error(j.error||'通信エラー');if(j.ended){stop();$('status').textContent='ルーム終了';return}apply(j)}catch(e){if(room!==current)return;$('status').textContent=e.message;if(['create','join'].includes(op)||e.message==='ルームがありません')stop()}finally{if(room===current){busy=false;ui()}}}
function enter(op){if(room||busy)return;const code=$('code').value.trim();if(!/^\d{6}$/.test(code)){$('status').textContent='6桁の合言葉を入力';return}room={code,token:crypto.randomUUID()};req(op);poll=setInterval(()=>req('state'),600)}
function submit(){if(!pattern||endAt||now()<startAt||busy)return;const a=Number($('answer').value);if(!Number.isInteger(a)||a<1||a>729){$('result').textContent='整数を入力してください';return}if(online()){req('answer',a);return}endAt=now();const correct=a===total();$('result').textContent=(correct?'正解！':'不正解')+' 正解 '+total()+'個 ｜ '+((endAt-startAt)/1000).toFixed(2)+'秒';$('status').textContent='回答終了';ui()}
$('mode').onchange=()=>{stop();if(!online())solo();else $('status').textContent='ルームを作成または参加';ui()};$('level').onchange=()=>{if(!online())solo()};$('new').onclick=solo;$('random').onclick=()=>{$('code').value=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)};$('create').onclick=()=>enter('create');$('join').onclick=()=>enter('join');$('leave').onclick=()=>req('leave');$('again').onclick=()=>req('rematch');$('submit').onclick=submit;$('answer').onkeydown=e=>{if(e.key==='Enter')submit()};solo();ui();paint();
