/* V0.3: workshop-wide production level, separate from each weapon's mastery.
 * V0.2 placeholder progression retained until the production-level design is specified. */
(function(root,factory){
  const rules=factory();
  if(typeof module==='object'&&module.exports)module.exports=rules;
  else root.CraftLevelRules=rules;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const XP_PER_LEVEL=5;
  const normalize=xp=>Math.max(0,Math.floor(Number(xp)||0));
  function progress(xp){
    const total=normalize(xp),current=total%XP_PER_LEVEL;
    return {level:1+Math.floor(total/XP_PER_LEVEL),total,current,required:XP_PER_LEVEL,percent:current/XP_PER_LEVEL*100};
  }
  function migrate(state){
    if(Object.prototype.hasOwnProperty.call(state,'xp')){
      state.craftLevelXp=normalize(state.xp);
      delete state.xp;
    }else state.craftLevelXp=normalize(state.craftLevelXp);
    return state;
  }
  // Temporary legacy awards; no unlocks or mastery effects are derived from this level.
  function award(state,event,count=1){
    if(event!=='recipe-learned'&&event!=='equipment-produced')return 0;
    const gain=event==='recipe-learned'?1:normalize(count);
    state.craftLevelXp=normalize(state.craftLevelXp)+gain;
    return gain;
  }
  return {XP_PER_LEVEL,progress,migrate,award};
});
