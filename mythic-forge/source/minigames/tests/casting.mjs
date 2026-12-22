import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
let now=0;
const els=new Map();
const globals={active:true,finished:false,started:0,performance:{now:()=>now},
 clamp:(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),
 mean:a=>a.reduce((s,v)=>s+v,0)/a.length,
 say:()=>{},status:()=>{},finish:(score,metrics)=>{globals.result={score,metrics};globals.active=false},
 $:s=>{if(!els.has(s))els.set(s,{classList:{add(){},remove(){}}});return els.get(s)}};
vm.createContext(globals);vm.runInContext(fs.readFileSync('src/games/casting.js','utf8')+';globalThis.game=GAME;globalThis.state=GAME.reset();globalThis.band=castBand;globalThis.layout=castLayout;',globals);
const g=globals.game,s=globals.state;
assert.equal(globals.layout(4).length,4);assert.equal(new Set(globals.layout(4).map(m=>m.id)).size,4);
assert.equal(globals.layout(1,2)[0].capacity,150);
assert(g.startPour(0));now=1000;g.tick();g.stopPour();assert.equal(s.molds[0].amount,32);assert.equal(s.molds[1].amount,0);assert.equal(s.molds[2].amount,0);
assert(g.startPour(1));now=1500;g.stopPour();assert.equal(s.molds[1].amount,16);assert.equal(s.molds[0].amount,32);
g.startPour(2);now=8000;g.stopPour();assert.equal(s.molds[2].amount,120);g.complete();assert.equal(globals.result.metrics.success,'실패');
globals.active=true;globals.started=now;globals.state=g.reset();
for(let i=0;i<globals.state.molds.length;i++){let m=globals.state.molds[i],b=globals.band(g,m);g.startPour(i);now+=m.capacity*b.center/100/g.pourRate*1000;g.stopPour();}
g.complete();assert.equal(globals.result.metrics.success,'성공');assert.equal(globals.result.metrics.correctMolds,'3 / 3');assert.equal(globals.result.score,100);
console.log('Casting: multiple shapes, independent fill, volume scaling, overflow, all-mold success and failure passed.');
