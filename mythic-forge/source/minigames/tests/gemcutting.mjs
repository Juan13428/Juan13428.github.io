import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const globals={clamp:(v,a=0,b=100)=>Math.max(a,Math.min(b,v))};
vm.createContext(globals);
vm.runInContext(fs.readFileSync('src/games/gemcutting.js','utf8')+';Object.assign(globalThis,{g:GAME,gemNormal,gemRaw,gemClip,gemArea,gemGoal,gemGesture,gemApply,gemAverage,gemScale,gemRotate,gemDot});',globals);
const {g,gemNormal,gemArea,gemGoal,gemGesture,gemApply,gemAverage,gemScale,gemRotate,gemDot}=globals;
for(let n=4;n<=8;n++){
 g.faceCount=n;const s=g.reset();assert.equal(s.count,n);assert.equal(s.poly.length,2*n);
 assert.equal(gemApply(s,g,{x:0,y:0}),null);assert.equal(s.cuts.length,0);
 for(let i=0;i<n;i++){
  const q=gemNormal(i,n),v=gemScale(q,-s.depth),area=gemArea(s.poly),cut=gemApply(s,g,v);
  assert.equal(cut.score,100);assert.equal(cut.perfect,true);assert(gemArea(s.poly)<area);assert(s.poly.every(p=>gemDot(p,cut.n)<=cut.d+1e-6));assert(gemArea(s.poly)>0);
 }
 assert.equal(gemAverage(s),100);assert.equal(s.cuts.length,n);assert(Math.abs(gemArea(s.poly)-gemArea(gemGoal(n,s.depth)))<1e-6);
 assert.equal(gemApply(s,g,{x:1,y:20}),null);
}
g.faceCount=6;const s=g.reset(),normal=gemNormal(0,s.count);
const gesture=(angle,len)=>gemScale(gemRotate(normal,angle*Math.PI/180),-len);
for(const angle of [-g.angleTol,0,g.angleTol])for(const depth of [s.depth-g.depthTol,s.depth,s.depth+g.depthTol])assert.equal(gemGesture(gesture(angle,depth),0,s,g).score,100);
assert(gemGesture(gesture(13,s.depth),0,s,g).score<100);assert(gemGesture(gesture(0,s.depth+5),0,s,g).score<100);
const shallow=gemGesture(gesture(0,5),0,s,g),deep=gemGesture(gesture(0,85),0,s,g);assert(shallow.score<100);assert(deep.score<100);
const a=gemArea(s.poly),out=gemApply(s,g,gemScale(normal,30));assert.equal(out.score,0);assert(!out.valid);assert.equal(gemArea(s.poly),a);
const invalidAngle=gemGesture(gesture(65,s.depth),0,g.reset(),g);assert(invalidAngle.score<100);assert(!!invalidAngle.valid);
const next=gemNormal(1,s.count);gemApply(s,g,gemScale(next,-s.depth));assert.equal(s.cuts.length,2);assert.equal(gemAverage(s),17);
console.log('Gem cutting: 4–8 faces, exact geometry, inclusive accuracy boundaries, bad depth/angle, outward and canceled cuts, average passed.');
