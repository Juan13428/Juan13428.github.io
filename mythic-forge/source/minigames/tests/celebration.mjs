import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const nodes=new Map(),element=()=>({hidden:true,checked:false,textContent:'',style:{setProperty(){}},classList:{add(){},remove(){}}});
const $=id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)};
let calls=0;
const ctx=new Proxy({}, {get:(obj,key)=>obj[key]??(key==='createRadialGradient'?()=>({addColorStop(){}}):()=>{calls++})});
const globals={$,ctx,poly(){calls++},P:(x,y)=>[x+160,y+80],FORGE_POS:[-40,0,40],TAN_OUTLINE:[[0,0],[10,0],[10,10]],status(){},say(){},performance:{now:()=>0},matchMedia:()=>({matches:false})};
vm.createContext(globals);
vm.runInContext(fs.readFileSync('src/celebration.js','utf8')+';Object.assign(globalThis,{processSuccess,beginSuccessFx,drawSuccessFx,resetSuccessFx});',globals);
const {processSuccess,beginSuccessFx,drawSuccessFx,resetSuccessFx}=globals;
const cases=[
 [{id:'heating',holdSeconds:2},{good:2},{},100],
 [{id:'forging'},{hits:[{},{}],notes:[{},{}],lastPoint:1},{},95],
 [{id:'casting'},{molds:[{cx:-30,w:45,path:[[-1,-1],[1,-1],[1,1]]},{cx:30,w:45,path:[[-1,-1],[1,-1],[1,1]]}]},{success:'성공'},100],
 [{id:'sawing'},{pieces:[{removed:false,poly:[[-5,-5],[5,-5],[5,5]]}]},{cuts:2,discard:1,shape:80},85],
 [{id:'tanning'},{stats:{damage:0}},{},90],
 [{id:'sharpening'},{reason:'perfect',pos:{x:160,y:84}},{},100],
 [{id:'grinding'},{},{success:'성공'},100],
 [{id:'quenching'},{},{success:'성공'},100],
 [{id:'gemcutting'},{},{success:'성공'},100]
];
for(const [g,s,metrics,rawScore] of cases){
 const r={status:'completed',rawScore,metrics};
 assert(processSuccess(g,s,r),g.id);
 assert(!processSuccess(g,s,{...r,status:'cancelled'}),g.id);
 assert(beginSuccessFx(g,s,r,0),g.id);
 assert.equal($('#successOverlay').hidden,false);assert.equal($('#successScore').textContent,rawScore+'점');
 const before=calls;drawSuccessFx(200,s);drawSuccessFx(1000,s);assert(calls>before,g.id);
 drawSuccessFx(2600,s);assert.equal($('#successOverlay').hidden,true);
}
const result=(metrics={},rawScore=100)=>({status:'completed',rawScore,metrics});
assert(!processSuccess({id:'heating',holdSeconds:2},{good:1},result()));
assert(!processSuccess({id:'forging'},{hits:[{}],notes:[{},{}]},result()));
assert(!processSuccess({id:'casting'},{},result({success:'실패'})));
assert(!processSuccess({id:'sawing'},{},result({cuts:1,discard:0,shape:100})));
assert(!processSuccess({id:'tanning'},{stats:{damage:1}},result()));
assert(!processSuccess({id:'sharpening'},{reason:'met'},result({},90)));
assert(!processSuccess({id:'grinding'},{},result({success:'미달'},99)));
assert(!processSuccess({id:'quenching'},{},result({success:'과냉각'},80)));
assert(!processSuccess({id:'gemcutting'},{},result({success:'미달'},79)));
globals.matchMedia=()=>({matches:true});
const [g,s,m,rawScore]=cases[0];beginSuccessFx(g,s,result(m,rawScore),0);const before=calls;drawSuccessFx(500,s);assert.equal(calls,before);resetSuccessFx();assert.equal($('#successOverlay').hidden,true);
console.log('Celebration: 9 success rules, distinct canvas effects, failure/cancellation, expiry, reset and reduced motion passed.');
