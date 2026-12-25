// node tests/lab.mjs — 개발자 실험실: 표의 모든 칸, 값 적용과 되돌리기, 잘못된 값 막기, 저장과 불러오기 검사 (브라우저 필요 없음)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),src=(...p)=>fs.readFileSync(path.join(root,'src',...p),'utf8'),json=(...p)=>JSON.parse(src(...p));
const load=(...p)=>{const m={exports:{}};new Function('module',src(...p))(m);return m.exports};
const Lab=load('lab','store.js'),{sections}=load('lab','fields.js'),Mastery=load('workshop','mastery.js'),Level=load('workshop','craft-level.js');
const memory=(o={})=>({o,getItem:k=>o[k]??null,setItem(k,v){o[k]=String(v)}});
function boot(storage=memory()){
  const catalog=json('minigames','catalog.json'),extra=json('data','process-materials.json');for(const k of ['materials','shapes'])catalog[k].push(...extra[k]);
  const forge=new Function('FORGE_CATALOG',src('minigames','data.js')+';return ForgeData')(catalog),balance=json('data','balance.json');
  const d={balance,exploration:json('data','exploration.json'),weapons:json('data','weapons.json').weapons,materials:json('data','materials.json').materials,routes:json('data','craft-routes.json')};
  const M=Mastery.create(balance,d.materials),C=Level.create(balance);
  return {d,M,C,forge,storage,S:Lab.create({...d,forge,sections,rules:{M,C},storage})};
}
{ // 표의 모든 칸이 실제 데이터를 가리키고, 기본값은 자기 범위 안에 있다. 아무것도 안 바꾸면 데이터가 원본과 같다
  const {S,d}=boot();assert.ok(S.fields.size>400);
  for(const [p,f] of S.fields){assert.notEqual(S.value(p),undefined,p);assert.equal(S.set(p,S.value(p)),null,f.label+' '+S.value(p));assert.ok(!/undefined|\[object/.test(f.label),f.label)}
  assert.equal(new Set([...S.fields.values()].map(f=>f.label)).size,S.fields.size,'같은 이름의 칸');assert.equal(S.count,0);
  assert.deepEqual(d.balance,json('data','balance.json'));assert.deepEqual(d.exploration,json('data','exploration.json'));assert.deepEqual(d.weapons,json('data','weapons.json').weapons);
}
{ // 바꾼 값은 이미 만들어진 규칙에 바로 적용되고, 되돌리면 원래대로다
  const {S,M,C,d}=boot(),w=d.weapons;
  assert.equal(S.set('balance.price.grade.common',100),null);assert.equal(M.sale(w[0],0).price,120);
  assert.equal(S.set('materials.0.price',15),null);assert.equal(S.set('balance.price.star.1',1.5),null);assert.equal(M.sale(w[0],1).price,188);
  assert.equal(S.set('balance.grades.common.cuts.0',90),null);assert.equal(M.stars(0,80),0);
  assert.equal(S.set('unlock.grades.epic',2),null);assert.equal(C.unlockLevel(w[10]),2);assert.ok(d.balance.levels[1].grades.includes('epic')&&!d.balance.levels[3].grades.includes('epic'));
  assert.equal(S.set('balance.weaponGrades.0','mythic'),null);assert.equal(C.unlockLevel(w[0]),8);
  assert.equal(S.count,6);assert.equal(S.reset('balance.price.grade.common'),null);assert.equal(M.sale(w[2],0).price,65);
  S.reset();assert.equal(S.count,0);assert.deepEqual(d.balance,json('data','balance.json'));
}
{ // 잘못된 값은 이유를 알려 주고 아무것도 바꾸지 않는다
  const {S,d}=boot();
  for(const [p,v] of [['balance.price.grade.common',-1],['balance.price.grade.common',NaN],['balance.price.grade.common','5'],['balance.price.grade.common',1.5],['balance.price.star.1',1.23],['balance.grades.ancient.cuts.1',80],['balance.levels.2.xp',10],['weapons.0.n',''],['weapons.0.n','<b>검</b>'],['balance.weaponGrades.0','신'],['params.0.heating.low',90],['exploration.chest.coins.0',31],['없는.값',1],['__proto__.x',1],['balance.grades.common.maxStars',5]])assert.ok(S.set(p,v),p+' '+v);
  assert.equal(S.count,0);assert.deepEqual(d.balance,json('data','balance.json'));assert.equal(({}).x,undefined);
  for(const s of ['small','medium'])assert.equal(S.set('exploration.zones.0.sizes.'+s,0),null);assert.ok(S.set('exploration.zones.0.sizes.large',0));
}
{ // 공정 수치: 미니게임 안에서 조절한 값과 실험실 표가 같은 값을 본다
  const {S,forge,d}=boot(),s=d.routes.routes[1].steps[0];
  assert.equal(S.tune(1,'heating',{low:50,gain:30}),null);assert.equal(S.value('params.1.heating.low'),50);assert.equal(S.set('params.1.heating.limit',40),null);
  assert.deepEqual(S.stepTuning(1,'heating'),{low:50,gain:30,limit:40});assert.deepEqual(S.stepTuning(1,'forging'),{});assert.deepEqual(S.stepTuning(2,'heating'),{});
  assert.equal(forge.resolve(s.processId,s.materialId,s.shapeId,{...s.params,...S.stepTuning(1,'heating')}).params.low,50);
  S.tune(1,'heating',{});assert.equal(S.count,0);
}
{ // 저장: 다시 켜도 남고, 파일로 옮길 수 있고, 맞지 않는 값만 버린다
  const a=boot();a.S.set('weapons.1.n','푸른 검');a.S.set('exploration.tools.net',9);
  const b=boot(a.storage);assert.equal(b.d.weapons[1].n,'푸른 검');assert.equal(b.d.exploration.tools.net,9);assert.deepEqual(b.S.list().map(c=>[c.from,c.to]),[['청강검','푸른 검'],['3개','9개']]);
  const c=boot();c.S.set('balance.price.grade.common',1);assert.equal(c.S.importText(a.S.exportText()),null);assert.equal(c.S.count,2);assert.equal(c.d.balance.price.grade.common,30);
  assert.ok(c.S.importText('{'));assert.ok(c.S.importText('{"format":"x"}'));assert.ok(c.S.importText(JSON.stringify({format:'mythic-forge-lab',version:1,changes:{'balance.price.grade.common':-5}})));assert.equal(c.S.count,2);
  const d=boot(memory({[Lab.KEY]:JSON.stringify({changes:{'balance.price.base':70,'balance.price.golden':4,'사라진.값':1}})}));assert.equal(d.S.count,1);assert.equal(c.S.importText(d.storage.o[Lab.KEY].replace('{','{"format":"mythic-forge-lab","version":1,').replace(',"사라진.값":1','')),null);assert.equal(d.d.balance.price.golden,4);
}
{ // V0.8의 미니게임 수치 조절을 한 번 옮겨 온다. 다시 기본값으로 되돌리면 또 살아나지 않는다
  const st=memory({[Lab.OLD_TUNING]:JSON.stringify({'heating|steel|billet':{low:55}})}),a=boot(st);assert.equal(a.S.value('params.1.heating.low'),55);
  a.S.reset();assert.equal(boot(st).S.count,0);
}
{ // 공정 넣기, 빼기, 순서: 게임이 읽는 제작 공정이 바로 바뀌고, 되돌리면 원본과 같다
  const {S,d,forge}=boot(),steps=()=>d.routes.routes[0].steps;
  assert.deepEqual(d.routes,json('data','craft-routes.json'));
  for(const [w,f] of Object.entries(S.fit))for(const [p,l] of Object.entries(f))for(const m of l)for(const s of forge.list('shapes').filter(s=>s.process===p))forge.resolve(p,m,s.id,{});
  assert.equal(S.setFlow(0,['sawing','heating','sharpening']),null);assert.deepEqual(steps().map(s=>[s.name,s.materialId]),[['톱질','wood'],['가열','iron'],['연마','iron']]);
  assert.equal(S.set('params.0.sawing.tolerance',6),null);assert.equal(S.set('steps.0.sawing.shapeId','bent_cut'),null);assert.equal(steps()[0].shapeId,'bent_cut');assert.equal(S.count,3);
  assert.equal(S.setFlow(0,['heating','sharpening']),null);assert.equal(S.count,1);
  assert.ok(S.setFlow(0,[]));assert.ok(S.setFlow(0,['heating','heating']));assert.ok(S.setFlow(0,['tanning']));assert.ok(S.setFlow(0,['없음']));assert.equal(steps().length,2);
  S.set('balance.price.grade.common',50);S.set('params.10.sawing.tolerance',6);assert.equal(S.resetWeapon(0),null);assert.equal(S.count,2);S.resetWeapon(1);assert.equal(S.count,2);
  S.reset();assert.deepEqual(d.routes,json('data','craft-routes.json'));
}
{ // V0.9가 순서 번호로 저장한 값도 이어서 쓴다
  const {S}=boot(memory({[Lab.KEY]:JSON.stringify({changes:{'params.1.0.gain':45,'routes.routes.1.steps.3.weight':2}})}));
  assert.equal(S.value('params.1.heating.gain'),45);assert.equal(S.value('steps.1.sharpening.weight'),2);
}
console.log('개발자 실험실 검사 통과');
