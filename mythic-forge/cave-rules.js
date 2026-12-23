/* 동굴 탐험 규칙. 저주, 등불, 상자, 귀환 정산, 슬라임 우리. 화면을 모르는 순수 규칙만 둔다.
 * 수치는 모두 data/exploration.json에 있고 임시값이다. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.CaveRules=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const add=(bag,id,n)=>{bag[id]=(bag[id]||0)+n;return bag};
  function create(X){
    const lerp=(a,b,depth)=>a+(b-a)*Math.pow(Math.min(1,Math.max(0,depth)),X.curse.power);
    /* 저주 도구가 바뀌면 이 함수의 purify만 다른 도구의 값으로 바꾸면 된다. depth는 0(입구)~1(맨 아래). */
    function curseRate(depth,purify=0){return Math.max(-X.curse.recover,lerp(X.curse.top,X.curse.bottom,depth)-purify)}
    const touchCurse=depth=>lerp(X.curse.touchTop,X.curse.touchBottom,depth);
    const lamp=level=>X.lamp.levels[Math.min(X.lamp.levels.length,Math.max(1,level))-1];
    const lampCost=level=>X.lamp.levels[level]?.cost||null;
    const canUpgradeLamp=state=>{const c=lampCost(state.lampLevel);return !!c&&Object.entries(c).every(([id,n])=>(state.stock[id]||0)>=n)};
    function upgradeLamp(state){
      if(!canUpgradeLamp(state))return false;
      for(const [id,n] of Object.entries(lampCost(state.lampLevel)))state.stock[id]-=n;
      state.lampLevel++;return true;
    }
    /* 상자. candidates는 지금 열린 등급 중 아직 없는 도면(R-09). 이번 탐험의 첫 상자에는 도면이 꼭 나온다. */
    function openChest({zone,candidates,opened,rng}){
      const pick=list=>list[Math.floor(rng()*list.length)];
      const [lo,hi]=X.chest.coins,out={coins:lo+Math.floor(rng()*(hi-lo+1)),materials:{},blueprint:null};
      if(candidates.length&&rng()<(opened?X.chest.blueprint:X.chest.firstBlueprint))out.blueprint=pick(candidates);
      else for(let i=0;i<X.chest.materials;i++)add(out.materials,pick(X.zones[zone].rare),1);
      return out;
    }
    /* 하루: 채집·상자·슬라임을 합쳐 dayNeeds번 이상 하고 돌아오면 지난다. 들어갔다 바로 나오는 것으로는 지나지 않는다. */
    /* 큰 슬라임일수록 하루에 재료를 더 만든다. 크기가 없는 V0.7 저장은 중형으로 본다. */
    const size=s=>X.sizes[s.size]?s.size:'medium',perDay=s=>X.sizes[size(s)].perDay,hold=s=>perDay(s)*X.farm.holdDays;
    /* 그물이 통하는지: catch 잡힘, tear 찢고 나옴, none 튕겨 나감. coagulated는 응고제를 맞은 상태. */
    const netResult=(sizeId,coagulated)=>({catch:'catch',never:'none',afterCoagulant:coagulated?'catch':'tear'})[X.sizes[sizeId].net];
    function passDay(state){
      state.day++;
      for(const s of state.slimes)if(s.placed)s.ready=Math.min(hold(s),s.ready+perDay(s));
    }
    const placed=state=>state.slimes.filter(s=>s.placed);
    function setPlaced(state,id,on){
      const s=state.slimes.find(s=>s.id===id);
      if(!s||(on&&!s.placed&&placed(state).length>=X.farm.slots))return false;
      s.placed=on;return true;
    }
    function harvest(state){
      const got={};
      for(const s of state.slimes)if(s.ready){add(got,s.drop,s.ready);s.ready=0}
      for(const [id,n] of Object.entries(got))add(state.stock,id,n);
      return got;
    }
    function release(state,id){const i=state.slimes.findIndex(s=>s.id===id);if(i<0)return false;state.slimes.splice(i,1);return true}
    /* 귀환 정산. 쓰러지면 재료 일부를 잃고, 돈·도면·생포한 슬라임은 남는다. */
    function settle(state,run){
      const kept={},lost={};
      for(const [id,n] of Object.entries(run.bag)){const k=run.escaped?n:Math.floor(n*X.collapseKeep);if(k)kept[id]=k;if(n>k)lost[id]=n-k}
      const day=run.actions>=X.farm.dayNeeds;
      if(day)passDay(state);
      for(const [id,n] of Object.entries(kept))add(state.stock,id,n);
      state.coins+=run.coins;
      const slimes=run.slimes.map(s=>{
        const one={id:state.nextSlimeId++,kind:s.kind,size:size(s),drop:s.drop,ready:0,placed:placed(state).length<X.farm.slots};
        state.slimes.push(one);return one;
      });
      return {kept,lost,slimes,day};
    }
    return {curseRate,touchCurse,lamp,lampCost,canUpgradeLamp,upgradeLamp,openChest,size,perDay,hold,netResult,passDay,placed,setPlaced,harvest,release,settle};
  }
  return {create,add};
});
