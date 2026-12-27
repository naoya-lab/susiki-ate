'use strict';
const R=RemoveOne,$=id=>document.getElementById(id);let s,selection=[],record=null,historyOn=true;const name=id=>id===0?'あなた':'CPU '+id;
function start(){s=R.create();historyOn=$('historyEnabled').checked;selection=[];record=null;draw()}
function button(n,fn,disabled=false,selected=false){const b=document.createElement('button');b.textContent=n;b.disabled=disabled;b.className=selected?'selected':'';b.onclick=fn;return b}
function text(tag,value){const e=document.createElement(tag);e.textContent=value;return e}
function draw(){const p=s.players[0],isActive=p.active;$('round').textContent='ラウンド '+(record?.round??Math.min(s.round,18))+' / 18';$('stage').textContent=record?'ラウンド結果':s.phase==='done'?'ゲーム終了':!isActive?'勝ち抜け済み・観戦':s.phase==='pair'?'候補を2枚選択':'使用する1枚を選択';
RemoveView.scores($('soloScore'),p,record);RemoveView.progress($('soloProgress'),s,0,record);RemoveView.history($('soloHistory'),s.history,historyOn,name,s.phase==='done');$('hand').classList.toggle('choice-cards',s.phase==='choice'&&!record);$('soloPlay').classList.toggle('choice-panel',s.phase==='choice'&&!record);RemoveView.players($('players'),s.players,0,name,s.phase==='choice'?s.pairs:null,record);
$('hand').replaceChildren();$('actions').replaceChildren();$('detail').textContent='';
if(s.phase==='done'&&!record){$('detail').textContent=s.qualified.includes(0)?'あなたは勝ち抜け！':s.final[2]===0?'あなたは最下位':s.final[0]===0?'最終戦1位・ピース獲得！':'最終戦2位・生存！';return}
if(record){$('detail').textContent=RemoveView.reason(record,name);RemoveView.result($('hand'),record,name);$('actions').append(button('次へ',()=>{record=null;draw()}));return}
if(!isActive){$('actions').append(button('次のラウンドを観戦',()=>{const pairs={};for(const q of R.active(s))pairs[q.id]=R.pairLevel(s,q,$('cpuLevel').value);R.reveal(s,pairs);finish(null)}));return}
if(s.phase==='pair'){for(let n=1;n<=8;n++)$('hand').append(RemoveView.card(n,()=>{if(selection.includes(n))selection=selection.filter(v=>v!==n);else if(selection.length<2)selection.push(n);draw()},!p.hand.includes(n)?'used':p.blocked===n?'blocked':'available',selection.includes(n)));$('detail').textContent='使用済みは灰色、一時保管：'+(p.blocked??'なし');$('actions').append(button('2枚を公開',()=>{const pairs={0:selection.slice()};for(const q of R.active(s))if(q.id!==0)pairs[q.id]=R.pairLevel(s,q,$('cpuLevel').value);R.reveal(s,pairs);selection=[];draw()},selection.length!==2))}
else {for(const n of s.pairs[0])$('hand').append(RemoveView.card(n,()=>{selection=[n];draw()},'available',selection.includes(n)));$('actions').append(button('1枚を確定',()=>finish(selection[0]),selection.length!==1))}}
function finish(n){const cards={};for(const p of R.active(s))cards[p.id]=p.id===0?n:R.choiceLevel(s,p,$('cpuLevel').value);record=R.resolve(s,cards);selection=[];draw()}
$('reset').onclick=()=>{if(confirm('新しいゲームを始めますか？'))start()};start();
