/* 게임이 시작되기 전에 실험실 값을 데이터에 덮어쓴다. game.js보다 먼저 불러온다. */
const LabStore=LabData.create({balance:MF_BALANCE,exploration:MF_EXPLORATION,weapons:MF_WEAPONS,materials:MF_MATERIALS,routes:MF_CRAFT_ROUTES,forge:ForgeData,sections:LabFields.sections,
  rules:{M:MasteryRules.create(MF_BALANCE,MF_MATERIALS),C:CraftLevelRules.create(MF_BALANCE)},
  storage:(()=>{try{return localStorage}catch{return null}})()});
// 다른 탭의 실험실에서 바꾼 값도 따라온다.
addEventListener('storage',e=>{if(e.key===LabStore.KEY)LabStore.load()});
