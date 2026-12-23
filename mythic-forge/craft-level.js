/* V0.5: 공방 전체의 제작 레벨. 무구 등급과 분류를 열고, 열린 무구의 도면만 얻을 수 있다 (CL-06, CL-07, R-09).
 * 별과는 따로 저장한다. 수치는 data/balance.json에 있고 임시값이다. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.CraftLevelRules=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  function create(B){
    const max=B.levels.length;
    function progress(xp){
      const total=Math.max(0,Math.floor(Number(xp)||0)),level=B.levels.filter(l=>total>=l.xp).length;
      const base=B.levels[level-1].xp,next=level<max?B.levels[level].xp:null;
      return {level,total,next,percent:next===null?100:(total-base)/(next-base)*100};
    }
    /* 등급과 분류가 둘 다 열려야 하므로 늦게 열리는 쪽을 따른다. */
    const unlockLevel=recipe=>1+Math.max(B.levels.findIndex(l=>l.grades.includes(B.weaponGrades[recipe.id])),B.levels.findIndex(l=>l.categories.includes(recipe.cat)));
    const opened=(state,recipe)=>progress(state.craftLevelXp).level>=unlockLevel(recipe);
    const unlocks=level=>{const l=B.levels[level-1];return l?[...l.grades.map(g=>B.grades[g].name+' 등급'),...l.categories.map(c=>B.categories[c])]:[]};
    const blueprintCost=recipe=>B.blueprintCost.base+B.grades[B.weaponGrades[recipe.id]].tier*B.blueprintCost.perTier;
    function gain(state,amount){
      const before=progress(state.craftLevelXp).level;
      state.craftLevelXp+=amount;
      const after=progress(state.craftLevelXp).level;
      return {amount,before,after,up:after>before};
    }
    /* 일괄 제작은 몇 개를 만들어도 한 번으로 센다. 양산만으로 레벨이 오르지 않게 한다. */
    function awardProduction(state,result){
      const x=B.levelXp;
      return gain(state,x.craft+(result.mode==='direct'?(result.first?x.firstCraft:0)+(result.best-result.prev)*x.newStar:0));
    }
    /* 탐험이 생기기 전까지 쓰는 임시 방법: 열린 무구의 도면을 돈으로 얻는다. */
    function buyBlueprint(state,recipe){
      const cost=blueprintCost(recipe);
      if(state.known.includes(recipe.id))return {ok:false,error:'이미 가진 도면이야.'};
      if(!opened(state,recipe))return {ok:false,error:'제작 레벨 '+unlockLevel(recipe)+'에 열리는 무구야.'};
      if(state.coins<cost)return {ok:false,error:'돈이 부족해.'};
      state.coins-=cost;state.known.push(recipe.id);
      return {ok:true,cost,level:gain(state,B.levelXp.blueprint)};
    }
    return {max,progress,unlockLevel,opened,unlocks,blueprintCost,awardProduction,buyBlueprint};
  }
  return {create};
});
