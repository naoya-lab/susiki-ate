'use strict';
const R=RemoveOne,$=id=>document.getElementById(id);let s,selection=[],record=null;const name=id=>id===0?'あなた':'CPU '+id;
function start(){s=R.create();selection=[];record=null;draw()}
function button(n,fn,disabled=false,selected=false){const b=document.createElement('button');b.textContent=n;b.disabled=disabled;b.className=selected?'selected':'';b.onclick=fn;return b}
function text(tag,value){const e=document.createElement(tag);e.textContent=value;return e}
function draw(){const p=s.players[0],isActive=p.active;$('round').textContent='ラウンド '+Math.min(s.round,18)+' / 18';$('stage').textContent=s.phase==='done'?'ゲーム終了':record?'ラウンド結果':!isActive?'勝ち抜け済み・観戦':s.phase==='pair'?'候補を2枚選択':'使用する1枚を選択';
$('players').replaceChildren();for(const q of s.players){const row=document.createElement('div');row.className='player';row.append(text('strong',name(q.id)),text('span',q.active?'得点 '+q.points+' ／ 印 '+q.badges:'勝ち抜け '+q.rank+'位'));if(s.phase==='choice'&&q.active)row.append(text('b',s.pairs[q.id].join(' ／ ')));$('players').append(row)}
$('hand').replaceChildren();$('actions').replaceChildren();$('detail').textContent='';
if(s.phase==='done'&&!record){$('detail').textContent=s.qualified.includes(0)?'あなたは勝ち抜け！':s.final[2]===0?'あなたは最下位':s.final[0]===0?'最終戦1位・ピース獲得！':'最終戦2位・生存！';return}
if(record){$('detail').textContent=(record.winner===null?'勝者なし':name(record.winner)+' が '+record.cards[record.winner]+' 点獲得')+(record.qualified!==null?' ／ '+name(record.qualified)+' 勝ち抜け':'');for(const [id,n] of Object.entries(record.cards))$('hand').append(text('div',name(+id)+'：'+n));if(record.settlement)for(const q of record.settlement)$('hand').append(text('div',name(q.id)+' 精算 '+q.total+'点'));$('actions').append(button('次へ',()=>{record=null;draw()}));return}
if(!isActive){$('actions').append(button('次のラウンドを観戦',()=>{const pairs={};for(const q of R.active(s))pairs[q.id]=R.pairLevel(s,q,$('cpuLevel').value);R.reveal(s,pairs);finish(null)}));return}
if(s.phase==='pair'){for(let n=1;n<=8;n++)$('hand').append(button(n,()=>{if(selection.includes(n))selection=selection.filter(v=>v!==n);else if(selection.length<2)selection.push(n);draw()},!R.available(p).includes(n),selection.includes(n)));$('detail').textContent='使用済みは灰色、一時保管：'+(p.blocked??'なし');$('actions').append(button('2枚を公開',()=>{const pairs={0:selection.slice()};for(const q of R.active(s))if(q.id!==0)pairs[q.id]=R.pairLevel(s,q,$('cpuLevel').value);R.reveal(s,pairs);draw()},selection.length!==2))}
else for(const n of s.pairs[0])$('hand').append(button(n,()=>finish(n)))}
function finish(n){const cards={};for(const p of R.active(s))cards[p.id]=p.id===0?n:R.choiceLevel(s,p,$('cpuLevel').value);record=R.resolve(s,cards);selection=[];draw()}
$('reset').onclick=()=>{if(confirm('新しいゲームを始めますか？'))start()};start();
