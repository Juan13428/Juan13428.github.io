// node tests/exploration.mjs — 동굴 지도, 저주, 상자, 귀환 정산, 슬라임 우리 규칙 검사 (브라우저 필요 없음)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),src=(...p)=>fs.readFileSync(path.join(root,'src',...p),'utf8');
const load=f=>{const m={exports:{}};new Function('module',src('cave',f))(m);return m.exports};
const X=JSON.parse(src('data','exploration.json')),V=load('rules.js').create(X),Map_=load('map.js');
const matIds=[...src('workshop','game.js').matchAll(/^\{id:'(\w+)',name:/gm)].map(m=>m[1]);
const state=()=>({stock:Object.fromEntries(matIds.map(id=>[id,0])),coins:0,day:1,lampLevel:1,slimes:[],nextSlimeId:1});
const run=o=>({escaped:true,bag:{},coins:0,slimes:[],actions:9,...o});

{ // 데이터: 재료 ID가 공방과 같고, 16가지 재료를 모두 동굴에서 구할 수 있다
  const found=new Set([X.lamp.refillMaterial]);
  for(const z of X.zones){[...z.ores,...z.trees,...z.rare].forEach(id=>found.add(id));z.slimes.forEach(k=>X.slimes[k].drops.forEach(id=>found.add(id)))}
  for(const id of found)assert.ok(matIds.includes(id),id);assert.deepEqual(matIds.filter(id=>!found.has(id)),[]);
  for(const l of X.lamp.levels)for(const id of Object.keys(l.cost))assert.ok(matIds.includes(id));
  assert.equal(X.zones.reduce((n,z)=>n+z.floors,0),X.map.floors);
}
{ // 지도 300개: 입구에서 모든 물건과 출구까지 가고, 거기서 다시 입구로 돌아올 수 있다
  for(let seed=1;seed<=300;seed++){
    const M=Map_.build(X,seed),R=(x,y)=>M.at(x,y)===1,free=(x,y)=>!R(x,y)&&!R(x,y-1)&&y>0,stand=(x,y)=>free(x,y)&&(R(x,y+1)||M.at(x,y+1)===2||M.isLadder(x,y)||M.isLadder(x,y+1));
    const id=(x,y)=>y*M.W+x,edges=(x,y)=>{const o=[];
      for(const d of[-1,1]){if(free(x+d,y))o.push([x+d,y]);if(!R(x,y-2)&&free(x+d,y-1))o.push([x+d,y-1])}
      if(M.isLadder(x,y)&&free(x,y-1))o.push([x,y-1]);if(M.isLadder(x,y+1)||M.at(x,y+1)===2)if(free(x,y+1))o.push([x,y+1]);
      for(let k=1,ok=true;k<=4&&ok;k++){if(R(x,y-k-1)){ok=false;break}for(const d of[-1,0,1])if(M.at(x+d,y-k+1)===2&&free(x+d,y-k))o.push([x+d,y-k])}
      return o.map(([a,b])=>{while(!stand(a,b)&&b<M.H-1)b++;return [a,b]})};
    const start=[M.start,M.base[0]-1],all=new Map(),back=new Map();
    for(const q=[start];q.length;){const[x,y]=q.pop();if(all.has(id(x,y)))continue;const e=edges(x,y);all.set(id(x,y),e);for(const n of e){const k=id(...n);if(!back.has(k))back.set(k,[]);back.get(k).push(id(x,y));q.push(n)}}
    const home=new Set();for(const q=[id(...start)];q.length;){const k=q.pop();if(home.has(k))continue;home.add(k);q.push(...(back.get(k)||[]))}
    for(const o of [...M.objects,...M.slimes]){const k=id(o.x,o.y-1);assert.ok(all.has(k),`seed ${seed}: ${o.type||o.kind} ${o.floor}층에 갈 수 없음`);assert.ok(home.has(k),`seed ${seed}: ${o.type||o.kind} ${o.floor}층에서 돌아올 수 없음`)}
    assert.equal(M.objects.filter(o=>o.type==='exit').length,2);assert.ok(M.objects.filter(o=>o.type==='chest').length>=5,'상자 수 '+seed);
    for(const t of['ore','tree'])assert.ok(M.objects.filter(o=>o.type===t).length>=8,t+seed);assert.ok(M.slimes.length>=14);
  }
}
{ // 저주: 깊을수록 빨리 쌓이고, 등불 단계가 높을수록 깊은 곳을 버틴다
  let prev=-1;for(let d=0;d<=1;d+=.1){assert.ok(V.curseRate(d)>prev);prev=V.curseRate(d);assert.ok(V.curseRate(d,V.lamp(1).purify)<V.curseRate(d))}
  assert.ok(V.touchCurse(1)>V.touchCurse(0));assert.ok(V.curseRate(0,V.lamp(1).purify)<0);assert.ok(V.curseRate(1,V.lamp(1).purify)>0);assert.ok(V.curseRate(1,V.lamp(3).purify)<=0);
  const s=state();assert.equal(V.upgradeLamp(s),false);Object.keys(s.stock).forEach(id=>s.stock[id]=99);assert.ok(V.upgradeLamp(s)&&V.upgradeLamp(s));assert.equal(s.lampLevel,3);assert.equal(V.upgradeLamp(s),false);
}
{ // 상자: 첫 상자는 후보가 있으면 꼭 도면, 후보가 없으면 재료
  const rng=Map_.random(7),c=[{id:3},{id:4}];
  for(let i=0;i<50;i++){assert.ok(c.includes(V.openChest({zone:0,candidates:c,opened:0,rng}).blueprint));const m=V.openChest({zone:2,candidates:[],opened:0,rng});assert.equal(m.blueprint,null);assert.equal(Object.values(m.materials).reduce((a,b)=>a+b),X.chest.materials)}
}
{ // 귀환: 탈출하면 전부, 쓰러지면 재료 절반. 돈과 슬라임은 남는다
  let s=state(),r=V.settle(s,run({bag:{iron:5,wood:1},coins:20}));assert.equal(s.stock.iron,5);assert.equal(s.coins,20);assert.deepEqual(r.lost,{});assert.equal(s.day,2);
  s=state();r=V.settle(s,run({escaped:false,bag:{iron:5,wood:1},coins:20,slimes:[{kind:'moss',drop:'slime'}]}));assert.equal(s.stock.iron,2);assert.equal(s.stock.wood,0);assert.deepEqual(r.lost,{iron:3,wood:1});assert.equal(s.slimes.length,1);assert.equal(s.coins,20);
}
{ // 크기: 곡괭이는 모두에게, 그물은 소형과 굳은 중형에게만 통한다. 소형은 도망만, 대형은 도망가지 않는다
  const ids=Object.keys(X.sizes);assert.deepEqual(ids,['small','medium','large']);
  assert.deepEqual(ids.map(z=>V.netResult(z,false)),['catch','tear','none']);assert.deepEqual(ids.map(z=>V.netResult(z,true)),['catch','catch','none']);
  assert.deepEqual(X.sizes.small.tempers,['flee']);assert.deepEqual(X.sizes.medium.tempers,['flee','attack']);assert.deepEqual(X.sizes.large.tempers,['attack','patrol']);
  const seen=new Set();for(let seed=1;seed<=30;seed++)for(const s of Map_.build(X,seed).slimes){seen.add(s.size+s.temper);assert.ok(X.sizes[s.size].tempers.includes(s.temper)&&s.hp>=1)}assert.equal(seen.size,5);
}
{ // 우리: 크기대로 하루 1·2·3개, 사흘치까지, 자리 4개. 바로 나온 탐험은 하루로 세지 않는다 (S-04)
  const s=state(),one=size=>({kind:'dragon',drop:'fang',size});
  V.settle(s,run({slimes:['small','medium','large',undefined,'large'].map(one)}));assert.equal(V.placed(s).length,X.farm.slots);assert.ok(s.slimes.every(x=>x.ready===0));
  V.settle(s,run({actions:0}));assert.ok(s.slimes.every(x=>x.ready===0));
  V.settle(s,run());assert.deepEqual(V.harvest(s),{fang:8});assert.equal(s.stock.fang,8);assert.deepEqual(V.harvest(s),{});
  for(let i=0;i<9;i++)V.settle(s,run());assert.deepEqual(s.slimes.map(x=>x.ready),[3,6,9,6,0]);
  assert.equal(V.setPlaced(s,s.slimes[4].id,true),false);assert.ok(V.setPlaced(s,s.slimes[0].id,false));assert.ok(V.setPlaced(s,s.slimes[4].id,true));assert.ok(V.release(s,s.slimes[0].id));assert.equal(s.slimes.length,4);
  const old=state();old.slimes=[{id:1,kind:'moss',drop:'slime',ready:3,placed:true}];V.passDay(old);assert.equal(old.slimes[0].ready,5);
}
console.log('탐험 규칙 검사 통과');
