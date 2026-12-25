/* V0.5: 무구 등급과 별. 별은 직접 제작으로 얻은 최고 기록이고 숙련도를 겸한다 (GR-01~04, M-01~08).
 * 수치는 모두 data/balance.json에 있다. 화면을 모르는 순수 규칙만 둔다. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.MasteryRules=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  function create(B,materials){
    const grade=id=>B.grades[B.weaponGrades[id]];
    /* 골든 별은 평균이 아니라 모든 공정이 100점일 때만 나온다 (GR-02). */
    function stars(id,score,steps=[]){
      const g=grade(id);
      if(g.golden)return score>=100&&steps.every(s=>s.score>=100)?1:0;
      return g.cuts.filter(cut=>score>=cut).length;
    }
    /* 별 3 이상이거나 등급의 최대 별이면 열린다. 신화는 없다 (M-04, GR-04). */
    const batchStars=id=>grade(id).golden?null:Math.min(B.batch.fromStars,grade(id).maxStars);
    function batchLimit(id,best=0){
      const need=batchStars(id);
      return need===null||best<need?0:B.batch.max[best];
    }
    const matches=(slot,m)=>slot.id?slot.id===m.id:m.group===slot.group&&m.grade===slot.grade&&(!slot.sub||slot.sub===m.sub);
    const defaultItems=recipe=>recipe.slots.map(s=>materials.find(m=>matches(s,m)).id);
    /* 판매 가격 = (모든 재료 판매 비용 + 등급 추가 비용) × 별 보너스 배율. 들인 재료값에 제작한 수고를 얹어 보상한다. */
    function sale(recipe,n,items=defaultItems(recipe)){
      const cost=items.reduce((sum,id)=>sum+materials.find(m=>m.id===id).price,0),bonus=B.price.grade[B.weaponGrades[recipe.id]];
      const rate=n&&grade(recipe.id).golden?B.price.golden:B.price.star[n];
      return {cost,bonus,rate,price:Math.round((cost+bonus)*Math.round(rate*100)/100)};
    }
    function materialNeeds(items,count=1){
      return items.reduce((n,id)=>{if(id)n[id]=(n[id]||0)+count;return n;},{});
    }
    function maxBatch(state,id,items){
      if(!items.length||items.some(x=>!x))return 0;
      return Math.max(0,Math.min(batchLimit(id,state.best[id]),...Object.entries(materialNeeds(items)).map(([m,n])=>Math.floor((state.stock[m]||0)/n))));
    }
    /* 재료와 설비가 제작법에 맞는지는 game.js가 먼저 확인한다. */
    function produce(state,recipe,items,mode,count=1,score=0,steps=[]){
      const id=recipe.id,prev=state.best[id]||0;
      if(!state.known.includes(id))return {ok:false,error:'도면을 먼저 찾아야 해.'};
      if(mode!=='direct'&&mode!=='batch')return {ok:false,error:'올바른 제작 방식을 선택해.'};
      const limit=mode==='batch'?batchLimit(id,prev):1;
      if(!limit)return {ok:false,error:'아직 일괄 제작을 할 수 없는 무구야.'};
      if(!Number.isInteger(count)||count<1||count>limit)return {ok:false,error:'제작 가능 수량을 초과했어.'};
      if(items.length!==recipe.slots.length||items.some(x=>!x))return {ok:false,error:'소재를 모두 선택해.'};
      const needed=materialNeeds(items,count);
      if(!Object.entries(needed).every(([m,n])=>(state.stock[m]||0)>=n))return {ok:false,error:'제작 재료가 부족해.'};
      const direct=mode==='direct',n=direct?stars(id,score,steps):prev,priced=sale(recipe,n,items),price=priced.price;
      const first=!state.craftCounts[id],best=Math.max(prev,n);
      const created=Array.from({length:count},()=>({id:Date.now()+Math.random(),recipe:id,stars:n,score:direct?score:null,price,sale:priced,mode,steps}));
      Object.entries(needed).forEach(([m,k])=>state.stock[m]-=k);
      state.best[id]=best;
      state.craftCounts[id]=(state.craftCounts[id]||0)+count;
      state.weaponStock.push(...created);
      return {ok:true,mode,count,score,steps,stars:n,prev,best,first,price,sale:priced,totalPrice:price*count,perfect:n===5||!!(grade(id).golden&&n),batchOpened:!batchLimit(id,prev)&&batchLimit(id,best)>0,created};
    }
    return {grade,stars,batchStars,batchLimit,sale,materialNeeds,maxBatch,produce};
  }
  return {create};
});
