import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const globals={clamp:(v,a=0,b=100)=>Math.max(a,Math.min(b,v))};vm.createContext(globals);
vm.runInContext(fs.readFileSync('src/games/sharpening.js','utf8')+';Object.assign(globalThis,{g:GAME,polishInside,polishPosition,polishBand,polishScore,polishEnd,polishWear,polishMove});',globals);
const {g,polishBand,polishScore,polishEnd,polishWear,polishMove,polishPosition}=globals;
const b=polishBand(g),near=(x,y)=>assert(Math.abs(x-y)<1e-7,`${x} ≈ ${y}`);
const center=s=>(s.lo+s.hi)/2,width=s=>s.hi-s.lo;
const c=g.centerRate,n=g.gapRate;
for(const side of ['left','right']){
 const dir=side==='left'?-1:1;
 for(const [cr,gr,mid,w] of [[.1,.15,2,77],[.2,.15,4,77],[.1,.25,2,75]]){
  const s=g.reset();s.side=side;polishWear(s,b,20,cr,gr);
  near(center(s),50+dir*mid);near(width(s),w);
 }
 const s=g.reset();s.side=side;polishWear(s,b,32,c,n);
 assert(side==='left'?(s.lo<10&&s.hi<90):(s.lo>10&&s.hi>90));
 // With equal abrasion on either face, the width reaches the target band at 42–58.
 const p=g.reset();p.side=side;polishWear(p,b,32/n,c,n);p.side=side==='left'?'right':'left';
 near(polishWear(p,b,1000,c,n),32/n);near(p.lo,42);near(p.hi,58);assert.equal(p.reason,'perfect');assert.equal(polishScore(p,b,35),100);
 assert.equal(polishWear(p,b,15,c,n),0);
 const one=g.reset();one.side=side;polishWear(one,b,1000,c,n);near(one.lo,one.hi);assert.equal(one.reason,'met');assert(polishScore(one,b,35)<100);
}
assert.equal(polishEnd({lo:42,hi:58},b),'perfect');assert.equal(polishEnd({lo:60,hi:60},b),'met');assert.equal(polishScore({lo:60,hi:60},b,35),94);
const drag=g.reset();polishMove(drag,b,{x:110,y:61},c,n,false);assert.equal(drag.hi,90);
polishMove(drag,b,{x:210,y:61},c,n,true);assert.equal(drag.hi,90); // horizontal motion does not abrade
polishMove(drag,b,{x:210,y:111},c,n,true);near(drag.hi,81.5);near(drag.lo,9);
polishMove(drag,b,{x:110,y:111},c,n,true);near(drag.hi,81.5);
polishMove(drag,b,{x:320,y:61},c,n,true);near(drag.hi,81.5);
polishMove(drag,b,{x:110,y:61},c,n,true);near(drag.hi,81.5); // re-entering does not abrade
polishMove(drag,b,{x:110,y:111},c,n,true);near(drag.hi,73);near(drag.lo,8);
const edge=polishPosition({x:-100,y:500});assert.equal(edge.x,108);assert.equal(edge.y,117);
assert(g.manualFinish);
for(let w=40;w<=98;w+=2){g.initialWidth=w;for(const cr of [0,.095,.5])for(const gr of [.01,.15,.5])for(const side of ['left','right']){
 const s=g.reset();s.side=side;
 polishWear(s,b,100000,cr,gr);assert(s.lo>=-1e-7&&s.hi<=100+1e-7&&s.lo<=s.hi);assert(['perfect','met'].includes(s.reason));
}}
console.log('Sharpening: independent center and gap rates, co-movement, drag interaction, precise perfect boundary, overlap and bounds passed.');
