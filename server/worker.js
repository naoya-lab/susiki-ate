const OPS='+−×÷^',CHARS='0123456789'+OPS+'=';const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a||1n};function rat(n,d=1n){if(!d)throw Error('ゼロ除算');if(d<0n){n=-n;d=-d}let g=gcd(n,d);return[n/g,d/g]}
function op(a,b,s){let [n,d]=a,[m,e]=b;switch(s){case '+':return rat(n*e+m*d,d*e);case '−':return rat(n*e-m*d,d*e);case '×':return rat(n*m,d*e);case '÷':return rat(n*e,d*m);case '^':if(e!==1n||m<0n||(n===0n&&m===0n))throw Error('累乗の指数は非負整数（0^0を除く）');if(m===0n||n===d)return rat(1n);if(n===0n)return rat(0n);return rat(n**m,d**m)}}
function evaluate(s){let t=s.match(/\d+|[+−×÷^]/g)||[];if(t.join('')!==s||!/^\d+(?:[+−×÷^]\d+)*$/.test(s))throw Error('数式の形式を確認してください');let v=t.filter((_,i)=>i%2===0).map(x=>{if(x.length>1&&x[0]==='0')throw Error('先頭ゼロは使用できません');return rat(BigInt(x))}),o=t.filter((_,i)=>i%2);for(let group of ['^','×÷','+−'])for(let i=0;i<o.length;){if(group.includes(o[i])){v.splice(i,2,op(v[i],v[i+1],o[i]));o.splice(i,1)}else i++}return v[0]}
function valid(s){if(s.length!==9)throw Error('9マスすべて入力してください');for(let c of OPS+'=')if(s.split(c).length>2)throw Error('同じ記号は1回までです');let p=s.split('=');if(p.length!==2)throw Error('等号を1つ入力してください');let a=evaluate(p[0]),b=evaluate(p[1]);if(a[0]!==b[0]||a[1]!==b[1])throw Error('等号の左右が等しくありません');return true}
const rnd=n=>Math.floor(Math.random()*n);
function randomExpression(length,pool){const maxOps=Math.min(pool.length,Math.floor((length-1)/2));if(maxOps<1)throw Error('length');const count=1+rnd(maxOps),digits=length-count;let sizes=Array(count+1).fill(1);for(let i=count+1;i<digits;i++)sizes[rnd(sizes.length)]++;let s='';for(let i=0;i<sizes.length;i++){if(i)s+=pool.splice(rnd(pool.length),1)[0];const n=sizes[i],min=n===1?0:10**(n-1);s+=String(min+rnd(10**n-min))}return s}
function generateBoth(){for(let k=0;k<4000;k++){const len=3+rnd(3),pool=[...OPS];try{const a=randomExpression(len,pool),b=randomExpression(8-len,pool),q=a+'='+b;if(valid(q))return q}catch{}}const fallback=['12+8=2×10','2^3=18−10','18÷2=12−3','12×5=60+0'];let q=fallback[rnd(fallback.length)];if(rnd(2))q=q.split('=').reverse().join('=');valid(q);return q}
function generate(){if(rnd(2))return generateBoth();for(let k=0;k<25000;k++){let count=1+rnd(3),pool=[...OPS],s=String(rnd(100));for(let j=0;j<count;j++){let o=pool.splice(rnd(pool.length),1)[0];s+=o+String(rnd(100))}try{let [n,d]=evaluate(s);if(d!==1n||n<0n)continue;let q=rnd(2)?s+'='+n:n+'='+s;if(valid(q))return q}catch{}}const q=['12+3×4=24','2^5+10=42','96÷4−3=21','123+4=127'][rnd(4)];valid(q);return q}
function score(guess,target){let out=Array(9).fill('r'),counts={};for(let i=0;i<9;i++){if(guess[i]===target[i])out[i]='g';else counts[target[i]]=(counts[target[i]]||0)+1}for(let i=0;i<9;i++)if(out[i]!=='g'&&counts[guess[i]]>0){out[i]='y';counts[guess[i]]--}return out}

const ORIGIN='https://naoya-lab.github.io', TTL=86400000;
const fail=(message,status=400)=>new Response(message,{status});
export default {async fetch(req,env){
 const u=new URL(req.url);if(u.pathname==='/health')return Response.json({ok:true,protocol:2});
 const m=u.pathname.match(/^\/room\/(\d{6})$/);
 if(!m||req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return fail('Not found',404);
 if(req.headers.get('Origin')!==ORIGIN)return fail('Forbidden',403);
 const limit=await env.ROOM_LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'unknown'});if(!limit.success)return fail('Too many connections',429);
 return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
}};
export class GameRoom{
 constructor(ctx,env){this.ctx=ctx;this.sql=ctx.storage.sql;this.sql.exec('CREATE TABLE IF NOT EXISTS room (id INTEGER PRIMARY KEY, data TEXT NOT NULL)')}
 load(){let row=[...this.sql.exec('SELECT data FROM room WHERE id=1')][0];if(!row)return null;let s=JSON.parse(row.data);s.guesses??=['',''];if(s.expires<=Date.now()){this.sql.exec('DELETE FROM room');return null}return s}
 save(s){s.expires=Date.now()+TTL;this.sql.exec('INSERT OR REPLACE INTO room VALUES (1,?)',JSON.stringify(s));this.ctx.waitUntil(this.ctx.storage.setAlarm(s.expires))}
 async alarm(){let s=this.load();if(s)await this.ctx.storage.setAlarm(s.expires);else{for(const ws of this.ctx.getWebSockets())try{ws.close(1000,'Room expired')}catch{}}}
 async fetch(req){if(this.ctx.getWebSockets().length>=12)return fail('Room busy',429);const pair=new WebSocketPair();this.ctx.acceptWebSocket(pair[1]);pair[1].serializeAttachment({token:null,last:0});return new Response(null,{status:101,webSocket:pair[0]})}
 send(ws,obj){try{ws.send(JSON.stringify(obj))}catch{}}
 error(ws,msg){this.send(ws,{type:'error',message:msg})}
 view(s,i){const other=1-i;return {type:'state',me:i,players:s.players.length,ready:s.answers.map(Boolean),guessReady:(s.guesses||['','']).map(Boolean),myGuess:s.guesses?.[i]||'',myAnswer:s.answers[i]||'',phase:s.phase,turn:s.turn,winner:s.winner,rows:s.rows,round:s.round,rematch:s.rematch,answers:s.phase==='finished'?s.answers:null}}
 broadcast(s){for(const ws of this.ctx.getWebSockets()){const token=ws.deserializeAttachment()?.token;const i=s.players.indexOf(token);if(i>=0)this.send(ws,this.view(s,i))}}
 webSocketMessage(ws,msg){try{
 if(typeof msg!=='string'||msg.length>2048){ws.close(1009,'Invalid message');return}
 const a=ws.deserializeAttachment()||{},now=Date.now();if(now-(a.last||0)<180){this.error(ws,'少し間隔を空けてください');return}a.last=now;ws.serializeAttachment(a);
 const p=JSON.parse(msg);let s=this.load();
 if(p.type==='hello'){
  if(typeof p.token!=='string'||!/^[a-f0-9-]{36}$/.test(p.token))return this.error(ws,'接続情報が不正です');
  let i=s?s.players.indexOf(p.token):-1;
  if(i<0){if(p.mode==='create'){if(s)return this.error(ws,'この合言葉は使用中です。別の番号を選んでください');s={players:[p.token],answers:['',''],guesses:['',''],rows:[[],[]],phase:'setup',turn:null,winner:null,round:1,rematch:[false,false]}}
  else if(p.mode==='join'){if(!s)return this.error(ws,'ルームがありません。先に相手が作成してください');if(s.players.length>=2)return this.error(ws,'ルームは満員です');s.players.push(p.token)}
  else return this.error(ws,'ルームが終了しました。作り直してください');this.save(s)}
  a.token=p.token;ws.serializeAttachment(a);this.broadcast(s);return
 }
 if(!s||!a.token)return this.error(ws,'再接続してください');
 const i=s.players.indexOf(a.token);if(i<0)return this.error(ws,'参加情報がありません');
 if(p.type==='sync'){this.send(ws,this.view(s,i));return}
 if(p.type==='answer'){if(s.phase!=='setup'||s.answers[i])return this.error(ws,'すでに確定しています');if(typeof p.answer!=='string'||p.answer.length!==9)return this.error(ws,'9マス入力してください');try{valid(p.answer)}catch(e){return this.error(ws,e.message)}s.answers[i]=p.answer;if(s.players.length===2&&s.answers.every(Boolean)){s.phase='playing';s.turn=null;s.guesses=['','']}}
 else if(p.type==='unready'){if(s.phase!=='setup'||!s.answers[i]||s.answers[1-i])return this.error(ws,'対戦開始後は出題を変更できません');s.answers[i]=''}
 else if(p.type==='guess'||p.type==='unguess'){if(s.phase!=='playing')return this.error(ws,'対戦中ではありません');if(p.round!==s.round||p.step!==s.rows[i].length)return this.error(ws,'判定が完了しました。最新の状態を確認してください');if(p.type==='unguess'){if(!s.guesses[i]||s.guesses[1-i])return this.error(ws,'判定済みの予想は変更できません');s.guesses[i]=''}else{if(s.guesses[i])return this.error(ws,'予想は確定済みです');if(typeof p.guess!=='string'||p.guess.length!==9||![...p.guess].every(c=>CHARS.includes(c)))return this.error(ws,'9マス入力してください');if(s.rows[i].length>=500)return this.error(ws,'この対戦の上限です');s.guesses[i]=p.guess;if(s.guesses.every(Boolean)){const hits=s.guesses.map((g,j)=>g===s.answers[1-j]);for(let j=0;j<2;j++)s.rows[j].push({text:s.guesses[j],colors:score(s.guesses[j],s.answers[1-j])});s.guesses=['',''];if(hits.some(Boolean)){s.phase='finished';s.winner=hits.every(Boolean)?null:hits[0]?0:1;s.turn=null}}}}
 else if(p.type==='leave'){this.sql.exec('DELETE FROM room');this.ctx.waitUntil(this.ctx.storage.deleteAlarm());for(const peer of this.ctx.getWebSockets()){const t=peer.deserializeAttachment()?.token;if(s.players.includes(t))this.send(peer,{type:'ended',message:'対戦ルームが終了しました'});try{peer.close(1000,'Room ended')}catch{}}return}
 else if(p.type==='rematch'){if(s.phase!=='finished')return this.error(ws,'対戦終了後に再戦できます');s.rematch[i]=true;if(s.rematch.every(Boolean)){s.answers=['',''];s.guesses=['',''];s.rows=[[],[]];s.phase='setup';s.turn=null;s.winner=null;s.round++;s.rematch=[false,false]}}
 else return this.error(ws,'不明な操作です');
 this.save(s);this.broadcast(s);
 }catch(e){this.error(ws,'処理できませんでした')}}
 webSocketClose(ws){try{ws.close(1000,'Closed')}catch{}}
 webSocketError(ws){try{ws.close(1011,'Error')}catch{}}
}
