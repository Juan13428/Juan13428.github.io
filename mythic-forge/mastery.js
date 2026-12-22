/* V0.4: per-equipment mastery. All numeric balancing is prototype-only.
 * 일괄 제작 품질은 마지막 직접 제작 결과를 따른다 (B-01 DIRECTION, 최종 정책은 OPEN-03). */
(function(root,factory){
  const rules=factory();
  if(typeof module==='object'&&module.exports)module.exports=rules;
  else root.MasteryRules=rules;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const THRESHOLDS=[null,0,20,60,120];
  const PRICE_MULT=[0,1,1.10,1.25,1.60];
  const SCORE_BONUS=[0,0,0,20,0];
  const MIN_XP=2, MAX_XP=10, BATCH_BASE_SCORE=56, BATCH_MAX=5;
  const EFFECTS=['제작법 연구 필요','직접 제작 가능','일괄 제작 해금 · 판매가 +10%','제작 판정 +20점 · 판매가 +25%','완벽한 제작 · 판매가 +60%'];
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const stage=(learned,xp=0)=>!learned?0:xp>=THRESHOLDS[4]?4:xp>=THRESHOLDS[3]?3:xp>=THRESHOLDS[2]?2:1;
  function progress(learned,xp=0){
    const level=stage(learned,xp);
    const next=level===0||level===4?null:THRESHOLDS[level+1];
    const base=THRESHOLDS[level]??0;
    return {stage:level,xp,next,base,percent:level===0?0:level===4?100:clamp((xp-base)/(next-base)*100,0,100)};
  }
  const finalScore=(raw,level)=>level===4?100:clamp(Math.round(Number(raw)||0)+SCORE_BONUS[level],0,100);
  const quality=score=>score>=90?5:score>=76?4:score>=56?3:score>=34?2:1;
  const directXP=score=>clamp(MIN_XP+Math.floor(clamp(Number(score)||0,0,100)/12.5),MIN_XP,MAX_XP);
  const salePrice=(cat,grade,level)=>Math.round((40+cat*25+grade*30)*PRICE_MULT[level]);
  function materialNeeds(items,count=1){
    return items.reduce((n,id)=>{if(id)n[id]=(n[id]||0)+count;return n;},{});
  }
  function maxBatch(stock,items){
    if(!items.length||items.some(id=>!id))return 0;
    return Math.max(0,Math.min(BATCH_MAX,...Object.entries(materialNeeds(items)).map(([id,n])=>Math.floor((stock[id]||0)/n))));
  }
  /* 직접 제작 기록이 없는 예전 저장은 V0.3 고정 점수로 시작한다. */
  function batchBasis(state,id,level){
    const last=state.lastDirect&&state.lastDirect[id];
    if(last)return {score:last.score,grade:last.grade,recorded:true};
    const score=finalScore(BATCH_BASE_SCORE,level);
    return {score,grade:quality(score),recorded:false};
  }
  const basePrice=cat=>40+cat*25;
  function migrate(saved,defaults){
    const prior=saved&&saved.stock&&Array.isArray(saved.known)?saved:{};
    const current={...defaults,...prior};
    if(![2,3,4].includes(prior.schemaVersion)){
      current.craftCounts={...(prior.mastery||{})};
      current.masteryXp=Object.fromEntries(Object.entries(prior.mastery||{}).map(([id,count])=>[id,Math.max(0,Number(count)||0)*6]));
    }else{
      current.craftCounts={...(prior.craftCounts||{})};
      current.masteryXp={...(prior.masteryXp||{})};
    }
    current.lastDirect={...(prior.lastDirect||{})};
    current.schemaVersion=4;
    delete current.mastery;
    return current;
  }
  /* Call only after the game validates the recipe's selected station/ingredients. */
  function produce(state,recipe,items,mode,count=1,rawScore=BATCH_BASE_SCORE,steps=[]){
    const level=stage(state.known.includes(recipe.id),state.masteryXp[recipe.id]||0);
    if(level===0)return {ok:false,error:'제작법을 먼저 발견해야 해.'};
    if(mode!=='direct'&&mode!=='batch')return {ok:false,error:'올바른 제작 방식을 선택해.'};
    if(mode==='batch'&&level<2)return {ok:false,error:'숙련도 2단계부터 일괄 제작 가능해.'};
    if(!Number.isInteger(count)||count<1||count>(mode==='batch'?BATCH_MAX:1))return {ok:false,error:'제작 가능 수량을 초과했어.'};
    if(items.length!==recipe.slots.length||items.some(id=>!id))return {ok:false,error:'소재를 모두 선택해.'};
    const needed=materialNeeds(items,count);
    if(!Object.entries(needed).every(([id,n])=>(state.stock[id]||0)>=n))return {ok:false,error:'제작 재료가 부족해.'};
    const basis=mode==='batch'?batchBasis(state,recipe.id,level):null;
    const score=basis?basis.score:finalScore(rawScore,level);
    const grade=basis?basis.grade:quality(score);
    const xpPerItem=mode==='batch'?MIN_XP:directXP(score);
    const gained=xpPerItem*count;
    const price=salePrice(recipe.cat,grade,level);
    const created=Array.from({length:count},(_,i)=>({id:Date.now()+Math.random(),recipe:recipe.id,grade,score,price,perfect:level===4,masteryStage:level,mode,steps}));
    Object.entries(needed).forEach(([id,n])=>state.stock[id]-=n);
    if(mode==='direct')state.lastDirect={...(state.lastDirect||{}),[recipe.id]:{score,grade}};
    state.best[recipe.id]=Math.max(state.best[recipe.id]||0,grade);
    state.craftCounts[recipe.id]=(state.craftCounts[recipe.id]||0)+count;
    state.masteryXp[recipe.id]=(state.masteryXp[recipe.id]||0)+gained;
    state.weaponStock.push(...created);
    return {ok:true,mode,count,score,rawScore:basis?basis.score:Math.round(rawScore),steps,grade,xpPerItem,gained,price,totalPrice:price*count,level,newLevel:stage(true,state.masteryXp[recipe.id]),perfect:level===4,created};
  }
  return {THRESHOLDS,PRICE_MULT,SCORE_BONUS,MIN_XP,MAX_XP,BATCH_BASE_SCORE,BATCH_MAX,EFFECTS,stage,progress,finalScore,quality,directXP,salePrice,materialNeeds,maxBatch,batchBasis,basePrice,migrate,produce};
});
