(function(root){
'use strict';
const ops=['+','-','*','/'];
const symbols={'+':'+','-':'−','*':'×','/':'÷'};
const valid=(board,ids)=>Array.isArray(ids)&&ids.length===3&&new Set(ids).size===3&&ids.every(i=>Number.isInteger(i)&&i>=0&&i<board.length);
function evaluate(board,ids){
 if(!valid(board,ids))return null;
 const [a,b,c]=ids.map(i=>board[i]);let num,den;
 // Exact integer rational arithmetic, with conventional precedence.
 const mul=(n,d,o,v)=>o==='*'?[n*v,d]:v===0?[0,0]:[n,d*v];
 if(b.op==='*'||b.op==='/'){
  [num,den]=mul(a.n,1,b.op,b.n);
  if(c.op==='*'||c.op==='/')[num,den]=mul(num,den,c.op,c.n);
  else num+=(c.op==='+'?1:-1)*c.n*den;
 }else if(c.op==='*'||c.op==='/'){
  const [n,d]=mul(b.n,1,c.op,c.n);num=a.n*d+(b.op==='+'?n:-n);den=d;
 }else{num=a.n+(b.op==='+'?b.n:-b.n)+(c.op==='+'?c.n:-c.n);den=1}
 return den&&num%den===0?num/den:null;
}
function solutions(board,target){const result=[];for(let i=0;i<10;i++)for(let j=0;j<10;j++)for(let k=0;k<10;k++){const ids=[i,j,k];if(evaluate(board,ids)===target)result.push(ids)}return result}
function generate(level='normal',rng=Math.random){
 const max=level==='easy'?9:level==='hard'?25:15;
 const minAnswers=level==='easy'?4:level==='hard'?2:3,maxAnswers=level==='easy'?14:level==='hard'?6:10;
 for(let attempt=0;attempt<120;attempt++){
  const board=Array.from({length:10},()=>({op:ops[Math.floor(rng()*4)],n:1+Math.floor(rng()*max)}));
  if(new Set(board.map(t=>t.op)).size!==4||new Set(board.map(t=>t.op+t.n)).size!==10)continue;
  const counts=new Map();
  for(let i=0;i<10;i++)for(let j=0;j<10;j++)for(let k=0;k<10;k++){const ids=[i,j,k],v=evaluate(board,ids);if(v===null||v<(level==='hard'?15:2)||v>(level==='hard'?500:level==='easy'?40:150))continue;const a=counts.get(v)||[];a.push(ids);counts.set(v,a)}
  const choices=[...counts].filter(([v,a])=>a.length>=minAnswers&&a.length<=maxAnswers);
  if(choices.length){const [target,answers]=choices[Math.floor(rng()*choices.length)];return{board,target,answers}}
 }
 const board=[{op:'+',n:7},{op:'*',n:3},{op:'-',n:2},{op:'/',n:2},{op:'+',n:8},{op:'-',n:6},{op:'*',n:4},{op:'/',n:5},{op:'+',n:9},{op:'-',n:1}];return{board,target:19,answers:solutions(board,19)};
}
function expression(board,ids){return ids.map((id,i)=>(i?symbols[board[id].op]+' ':'')+board[id].n).join(' ')}
function judge(p,ids,found){if(!valid(p.board,ids))return{ok:false,reason:'3枚の異なるパネルを選んでください'};const key=ids.join(',');if(found.includes(key))return{ok:false,reason:'回答済みの組み合わせ'};return evaluate(p.board,ids)===p.target?{ok:true,key,reason:'正解'}:{ok:false,reason:'ターゲットと一致しません'}}
root.EquationPyramid={generate,evaluate,solutions,expression,judge,symbols};
})(typeof globalThis==='undefined'?this:globalThis);
