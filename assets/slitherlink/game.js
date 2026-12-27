
'use strict';
const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg', KEY='susiki-loop-v1';
let p,mode=1,history=[];
const edge=(r,c,d)=>d===0?'h:'+r+':'+c:d===1?'v:'+r+':'+(c+1):d===2?'h:'+(r+1)+':'+c:'v:'+r+':'+c;
function ends(k){let [t,r,c]=k.split(':');r=+r;c=+c;return [r+':'+c,(r+(t==='v'?1:0))+':'+(c+(t==='h'?1:0))]}
function single(keys){if(!keys.length)return false;let a=new Map();for(const k of keys){let [u,v]=ends(k);if(!a.has(u))a.set(u,[]);if(!a.has(v))a.set(v,[]);a.get(u).push(v);a.get(v).push(u)}if([...a.values()].some(v=>v.length!==2))return false;let seen=new Set(),todo=[a.keys().next().value];while(todo.length){let x=todo.pop();if(seen.has(x))continue;seen.add(x);todo.push(...a.get(x))}return seen.size===a.size}
function boundary(cells,n){let s=new Set();for(let i of cells){let r=Math.floor(i/n),c=i%n;for(let d=0;d<4;d++){let k=edge(r,c,d);if(s.has(k))s.delete(k);else s.add(k)}}return s}
function makeCandidate(n){let cells=new Set([Math.floor(Math.random()*n*n)]),goal=Math.floor(n*n*(.35+Math.random()*.25));for(let t=0;t<n*n*12&&cells.size<goal;t++){let a=[...cells],i=a[Math.floor(Math.random()*a.length)],r=Math.floor(i/n),c=i%n,d=Math.floor(Math.random()*4),rr=r+[-1,0,1,0][d],cc=c+[0,1,0,-1][d];if(rr<0||cc<0||rr>=n||cc>=n||cells.has(rr*n+cc))continue;let j=rr*n+cc;let adjacent=0;for(let k=0;k<4;k++){let y=rr+[-1,0,1,0][k],x=cc+[0,1,0,-1][k];if(y>=0&&x>=0&&y<n&&x<n&&cells.has(y*n+x))adjacent++}if(adjacent>1&&Math.random()<.8)continue;cells.add(j);if(!single([...boundary(cells,n)]))cells.delete(j)}let b=boundary(cells,n),clues=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++){let count=[0,1,2,3].filter(d=>b.has(edge(r,c,d))).length;clues.push(count)}return {n,clues,marks:{},won:false}}

function unique(n,clues,limit=18000,metrics=null){
 const keys=[],idx=new Map(),verts=Array.from({length:(n+1)**2},()=>[]),pairs=[];
 function add(k){const i=keys.length;keys.push(k);idx.set(k,i);const v=ends(k).map(x=>{const [r,c]=x.split(':').map(Number);return r*(n+1)+c});pairs.push(v);for(const x of v)verts[x].push(i)}
 for(let r=0;r<=n;r++)for(let c=0;c<n;c++)add('h:'+r+':'+c);
 for(let r=0;r<n;r++)for(let c=0;c<=n;c++)add('v:'+r+':'+c);
 const cs=clues.flatMap((v,i)=>v===null?[]:[{ids:[0,1,2,3].map(d=>idx.get(edge(Math.floor(i/n),i%n,d))),v}]);
 let nodes=0,solutions=0,timeout=false;const deadline=Date.now()+(n===15?240:100);
 function search(a){
  if(solutions>1||timeout)return;
  if(++nodes>limit||Date.now()>deadline){timeout=true;return}
  let changed=true;function set(i,v){if(a[i]<0){a[i]=v;changed=true;return true}return a[i]===v}
  while(changed){changed=false;
   for(const {ids,v} of cs){let on=0,u=[];for(const i of ids){if(a[i]===1)on++;else if(a[i]<0)u.push(i)}if(on>v||on+u.length<v)return;if(on===v||on+u.length===v)for(const i of u)if(!set(i,on===v?0:1))return}
   for(const ids of verts){let on=0,u=[];for(const i of ids){if(a[i]===1)on++;else if(a[i]<0)u.push(i)}if(on>2||(on===1&&!u.length))return;if(on===2||(!on&&u.length===1)||(on===1&&u.length===1))for(const i of u)if(!set(i,on===1?1:0))return}
   const seen=new Set();let closed=0,total=0;
   for(let v=0;v<verts.length;v++){if(seen.has(v)||!verts[v].some(i=>a[i]===1))continue;total++;let stack=[v],cycle=true;while(stack.length){const w=stack.pop();if(seen.has(w))continue;seen.add(w);const es=verts[w].filter(i=>a[i]===1);if(es.length!==2)cycle=false;for(const i of es)stack.push(pairs[i][0]===w?pairs[i][1]:pairs[i][0])}if(cycle)closed++}
   if(closed){if(total!==1)return;for(let i=0;i<a.length;i++)if(a[i]<0)set(i,0)}
  }
  if(nodes===1&&metrics)metrics.basic=a.filter(v=>v>=0).length/a.length;
  let best=-1,score=-1;const weights=new Int16Array(a.length);
  for(const {ids} of cs){const u=ids.filter(i=>a[i]<0);for(const i of u)weights[i]+=5-u.length}
  for(let i=0;i<a.length;i++)if(a[i]<0){const w=weights[i]*3+pairs[i].reduce((x,v)=>x+verts[v].filter(j=>a[j]===1).length*5,0);if(w>score){score=w;best=i}}
  if(best<0){if(single(keys.filter((k,i)=>a[i]===1)))solutions++;return}
  for(const value of [1,0]){const b=a.slice();b[best]=value;search(b);if(timeout||solutions>1)return}
 }
 search(new Int8Array(keys.length).fill(-1));return !timeout&&solutions===1;
}
function neighbors(n,i){const r=Math.floor(i/n),c=i%n,a=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;if(rr>=0&&rr<n&&cc>=0&&cc<n)a.push([rr*n+cc,Math.abs(dr)+Math.abs(dc)===1])}return a}
function pairWeight(a,b,side){if(a===null||b===null)return 0;if(side){if(a===0&&b===3||a===3&&b===0)return 12;if(a===3&&b===3)return 10;if(a===0||b===0)return 7;if(a===1&&b===2||a===2&&b===1)return 6;return 2}return a===3&&b===3?7:0}
function clueWeight(n,c,i){if(c[i]===null)return 0;const r=Math.floor(i/n),col=i%n,corner=(r===0||r===n-1)&&(col===0||col===n-1);return (c[i]===0?9:c[i]===3?3:0)+(corner?5:0)+neighbors(n,i).reduce((sum,[j,side])=>sum+pairWeight(c[i],c[j],side),0)}
function evaluateBoard(n,c,basic){let count=0,patterns=0;for(let i=0;i<c.length;i++)if(c[i]!==null){count++;patterns+=clueWeight(n,c,i)}return {count,patterns,basic}}
function generate(n,level=String(n)){
 const config={'5':[.60,1,2],'7':[.48,.85,3],'10':[.40,.65,4],expert:[.34,.40,6],'15':[.35,.35,4]}[level]||[.40,.65,4];
 const [ratio,goal,attempts]=config,target=Math.ceil(n*n*ratio),hard=level==='expert'||level==='15';
 let best=null;const deadline=Date.now()+(n===15?8500:4500);
 for(let attempt=0;attempt<attempts&&Date.now()<deadline;attempt++){
  const q=makeCandidate(n);if(!unique(n,q.clues))continue;
  let order=Array.from({length:n*n},(_,i)=>i),count=n*n;
  const tie=order.map(()=>Math.random());
  while(order.length&&Date.now()<deadline){
   order.sort((a,b)=>clueWeight(n,q.clues,b)-clueWeight(n,q.clues,a)||tie[a]-tie[b]);
   const i=order.shift(),old=q.clues[i];q.clues[i]=null;
   if(unique(n,q.clues))count--;else q.clues[i]=old;
   if(count<=target)break;
  }
  const metrics={};if(!unique(n,q.clues,18000,metrics))continue;
  const stats=evaluateBoard(n,q.clues,metrics.basic??1);
  if(hard&&(stats.count>Math.ceil(n*n*.65)||stats.basic>0.80))continue;
  const score=stats.basic*(hard?120:45)+stats.patterns/(n*n)*12+stats.count/(n*n)*30;
  q.level=level;q.metrics=stats;
  if(!best||score<best.score)best={q,score};
  if(count<=target&&stats.basic<=goal&&attempt>=1)break;
 }
 return best?.q||null;
}

function save(){try{localStorage.setItem(KEY,JSON.stringify(p))}catch{}}
function svg(tag,attrs,parent){let el=document.createElementNS(NS,tag);for(let k in attrs)el.setAttribute(k,attrs[k]);parent.append(el);return el}
function counts(r,c){return [0,1,2,3].filter(d=>p.marks[edge(r,c,d)]===1).length}
function solved(){return p.clues.every((v,i)=>v===null||v===counts(Math.floor(i/p.n),i%p.n))&&single(Object.keys(p.marks).filter(k=>p.marks[k]===1))}
function render(){$('difficultyInfo').textContent=p.metrics?'基本推理で確定する辺：'+Math.round(p.metrics.basic*100)+'% ｜ 数字：'+p.metrics.count+'個':'';let n=p.n,s=40,margin=16,b=$('board');b.replaceChildren();b.setAttribute('viewBox','0 0 '+(n*s+2*margin)+' '+(n*s+2*margin));let pos=x=>margin+x*s;
for(let r=0;r<n;r++)for(let c=0;c<n;c++){let v=p.clues[r*n+c];if(v===null)continue;let count=counts(r,c);let el=svg('text',{x:pos(c+.5),y:pos(r+.5),fill:count>v?'#b42318':count===v?'#176b51':'#17212d','text-anchor':'middle','dominant-baseline':'central','font-size':22,'font-weight':650,'pointer-events':'none'},b);el.textContent=v}
function draw(t,r,c){let k=t+':'+r+':'+c,x=pos(c),y=pos(r),x2=x+(t==='h'?s:0),y2=y+(t==='v'?s:0),v=p.marks[k]||0;svg('line',{x1:x,y1:y,x2,y2,stroke:v===1?'#176b51':'#d6dce2','stroke-width':v===1?4:1.3,'stroke-linecap':'round'},b);if(v===2){let mx=(x+x2)/2,my=(y+y2)/2;for(let d of [-1,1])svg('line',{x1:mx-5,y1:my-5*d,x2:mx+5,y2:my+5*d,stroke:'#b42318','stroke-width':2},b)}let hit=svg('line',{x1:x+(t==='h'?5:0),y1:y+(t==='v'?5:0),x2:x2-(t==='h'?5:0),y2:y2-(t==='v'?5:0),stroke:'transparent','stroke-width':22,role:'button',tabindex:0,'aria-label':(r+1)+'行 '+(c+1)+'列 '+(t==='h'?'横':'縦')+'の辺 '+(v===1?'線あり':v===2?'×あり':'空白')},b);let act=()=>{if(p.won)return;history.push([k,v]);if(v===mode)delete p.marks[k];else p.marks[k]=mode;update()};hit.addEventListener('click',act);hit.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act()}})}
for(let r=0;r<=n;r++)for(let c=0;c<n;c++)draw('h',r,c);for(let r=0;r<n;r++)for(let c=0;c<=n;c++)draw('v',r,c);for(let r=0;r<=n;r++)for(let c=0;c<=n;c++)svg('circle',{cx:pos(c),cy:pos(r),r:2.7,fill:'#344054','pointer-events':'none'},b);
$('undo').disabled=!history.length||p.won;$('status').textContent=p.won?'クリア！ すべての線が一つの輪になりました。':'数字の条件を満たしたマス：'+p.clues.filter((v,i)=>v!==null&&v===counts(Math.floor(i/n),i%n)).length+' / '+p.clues.filter(v=>v!==null).length}
function update(){p.won=solved();save();render()}
let generating=false;
function fresh(){if(generating)return;generating=true;$('new').disabled=true;$('status').textContent='問題を生成中…';const level=$('size').value;setTimeout(()=>{try{const next=generate(level==='expert'?10:+level,level);if(!next){$('status').textContent='一意解の問題を生成できませんでした。「新しい問題」をもう一度押してください。';return}p=next;history=[];update()}finally{generating=false;$('new').disabled=false}},30)}
$('new').onclick=()=>{if(!p||p.won||!Object.keys(p.marks).length||confirm('新しい問題に切り替えますか？'))fresh()};
$('reset').onclick=()=>{if(p&&confirm('この問題を最初からやり直しますか？')){p.marks={};history=[];update()}};
$('undo').onclick=()=>{let h=history.pop();if(!h)return;if(h[1])p.marks[h[0]]=h[1];else delete p.marks[h[0]];update()};
$('check').onclick=()=>{if(!p)return;update();if(!p.won)$('status').textContent=p.clues.some((v,i)=>v!==null&&counts(Math.floor(i/p.n),i%p.n)!==v)?'まだ数字と線の本数が一致していないマスがあります。':'数字は一致しています。線が分岐せず一つの輪になるようにしてください。'};
for(let [id,m] of [['line',1],['cross',2]])$(id).onclick=()=>{mode=m;$('line').setAttribute('aria-pressed',String(m===1));$('cross').setAttribute('aria-pressed',String(m===2))};
try{p=JSON.parse(localStorage.getItem(KEY));if(!p||![5,7,10,15].includes(p.n)||!Array.isArray(p.clues)||p.clues.length!==p.n*p.n||!p.marks)throw Error();$('size').value=p.level||String(p.n);update()}catch{fresh()}
