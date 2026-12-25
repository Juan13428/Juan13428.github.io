// node tests/production.mjs — 별, 일괄 제작, 가격, 레벨 해금, 도면 규칙 검사 (브라우저 필요 없음)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),src=(...p)=>fs.readFileSync(path.join(root,'src',...p),'utf8');
const load=f=>{const m={exports:{}};new Function('module',src('workshop',f))(m);return m.exports};
const materials=JSON.parse(src('data','materials.json')).materials;
const B=JSON.parse(src('data','balance.json')),M=load('mastery.js').create(B,materials),C=load('craft-level.js').create(B);
const recipes=JSON.parse(src('data','weapons.json')).weapons;
const byName=n=>recipes.find(r=>r.n===n),items=r=>r.slots.map(s=>materials.find(m=>s.id?m.id===s.id:m.group===s.group&&m.grade===s.grade).id);
const fresh=(...known)=>({stock:Object.fromEntries(materials.map(m=>[m.id,99])),known,best:{},craftCounts:{},weaponStock:[],coins:0,craftLevelXp:0});

{ // 데이터: 무구마다 등급이 있고, 별 점수 칸 수가 최대 별과 같다
  assert.equal(recipes.length,16);
  for(const r of recipes){assert.ok(M.grade(r.id),r.n);assert.ok(B.categories[r.cat]);assert.ok(C.unlockLevel(r)>=1,r.n)}
  for(const g of Object.values(B.grades)){assert.equal(g.cuts.length,g.maxStars);assert.deepEqual(g.cuts,[...g.cuts].sort((a,b)=>a-b))}
}
{ // 제작 공정: 16종 모두 미니게임이 있고, 재료·형태·수치가 공정과 맞는다
  const json=f=>JSON.parse(src(...f)),cat=json(['minigames','catalog.json']),extra=json(['data','process-materials.json']),routes=json(['data','craft-routes.json']).routes;
  cat.materials.push(...extra.materials);cat.shapes.push(...extra.shapes);
  const D=new Function('FORGE_CATALOG',src('minigames','data.js')+';return ForgeData')(cat);
  extra.materials.forEach(D.validateMaterial);extra.shapes.forEach(D.validateShape);
  const used=new Set();
  for(const r of recipes){const steps=routes[r.id]?.steps;assert.ok(steps?.length>=2,r.n);
    assert.equal(new Set(steps.map(s=>s.processId)).size,steps.length,r.n+': 같은 공정 반복');
    for(const s of steps){used.add(s.processId);D.resolve(s.processId,s.materialId,s.shapeId,s.params);assert.equal(s.name,cat.processes[s.processId].name);
      assert.ok(r.slots.some(x=>x.id?x.id===s.materialId:['mithril','meteor'].includes(s.materialId)),r.n+': 쓰지 않는 재료 '+s.materialId)}}
  assert.equal(used.size,9);assert.equal(routes[byName('용아대검').id].steps.length,6);
}
{ // 해금표: 레벨마다 처음 나오는 무구 (CL-07)
  const at=n=>recipes.filter(r=>C.unlockLevel(r)===n).map(r=>r.n);
  assert.deepEqual([1,2,3,4,5,6,7,8].map(at),[['철단검','청강검','철대검','대나무 활','청동 망치'],['은빛 창','바람 부채','옥빛 법장','진산추'],['월영도'],['화령 법장','한빙 법륜'],['천외검'],['용린검','용린봉'],['용아대검'],[]]);
}
{ // 별은 등급의 최대까지. 일괄 제작은 5/5/5/8/10개 (GR-01, M-04, M-08)
  const best=['철단검','은빛 창','화령 법장','천외검','용아대검'].map(n=>byName(n).id);
  assert.deepEqual(best.map(id=>M.stars(id,100)),[1,2,3,4,5]);
  assert.deepEqual(best.map(id=>M.batchLimit(id,M.stars(id,100))),[5,5,5,8,10]);
  assert.equal(M.stars(0,59),0);assert.equal(M.stars(0,60),1);
  assert.deepEqual([0,1,2,3,4,5].map(n=>M.batchLimit(9,n)),[0,0,0,5,8,10]);assert.equal(M.batchLimit(5,1),0);
}
{ // 신화: 모든 공정 100점만 골든 별, 못 얻으면 별 없음, 일괄 제작 없음 (GR-02~04)
  const X=load('mastery.js').create({...B,weaponGrades:{...B.weaponGrades,99:'mythic'}},materials),r={id:99,slots:[{id:'iron'}]},s=fresh(99);
  assert.equal(X.stars(99,100,[{score:100},{score:99}]),0);assert.equal(X.stars(99,100,[{score:100},{score:100}]),1);
  let p=X.produce(s,r,['iron'],'direct',1,99);assert.ok(p.ok);assert.equal(p.stars,0);
  p=X.produce(s,r,['iron'],'direct',1,100);assert.ok(p.perfect);assert.equal(s.best[99],1);assert.equal(X.produce(s,r,['iron'],'batch',1).ok,false);
  assert.ok(X.sale(r,1).price>X.sale(recipes[9],5).price);
}
{ // 최고 별은 내려가지 않고, 일괄 제작은 최고 별로 나오며 별을 바꾸지 않는다 (M-01, B-01)
  const r=byName('은빛 창'),s=fresh(r.id);
  assert.equal(M.produce(s,r,items(r),'batch',1).ok,false);assert.equal(s.stock.mithril,99);
  let p=M.produce(s,r,items(r),'direct',1,90);assert.ok(p.batchOpened&&p.first);
  assert.equal(M.produce(s,r,items(r),'direct',1,10).stars,1);assert.equal(s.best[r.id],2);
  p=M.produce(s,r,items(r),'batch',5);assert.equal(p.stars,2);assert.equal(s.stock.mithril,99-7);assert.equal(s.best[r.id],2);
  assert.equal(M.produce(s,r,items(r),'batch',6).ok,false);assert.equal(M.produce(s,r,items(r),'direct',2,90).ok,false);
  s.stock.wood=1;assert.equal(M.maxBatch(s,r.id,items(r)),1);assert.equal(M.produce(s,r,items(r),'batch',2).ok,false);
}
{ // 도면: 없으면 못 만들고, 열린 무구의 도면만 배울 수 있다 (R-01, R-09)
  assert.deepEqual(B.starters.map(id=>recipes[id].n),['철단검']);
  const s=fresh(0),bow=byName('대나무 활'),spear=byName('은빛 창');
  assert.equal(M.produce(s,bow,items(bow),'direct',1,90).ok,false);
  assert.equal(C.learnBlueprint(s,spear),null);assert.ok(!C.findable(s,recipes).includes(spear));
  assert.ok(C.learnBlueprint(s,bow));assert.equal(C.learnBlueprint(s,bow),null);assert.ok(!C.findable(s,recipes).includes(bow));
  s.craftLevelXp=B.levels[1].xp;assert.ok(C.learnBlueprint(s,spear));
}
{ // 레벨: 같은 무구를 반복하지 않고 새 무구를 최고 별로 만들기만 해도 끝까지 오른다
  const s=fresh(0);
  for(let level=1;level<=C.max;level++){
    assert.ok(C.progress(s.craftLevelXp).level>=level,'레벨 '+level+'에서 막힘');
    for(const r of recipes.filter(r=>C.unlockLevel(r)===level)){
      if(!s.known.includes(r.id))assert.ok(C.learnBlueprint(s,r));
      C.awardProduction(s,M.produce(s,r,items(r),'direct',1,100));
    }
  }
  assert.equal(C.progress(s.craftLevelXp).level,8);assert.equal(C.progress(9999).percent,100);
  const r=recipes[0],before=s.craftLevelXp;C.awardProduction(s,M.produce(s,r,items(r),'batch',5));assert.equal(s.craftLevelXp-before,B.levelXp.craft);
}
{ // 판매 가격 = (모든 재료 판매 비용 + 등급 추가 비용) × 별 보너스 배율
  const price=n=>materials.find(m=>m.id===n).price,by=n=>{const r=byName(n);return M.sale(r,M.grade(r.id).maxStars)};
  assert.deepEqual(by('청강검'),{cost:30,bonus:30,rate:1.2,price:72});assert.deepEqual(by('용아대검'),{cost:220,bonus:200,rate:2,price:840});
  for(const r of recipes){const list=items(r),sum=list.reduce((n,id)=>n+price(id),0),max=M.grade(r.id).maxStars;
    for(let n=0;n<=max;n++){assert.equal(M.sale(r,n,list).price,Math.round((sum+B.price.grade[B.weaponGrades[r.id]])*B.price.star[n]),r.n);if(n)assert.ok(M.sale(r,n).price>M.sale(r,n-1).price)}
    assert.ok(M.sale(r,0).price>sum,r.n+': 재료값보다 싸다')}
  const r=byName('은빛 창'),s=fresh(r.id),p=M.produce(s,r,items(r),'direct',1,90),b=M.produce(s,r,items(r),'batch',3);
  assert.equal(p.price,126);assert.equal(b.totalPrice,378);assert.equal(s.weaponStock[0].price,126);
}
console.log('제작 규칙 검사 통과');
