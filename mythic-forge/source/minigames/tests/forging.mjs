import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
let now=0,result=null;
const els=new Map();
const globals={active:true,finished:false,elapsed:0,started:0,performance:{now:()=>now},clamp:(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),say(){},simpleMeter(){},status(){},finish(score,metrics){result={score,metrics};globals.active=false},placeSceneButton(){},$:s=>{if(!els.has(s))els.set(s,{children:[],style:{setProperty(){}},classList:{toggle(){}}});return els.get(s)}};
vm.createContext(globals);
vm.runInContext(fs.readFileSync('src/games/forging.js','utf8')+';Object.assign(globalThis,{g:GAME,forgeScore,forgeShape,forgeTarget,forgeContains,forgeEdgeDistance,forgeAdvance});',globals);
const {g,forgeScore,forgeShape,forgeTarget,forgeContains,forgeEdgeDistance,forgeAdvance}=globals;
g.ui=()=>{};
let seed=1337;const rng=()=>((seed=(seed*1664525+1013904223)>>>0)/2**32);
for(let progress=0;progress<=1.0001;progress+=.05){let prev=null;for(let i=0;i<30;i++){const p=forgeTarget(progress,prev,rng),shape=forgeShape(progress);assert(forgeContains(p,shape));assert(forgeEdgeDistance(p,shape)>=5-1e-8);if(prev)assert(Math.hypot(p.x-prev.x,p.y-prev.y)>=22-1e-8);prev=p;}}
const span=poly=>Math.max(...poly.map(p=>p[0]))-Math.min(...poly.map(p=>p[0]));
assert(span(forgeShape(0))<span(forgeShape(.5)));assert(span(forgeShape(.5))<span(forgeShape(1)));
for(let p=42;p<=58;p+=.25)assert.equal(forgeScore(p,8),100);assert(forgeScore(41.99,8)<100);assert(forgeScore(58.01,8)<100);
globals.state=g.reset();
forgeAdvance(globals.state,g.pinSpeed/2,g.pinSpeed);assert.equal(globals.state.marker,50);
forgeAdvance(globals.state,g.pinSpeed,g.pinSpeed);assert.equal(globals.state.marker,100);
forgeAdvance(globals.state,g.pinSpeed*1.5,g.pinSpeed);assert(Math.abs(globals.state.marker-50)<1e-7);
globals.state=g.reset();const s=globals.state;
for(let i=0;i<g.hitCount;i++){const at=(i+.5)*g.pinSpeed;now=at*1000;const old=s.target;g.strike(at);assert.equal(s.hits.length,i+1);assert.equal(s.hits[i].score,100);assert(forgeContains(old,forgeShape(i/g.hitCount)));if(i+1<g.hitCount){assert(forgeContains(s.target,forgeShape((i+1)/g.hitCount)));assert(Math.hypot(s.target.x-old.x,s.target.y-old.y)>=22-1e-8);g.strike(at+.02);assert.equal(s.hits.length,i+1);}}
assert.equal(result.score,100);assert.equal(result.metrics.form,'100%');assert.equal(result.metrics.accurateHits,8);
globals.active=true;globals.state=g.reset();g.strike(g.pinSpeed);assert.equal(globals.state.hits[0].score,0);assert.equal(globals.state.hits.length,1);g.timeout();assert.equal(result.score,0);assert.equal(result.metrics.misses,7);assert.equal(result.metrics.form,'13%');
globals.active=true;globals.state=g.reset();g.strike(g.limit+.1);assert.equal(result.metrics.reason,'제한시간 종료');assert.equal(result.metrics.hits,0);
globals.active=true;g.hitCount=12;globals.state=g.reset();assert.equal(globals.state.notes.length,12);
console.log('Forging: random in-shape targets, target separation, silhouette interpolation, perfect windows, bounce, hit cooldown, score and time limit passed.');
