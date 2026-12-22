(()=>{'use strict';
const main=document.querySelector('main'),panels=[...main.children].filter(e=>e.matches('aside,section'));if(panels.length!==3)return;
const tabs=document.createElement('div');tabs.className='forge-tabs';tabs.setAttribute('aria-label','제작실 보기');const labels=['준비 / 의뢰','제작 작업대','성능 / 기록'];let selected=0;
function select(i){selected=i;panels.forEach((p,j)=>p.classList.toggle('forge-panel-active',i===j));[...tabs.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));if(matchMedia('(max-width:850px)').matches)document.getElementById('gameViewport').scrollTop=0;}
labels.forEach((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>select(i);tabs.append(b);});main.querySelector('.facility-banner').after(tabs);panels.forEach(p=>p.classList.add('forge-panel'));select(0);
const start=document.getElementById('start');start.addEventListener('click',()=>{if(g.stage>=0)select(1);});
const previous=render;render=function(){previous();if((g.stage>=0||g.result)&&selected!==1)select(1);else if(g.stage<0&&!g.result&&selected===1)select(0);tabs.children[0].disabled=g.stage>=0||!!g.result;tabs.children[2].disabled=g.stage>=0||!!g.result;};
const original=window.forgeNavigate;window.forgeNavigate=id=>{original(id);if(id==='forge')select(g.stage>=0||g.result?1:0);};
document.addEventListener('click',e=>{if(e.target.closest('[data-room="forge"]'))select(g.stage>=0||g.result?1:0);});
const nav=document.getElementById('gameNav');const back=document.createElement('button');back.type='button';back.textContent='‹ 이전';back.setAttribute('aria-label','공방 허브로 돌아가기');back.onclick=()=>window.forgeNavigate('hub');nav.prepend(back);
const mq=matchMedia('(max-width:850px)');mq.addEventListener?.('change',()=>select(g.stage>=0||g.result?1:selected));
})();