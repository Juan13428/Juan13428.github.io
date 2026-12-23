/* 무구별 공정 순서대로 미니게임을 띄우고 점수를 모은다. 재료 차감과 보상은 game.js가 처리한다. */
const CraftFlow=(()=>{
  'use strict';
  const el=id=>document.getElementById(id);
  const TUNING_KEY='mythic-forge-process-tuning-v06';
  // 조절한 수치는 공정, 재료, 형태가 같을 때만 다시 쓴다.
  const tuneId=s=>[s.processId,s.materialId,s.shapeId].join('|');
  let run=null,serial=0,lockTimer=0;
  const readTuning=()=>{try{return JSON.parse(localStorage.getItem(TUNING_KEY)||'{}')||{}}catch{return {}}};
  let tuning=readTuning();
  const average=scores=>{const w=scores.reduce((n,s)=>n+s.weight,0);return w?Math.round(scores.reduce((n,s)=>n+s.score*s.weight,0)/w):0};
  function stepper(){
    el('flowSteps').innerHTML=run.steps.map((s,i)=>{const done=run.scores[i];return '<li class="'+(done?'done':i===run.index?'now':'')+'"'+(i===run.index?' aria-current="step"':'')+'><span>'+(done?'✓':i+1)+'</span>'+s.name+(done?'<b>'+done.score+'점</b>':'')+'</li>'}).join('');
  }
  function footer(html){clearTimeout(lockTimer);el('flowFoot').innerHTML=html}
  function idle(){
    const s=run.steps[run.index];
    footer('<p>공정 '+(run.index+1)+' / '+run.steps.length+' · '+s.name+(run.scores.length?'<br>지금까지 평균 <strong>'+average(run.scores)+'점</strong>':'')+'</p>');
  }
  function askQuit(){
    if(!run)return;
    footer('<p>그만두면 공정 점수는 사라지고, 재료는 그대로 남아.</p><button class="secondary-btn" id="flowStop">그만두기</button><button class="gold-btn" id="flowStay">계속 만들기</button>');
    el('flowStay').onclick=()=>run.scores.length>run.index?judged():idle();
    el('flowStop').onclick=()=>{const quit=run.onQuit;close();quit()};
    el('flowStay').focus();
  }
  function load(){
    const s=run.steps[run.index];
    run.token='craft-'+Date.now()+'-'+(++serial);
    stepper();idle();
    // iframe을 새로 만들어 이전 공정의 타이머와 늦게 도착한 메시지를 끊는다.
    const f=document.createElement('iframe');
    f.id='flowFrame';f.title=s.name+' 공정';
    const page=window.MF_PROCESS_PAGES?.[s.processId];
    if(page)f.srcdoc=page;else f.src='process/'+s.processId+'.html';
    el('flowBody').replaceChildren(f);run.frame=f;
  }
  function judged(){
    const last=run.index===run.steps.length-1,s=run.steps[run.index],score=run.scores[run.index].score;
    footer('<p><strong>'+s.name+' '+score+'점</strong> · 평균 '+average(run.scores)+'점'+(run.tuned?'<br>테스트 수치 적용':'')+'</p><button class="gold-btn" id="flowNext" disabled>'+(last?'완성하기':'다음 · '+run.steps[run.index+1].name)+'</button>');
    const next=el('flowNext');
    next.onclick=()=>{if(last){const {onComplete,scores,tuned}=run;close();onComplete(average(scores),scores,tuned)}else{run.index++;load()}};
    // 스페이스 연타가 다음 단계로 새지 않게 잠깐 잠근다.
    lockTimer=setTimeout(()=>{next.disabled=false;next.focus()},700);
  }
  addEventListener('message',e=>{
    const m=e.data;
    if(!run||e.source!==run.frame?.contentWindow||m?.source!=='mythicforge-process')return;
    const s=run.steps[run.index];
    if(m.type==='ready'){run.frame.contentWindow.postMessage({source:'mythicforge-workshop',type:'init',token:run.token,recipeKey:run.recipeKey,step:s,tuning:tuning[tuneId(s)]||{}},'*');run.frame.focus();return}
    if(m.token!==run.token)return;
    if(m.type==='quit'){askQuit();return}
    if(m.type==='tuning'){tuning={...tuning,[tuneId(s)]:m.params};try{localStorage.setItem(TUNING_KEY,JSON.stringify(tuning))}catch{}return}
    if(m.type==='result'&&run.scores.length===run.index){
      const r=m.result;
      if(r?.processId!==s.processId||r.status!=='completed'||!Number.isFinite(r.rawScore))return;
      run.scores.push({processId:s.processId,name:s.name,weight:s.weight??1,score:Math.min(100,Math.max(0,Math.round(r.rawScore)))});
      run.tuned=run.tuned||!!m.tuned;stepper();judged();
    }
  });
  addEventListener('keydown',e=>{if(run&&e.key==='Escape'){e.preventDefault();askQuit()}});
  function close(){clearTimeout(lockTimer);run=null;el('flowBody').replaceChildren();el('craftFlow').hidden=true;el('game').classList.remove('crafting')}
  el('flowQuit').onclick=askQuit;
  function start({name,art,route,onComplete,onQuit}){
    run={name,recipeKey:route.recipeKey,steps:route.steps,index:0,scores:[],tuned:false,onComplete,onQuit};
    el('flowTitle').textContent=name;el('flowArt').innerHTML=art;el('craftFlow').hidden=false;el('game').classList.add('crafting');load();
  }
  return {start,average,get active(){return !!run}};
})();
