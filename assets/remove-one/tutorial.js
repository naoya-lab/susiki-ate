'use strict';
(()=>{const steps=[
['2枚選ぶ','1〜8の手札から異なる2枚を選びます。',[1,2,3,4,5,6,7,8]],
['公開','全員の2枚が揃ってから公開されます。',[2,5,1,4,1,6]],
['1枚を確定','公開した2枚から1枚を選択し、確定ボタンを押します。',[2,5]],
['重複は無効','例：1が2人、3が2人ならそれらは全て無効です。',[1,1,3,3,4,6,8]],
['最小の有効数字','残った4・6・8のうち4が最小なので勝利。',[4,6,8]],
['得点とバッジ','4を出した人は4点とバッジ1個、判定合計5を獲得。',[4,1]],
['手札の制限','4を使用し6を残した場合、4は使用済み、6は次の回だけ保管。',[4,6]],
['勝ち抜け','3・6・9・12回の精算で判定合計が最大の人が勝ち抜けます。',[3,6,9,12]],
['リセットと復活','勝ち抜け後は残った人の点数だけリセット。6・12回終了後には手札も復活。',[6,12]],
['最終順位','18回で残り3人の順位を決定。同点は印・直近勝利・席順。オンラインは最大6人でCPU補完する独自仕様です。',[18]]];
let index=0,chosen=[];const d=document.createElement('dialog'),h=document.createElement('h2'),p=document.createElement('p'),cards=document.createElement('div'),nav=document.createElement('div');cards.className='tutorial-cards';d.append(h,p,cards,nav);document.body.append(d);
function render(){const [title,desc,nums]=steps[index];h.textContent=(index+1)+'/10 '+title;p.textContent=desc;cards.replaceChildren();nav.replaceChildren();for(const n of nums){const interactive=index===0||index===2,e=document.createElement(interactive?'button':'span');e.textContent=n;if(interactive){e.setAttribute('aria-pressed',String(chosen.includes(n)));if(chosen.includes(n))e.style.background='#bbf7d0';e.onclick=()=>{if(index===2)chosen=[n];else if(chosen.includes(n))chosen=chosen.filter(x=>x!==n);else if(chosen.length<2)chosen.push(n);render()}}if(index===3&&[1,3].includes(n))e.className='invalid';if(index===4&&n===4)e.className='win';cards.append(e)}const b=(label,fn,disabled=false)=>{const e=document.createElement('button');e.textContent=label;e.disabled=disabled;e.onclick=fn;nav.append(e)};b('戻る',()=>{index--;chosen=[];render()},index===0);b(index===9?'完了':'次へ',()=>{if(index===9){d.close();return}index++;chosen=[];render()},index===0&&chosen.length!==2||index===2&&chosen.length!==1);b('閉じる',()=>d.close())}
function open(){index=0;chosen=[];render();d.showModal()}document.getElementById('tutorialOpen').onclick=open;try{if(!localStorage.getItem('remove-one-tutorial-v1')){localStorage.setItem('remove-one-tutorial-v1','1');open()}}catch{}
})();