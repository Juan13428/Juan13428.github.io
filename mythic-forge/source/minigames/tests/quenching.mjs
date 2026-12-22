import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
let now=0,result=null;const mock={classList:{remove(){}}};const globals={clamp:(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),performance:{now:()=>now},round:v=>Math.round(v*10)/10,say(){},active:true,finished:false,$:()=>mock,placeSceneButton(){},finish(score,metrics){result={score,metrics};globals.active=false}};
vm.createContext(globals);vm.runInContext(fs.readFileSync('src/games/quenching.js','utf8')+';Object.assign(globalThis,{g:GAME,quenchStep,quenchScore,quenchInBand,quenchInBath,quenchPosition});',globals);
const {g,quenchStep,quenchScore,quenchInBand,quenchInBath}=globals;const s=g.reset();quenchStep(s,g,2);assert.equal(s.temp,92);assert.equal(quenchScore(s,g),0);
s.dipped=s.immersed=true;quenchStep(s,g,(92-34)/30);assert(Math.abs(s.temp-34)<1e-8);assert.equal(quenchScore(s,g),100);
for(const temp of [28,40]){s.temp=temp;assert(quenchInBand(s));assert.equal(quenchScore(s,g),100)}
assert(!quenchInBath({x:150,y:80}));assert(quenchInBath({x:222,y:87}));assert(!quenchInBath({x:295,y:87}));
globals.state=g.reset();g.move({x:222,y:87});assert.equal(globals.state.pos.x,85);g.pickup();g.move({x:222,y:67});assert(!globals.state.immersed);assert(quenchInBath(globals.state.pos));now=1000;g.tick(.1);assert.equal(globals.state.temp,92);
assert(g.dip());now=2000;g.coolRate=20;g.onTune('coolRate',{coolRate:30});assert.equal(globals.state.temp,62);now=2800;g.tick(.1);assert(globals.state.steam.length>0);assert.equal(globals.state.temp,46);
now=3400;g.lift();assert.equal(result.score,100);assert.equal(result.metrics.final,34);assert(!globals.state.immersed);
globals.active=true;globals.state=g.reset();g.pickup();g.move({x:222,y:87});g.dip();now=3500;g.lift();assert.equal(result.metrics.success,'냉각 부족');
globals.active=true;globals.state=g.reset();g.pickup();g.move({x:222,y:87});g.dip();now=14000;g.tick(.1);assert.equal(globals.state.temp,0);assert(globals.active);g.lift();assert.equal(result.metrics.success,'과냉각');
console.log('Quenching: click-to-pickup, water-hover stays hot, hold immersion, release scoring, steam, live cooling rate, overcooling passed.');
