import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const dom=new Map(),classes=new Set(),messages=[];
const wrap={classList:{add:k=>classes.add(k),toggle(k,on){on?classes.add(k):classes.delete(k)}},handlers:{},getBoundingClientRect:()=>({left:0,top:0,width:320,height:180}),setAttribute(){},addEventListener(type,fn){this.handlers[type]=fn},setPointerCapture(){},hasPointerCapture:()=>false};
dom.set('#sceneWrap',wrap);
const globals={active:true,finished:false,elapsed:0,clamp:(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),mean:a=>a.reduce((s,v)=>s+v,0)/a.length,say:m=>messages.push(m),status:()=>{},simpleMeter:()=>{},P:(x,y)=>[x+160,y+80],$:s=>{if(!dom.has(s))dom.set(s,{style:{},textContent:''});return dom.get(s)},AbortController,sceneButton:()=>({}),finish:(score,metrics)=>{globals.result={score,metrics};globals.active=false}};
vm.createContext(globals);vm.runInContext(fs.readFileSync('src/games/sawing.js','utf8')+';Object.assign(globalThis,{g:GAME,state:GAME.reset(),sawSplit,sawTarget,sawPrecision,sawArea,sawPointIn,sawSnap,sawEdge,sawShapeMatch,sawFrame,SAW_STROKE_TIME,SAW_STROKE_GAP});',globals);
const g=globals.g,st=()=>globals.state,reset=(mode=2)=>{globals.active=true;globals.elapsed=0;g.targetBend=mode;g.strokeSpeed=1;globals.state=g.reset();g.controls();return st()};
const asArray=Array.from;
const clone=v=>JSON.parse(JSON.stringify(v));
function advance(now){globals.elapsed=now;g.tick(0,now);}
function finishCut(){assert(st().cutPending);advance(st().cutPending.end);assert.equal(st().cutPending,null);}

assert.deepEqual(asArray(globals.sawSnap([200,200],5)),[82,48]);
// Both ends use the boundary, even if a raw click is well inside or far outside.
reset();
assert(globals.sawEdge(g.point({x:160,y:80}).point));assert(globals.sawEdge(g.point({x:319,y:179}).point));
g.selectPoint([0,0]);assert(globals.sawEdge(st().first));assert(g.erase());assert.equal(st().first,null);
const left=st().target.paths[0],right=st().target.paths[1];
const pieces=globals.sawSplit(left);assert.equal(pieces.length,2);assert.equal(globals.sawArea(pieces[0].poly)+globals.sawArea(pieces[1].poly),164*96);
// Cancel a bent path without changing the workpiece.
g.selectPoint(left[0]);g.selectPoint(left[1]);assert.equal(st().partial.length,2);assert.equal(st().cuts,0);assert.equal(st().cutFx.length,0);advance(2);assert.equal(st().cutFx.length,0);assert(!st().cutPending);assert.equal(g.living().length,1);
let prevented=false;wrap.handlers.contextmenu({preventDefault(){prevented=true}});
assert(prevented);assert.equal(st().partial,null);assert.equal(st().first,null);assert.equal(st().selected,null);assert.equal(st().cuts,0);assert.equal(st().cutFx.length,0);
for(const path of [left,right]){
 const piece=g.living()[0];g.selectPoint(path[0],piece.id);g.selectPoint(path[1]);assert.equal(st().partial.length,2);assert.equal(st().first,null);
 // Third point is projected to a boundary, with no fourth click required.
 assert(globals.sawEdge(g.point({x:path[2][0]+160,y:path[2][1]+80-5}).point,piece.poly));
 // No stroke plays before the third point; waiting or confirming instantly has the same start.
 assert.equal(st().cutFx.length,0);advance(globals.elapsed+.2);const confirmedAt=globals.elapsed;
 assert(g.selectPoint([path[2][0],path[2][1]-5]));assert.equal(st().partial,null);assert.equal(g.living().length,1);assert(st().cutPending);
 assert.equal(st().cutFx.length,2);const first=st().cutFx[0];assert.equal(first.at,confirmedAt);assert.deepEqual(clone(first.a),clone(path[0]));assert.deepEqual(clone(first.b),clone(path[1]));advance(first.at+.2);const firstFrame=globals.sawFrame(st().cutFx,globals.elapsed);assert.equal(firstFrame.index,0);assert(firstFrame.progress>0&&firstFrame.progress<1);
 const second=st().cutFx[1];assert.deepEqual(clone(second.a),clone(path[2]));assert.deepEqual(clone(second.b),clone(path[1]));assert(second.at>=first.end);
 assert(!g.selectPoint(path[0]));assert(!g.discard(piece.id));assert(classes.has('saw-cutting'));assert(!classes.has('saw-discard'));
 advance(second.at+.3);const frame=globals.sawFrame(st().cutFx,globals.elapsed);assert.equal(frame.index,1);assert(Math.abs(frame.progress-.5)<1e-7);assert.deepEqual(clone(frame.point.map(Math.round)),clone(path[2].map((x,i)=>Math.round((x+path[1][i])/2))));
 assert.equal(g.living().length,1);finishCut();assert.equal(g.living().length,2);assert(!classes.has('saw-cutting'));
 assert(classes.has('saw-discard'));assert(!g.canSaw());assert.equal(g.point({x:160,y:80}),null);assert(!g.selectPoint(path[0]));assert(!g.cut(path));assert.equal(st().first,null);
 const waste=g.living().find(p=>globals.sawPointIn([path===left?-80:80,0],p.poly));assert(g.discard(waste.id));assert(globals.active);assert(g.canSaw());assert(!classes.has('saw-discard'));assert(!g.discard(g.living()[0].id));
}
assert.equal(st().cuts,2);assert.equal(st().discarded,2);assert.equal(g.living().length,1);g.complete();assert.equal(globals.result.score,100);assert.equal(globals.result.metrics.segments,4);
// Straight path requires exactly two clicks, and a second point near edge snaps.
reset(0);const a=st().target.path;g.selectPoint(a[0]);g.selectPoint([a[1][0],a[1][1]-3]);assert.equal(st().cutFx.length,1);assert.deepEqual(clone(st().cutFx[0].a),clone(a[0]));assert.deepEqual(clone(st().cutFx[0].b),clone(a[1]));finishCut();assert.equal(g.living().length,2);assert.equal(st().segments,1);
g.complete();assert(globals.result.score<=35);
// Same boundary line does not cut; coincident endpoints are rejected.
reset(0);g.selectPoint([-50,-48]);assert(!g.selectPoint([-20,-48]));assert.equal(g.living().length,1);assert.equal(st().cuts,0);assert(g.erase());
g.selectPoint(a[0]);assert(!g.selectPoint(a[0]));g.erase();
// Verify actual pointer event sequence, including aborted discard and no sawing in discard mode.
function ev(x,y,button=0){return{clientX:x,clientY:y,pointerId:1,pointerType:'mouse',button,target:{closest:()=>null},preventDefault(){}}}
const click=(x,y)=>{wrap.handlers.pointerdown(ev(x,y));wrap.handlers.pointerup(ev(x,y))};
click(a[0][0]+160,a[0][1]+80);click(a[1][0]+160,a[1][1]+80);assert.equal(g.living().length,1);finishCut();assert.equal(g.living().length,2);assert(classes.has('saw-discard'));
click(200,70);assert.equal(st().first,null);assert.equal(st().cuts,1);
wrap.handlers.pointerdown(ev(230,80));wrap.handlers.pointermove(ev(220,100));assert(classes.has('saw-dragging'));wrap.handlers.pointerup(ev(220,100));assert.equal(g.living().length,2);assert(!classes.has('saw-dragging'));
wrap.handlers.pointerdown(ev(230,80));wrap.handlers.pointermove(ev(110,160));assert(classes.has('saw-dragging'));wrap.handlers.pointerup(ev(110,160));assert.equal(g.living().length,1);assert(!classes.has('saw-discard'));assert(!classes.has('saw-dragging'));
assert.equal(st().discarded,1);click(100,60);assert(st().first);assert(globals.sawEdge(st().first,g.living()[0].poly));wrap.handlers.contextmenu({preventDefault(){}});assert.equal(st().first,null);assert.equal(st().cuts,1);
g.complete();assert.equal(globals.result.score,100);
reset(0);g.selectPoint(a[0]);g.selectPoint(a[1]);finishCut();const keep=g.living().find(p=>globals.sawPointIn([-80,0],p.poly));g.discard(keep.id);g.complete();assert(globals.result.score<50);
// Even a long wait after point 2 must leave the board untouched until point 3.
reset(1);const bent=st().target.path;g.selectPoint(bent[0]);g.selectPoint(bent[1]);advance(1.5);assert.equal(globals.sawFrame(st().cutFx,globals.elapsed),null);assert.equal(g.living().length,1);g.selectPoint(bent[2]);assert.equal(st().cutFx[0].at,1.5);assert(Math.abs(st().cutFx[1].at-2.2)<1e-7);assert.deepEqual(clone(st().cutFx[1].a.map(Math.round)),clone(bent[2]));assert.deepEqual(clone(st().cutFx[1].b),clone(bent[1]));finishCut();assert.equal(g.living().length,2);
// Test speed multiplier, mid-stroke retiming and fixed gap, including the second stroke.
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} ≈ ${b}`);
for(const speed of [.25,1,2,3]){
 reset(1);g.strokeSpeed=speed;const path=st().target.path;
 g.selectPoint(path[0]);g.selectPoint(path[1]);assert.equal(st().cutFx.length,0);g.selectPoint(path[2]);
 near(st().cutFx[0].end-st().cutFx[0].at,.6/speed);near(st().cutFx[1].end-st().cutFx[1].at,.6/speed);near(st().cutFx[1].at-st().cutFx[0].end,.1);finishCut();
}
reset(1);g.strokeSpeed=1;const path=st().target.path;g.selectPoint(path[0]);g.selectPoint(path[1]);g.selectPoint(path[2]);advance(.3);
const before=globals.sawFrame(st().cutFx,globals.elapsed);near(before.progress,.5);
g.strokeSpeed=2;g.onTune('strokeSpeed',{strokeSpeed:1});const faster=globals.sawFrame(st().cutFx,globals.elapsed);near(faster.progress,.5);near(faster.point[0],before.point[0]);near(faster.point[1],before.point[1]);near(st().cutFx[0].end,.45);near(st().cutFx[1].at,.55);near(st().cutPending.end,.85);
advance(.5);assert.equal(globals.sawFrame(st().cutFx,globals.elapsed),null);g.strokeSpeed=.5;g.onTune('strokeSpeed',{strokeSpeed:2});near(st().cutFx[1].at,.55);near(st().cutPending.end,1.75);
advance(.85);const secondBefore=globals.sawFrame(st().cutFx,globals.elapsed);assert.equal(secondBefore.index,1);near(secondBefore.progress,.25);
g.strokeSpeed=3;g.onTune('strokeSpeed',{strokeSpeed:.5});const secondAfter=globals.sawFrame(st().cutFx,globals.elapsed);near(secondAfter.progress,.25);near(secondAfter.point[0],secondBefore.point[0]);near(secondAfter.point[1],secondBefore.point[1]);near(st().cutPending.end,1.0);assert.equal(g.living().length,1);finishCut();assert.equal(g.living().length,2);
console.log('Sawing: no animation before third point, directed sequence, adjustable speed/live retiming, delayed split, phase-aware snap, 2/3-point cuts, right-click cancel, mandatory discard and hand cursor, failed drop, last piece preservation, repeated cuts and score passed.');
