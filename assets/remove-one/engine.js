(function(root){'use strict';
const deck=()=>Array.from({length:8},(_,i)=>i+1);
function create(){return {round:1,phase:'pair',players:Array.from({length:7},(_,i)=>({id:i,hand:deck(),blocked:null,points:0,badges:0,last:0,active:true,rank:null})),pairs:{},history:[],qualified:[],final:null}}
const active=s=>s.players.filter(p=>p.active);
const available=p=>p.hand.filter(n=>n!==p.blocked);
function winner(cards){const counts={};for(const n of Object.values(cards))counts[n]=(counts[n]||0)+1;const a=Object.entries(cards).filter(([id,n])=>counts[n]===1).sort((a,b)=>a[1]-b[1]);return a.length?Number(a[0][0]):null}
function reveal(s,pairs){if(s.phase!=='pair')throw Error('phase');for(const p of active(s)){const a=pairs[p.id];if(!Array.isArray(a)||a.length!==2||a[0]===a[1]||!a.every(n=>available(p).includes(n)))throw Error('invalid pair')}s.pairs=JSON.parse(JSON.stringify(pairs));s.phase='choice'}
function order(a,b){return (b.points+b.badges)-(a.points+a.badges)||b.badges-a.badges||b.last-a.last||a.id-b.id}
function resolve(s,cards){if(s.phase!=='choice')throw Error('phase');for(const p of active(s))if(!s.pairs[p.id].includes(cards[p.id]))throw Error('invalid choice');const w=winner(cards);for(const p of active(s)){const n=cards[p.id];p.hand=p.hand.filter(v=>v!==n);p.blocked=s.pairs[p.id].find(v=>v!==n);if(p.id===w){p.points+=n;p.badges++;p.last=s.round}}
const record={round:s.round,pairs:s.pairs,cards:{...cards},winner:w,qualified:null,settlement:null};if([3,6,9,12,18].includes(s.round)){const ranked=active(s).sort(order);record.settlement=ranked.map(p=>({id:p.id,total:p.points+p.badges,badges:p.badges}));if(s.round===18){s.final=ranked.map(p=>p.id);s.phase='done'}else{const p=ranked[0];p.active=false;p.rank=s.qualified.length+1;s.qualified.push(p.id);record.qualified=p.id;for(const q of active(s))q.points=0}}
s.history.push(record);if(s.phase!=='done'){if(s.round%6===0)for(const p of active(s)){p.hand=deck();p.blocked=null}s.round++;s.phase='pair';s.pairs={}}return record}
function cpuPair(s,p,rng=Math.random){const a=available(p),others=active(s).filter(q=>q.id!==p.id);const scarcity=n=>others.filter(q=>available(q).includes(n)).length;const score=n=>(n+1)/(1+others.reduce((sum,q)=>sum+available(q).filter(v=>v<n).length/available(q).length,0)+scarcity(n)*.38);const b=a.map(n=>({n,v:score(n)+rng()*2+(s.round%3===0?(9-n)*.35:0)})).sort((x,y)=>y.v-x.v);return [b[0].n,b[1].n]}
function cpuChoice(s,p,rng=Math.random){const a=s.pairs[p.id],others=active(s).filter(q=>q.id!==p.id);const ev=n=>{let val=0;const max=1<<others.length;for(let mask=0;mask<max;mask++){const c={[p.id]:n};others.forEach((q,i)=>c[q.id]=s.pairs[q.id][(mask>>i)&1]);if(winner(c)===p.id)val+=n+1}return val/max-(9-n)*.035};return ev(a[0])+rng()*.15>=ev(a[1])+rng()*.15?a[0]:a[1]}
root.RemoveOne={create,active,available,winner,reveal,resolve,cpuPair,cpuChoice};
})(typeof globalThis!=='undefined'?globalThis:this);
