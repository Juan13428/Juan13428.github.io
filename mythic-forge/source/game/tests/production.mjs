// node tests/production.mjs — 제작·품질·판매가·저장 이관 규칙 검사 (브라우저 필요 없음)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const M=(()=>{const m={exports:{}};new Function('module',fs.readFileSync(path.join(root,'src/workshop/mastery.js'),'utf8'))(m);return m.exports})();
const sword={id:1,cat:0,slots:[1,2,3]},items=['steel','wood','leather'];
const fresh=(xp=0)=>({stock:{steel:20,wood:20,leather:20},known:[1],best:{},masteryXp:{1:xp},craftCounts:{},lastDirect:{},weaponStock:[]});

{ // 직접 제작: 재료 1개씩, 점수에 따른 XP, 공정 점수 보존
  const s=fresh(),r=M.produce(s,sword,items,'direct',1,80,[{processId:'heating',score:80}]);
  assert.ok(r.ok);assert.deepEqual(s.stock,{steel:19,wood:19,leather:19});
  assert.equal(r.grade,4);assert.equal(r.gained,8);assert.equal(s.weaponStock[0].steps[0].score,80);
  assert.equal(r.price,40+4*30);
}
{ // 숙련도 1단계는 일괄 제작 불가, 재료도 그대로
  const s=fresh();assert.equal(M.produce(s,sword,items,'batch',2).ok,false);assert.equal(s.stock.steel,20);
}
{ // 일괄 품질은 마지막 직접 제작을 따르고, 일괄 제작이 그 기준을 바꾸지 않는다
  const s=fresh(20);
  M.produce(s,sword,items,'direct',1,95);
  let b=M.produce(s,sword,items,'batch',5);
  assert.equal(b.grade,5);assert.equal(b.gained,10);assert.equal(s.stock.steel,14);assert.deepEqual(s.lastDirect[1],{score:95,grade:5});
  M.produce(s,sword,items,'direct',1,40);
  assert.equal(M.produce(s,sword,items,'batch',1).grade,2);assert.equal(s.best[1],5);
}
{ // 3단계 보정은 직접 제작에 한 번만 들어가고 일괄에서 다시 더하지 않는다
  const s=fresh(60);assert.equal(M.produce(s,sword,items,'direct',1,60).score,80);assert.equal(M.produce(s,sword,items,'batch',1).score,80);
}
{ // 직접 제작 기록이 없으면 V0.3 고정 점수, 재고 초과와 6개 이상은 거절
  const s=fresh(20);assert.equal(M.batchBasis(s,1,2).score,56);
  assert.equal(M.produce(s,sword,items,'batch',6).ok,false);s.stock.wood=1;assert.equal(M.produce(s,sword,items,'batch',2).ok,false);assert.equal(s.stock.steel,20);
}
{ // V0.3 저장 이관: 돈·재고·숙련도 보존
  const m=M.migrate({schemaVersion:3,stock:{steel:3},known:[1],masteryXp:{1:44},craftCounts:{1:6},coins:777,weaponStock:[{id:1,recipe:1,grade:3,price:130}]},{stock:{},known:[],coins:0});
  assert.equal(m.coins,777);assert.equal(m.masteryXp[1],44);assert.equal(m.stock.steel,3);assert.equal(m.weaponStock.length,1);assert.equal(m.schemaVersion,4);assert.deepEqual(m.lastDirect,{});
  const again=M.migrate({...m,lastDirect:{1:{score:90,grade:5}}},{});assert.equal(again.masteryXp[1],44);assert.equal(again.lastDirect[1].grade,5);
}
console.log('제작 규칙 검사 통과');
