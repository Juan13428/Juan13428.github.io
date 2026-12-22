// 공방 화면과 V1.7 공정 사이의 연결부.
// 공정은 점수만 돌려주고 재고·돈·숙련도는 건드리지 않는다. file://에서도 동작하도록 postMessage만 쓴다.
const PlayBridge=(()=>{
 let g=null,step=null,token=null,current=null;
 const TIPS={
  heating:g=>'지금 설정에서는 온도가 '+Math.max(0,g.low-g.gain)+'~'+Math.max(0,g.high-g.gain)+'일 때 밟으면 초록 구간으로 들어가.',
  forging:()=>'핀이 가운데 초록 구간을 지날 때 빛나는 점을 클릭해.',
  quenching:g=>'한 번 클릭해 집고, 물 위에서 꾹 눌러. 온도가 '+g.targetLow+'~'+g.targetHigh+'이 되면 손을 떼.',
  sharpening:()=>'누른 채 위아래로 문지르고, 한쪽으로 치우치면 우클릭으로 면을 바꿔.'
 };
 const send=(type,data={})=>{if(parent!==window)parent.postMessage({source:'mythicforge-process',type,token,...data},'*');};
 const params=()=>Object.fromEntries(ForgeData.spec(g.id).fields.map(f=>[f.key,g[f.key]]));
 const changes=()=>Object.fromEntries(Object.entries(params()).filter(([k,v])=>v!==current.base[k]));
 const phase=v=>{document.body.dataset.phase=v;};
 function note(){const tuned=Object.keys(changes()).length;$('#profileNote').textContent=tuned?'바꾼 값 '+tuned+'개가 다음 제작에도 유지돼.':'기본값을 쓰고 있어.';const tip=TIPS[g.id];$('#tip').textContent=tip?tip(g):'';}
 function attach(next){
  current=next;g.profileGeometry=ForgeData.copy(next.shape.geometry);g.profileMaterial=next.material;g.profileSlots=next.shape.slots;
  g.material=next.material.id;g.materialName=next.material.name+' · '+next.shape.name;
  Object.assign(g,next.params);g.applyGeometry?.(g.profileGeometry);state=g.reset();g.tuneSync?.();g.ui();status('준비',g.materialName);note();
 }
 function profile(material,shape,fixed={},tuning={}){
  const make=o=>ForgeData.resolve(g.id,material,shape,o);
  let next;try{next=make({...fixed,...tuning});}catch{next=make(fixed);}
  Object.assign(next.base,fixed);return next;
 }
 function init(data){
  if(active)return;
  step=data.step;token=data.token;
  attach(profile(step.materialId,step.shapeId,step.params,data.tuning));
  $('#start').onclick=()=>{if(begin({processId:g.id,runId:token,recipeId:data.recipeKey,materialIds:[step.materialId]})){phase('playing');send('started');}};
  $('#start').textContent='시작';phase('ready');say(g.manualFinish?'시간 제한이 없는 공정이야.':'시작을 누르면 시간이 흘러가.');$('#start').focus();
 }
 addEventListener('message',e=>{if(e.source===parent&&e.data?.source==='mythicforge-workshop'&&e.data.type==='init')init(e.data);});
 addEventListener('mythicforge:processresult',e=>{
  const r=e.detail;if(!token)return;
  if(r.status==='completed'){phase('done');send('result',{result:r,tuned:Object.keys(changes()).length>0});}
  else{phase('ready');$('#result').hidden=true;$('#start').textContent='다시 시작';say('판정 없이 멈췄어. 처음부터 다시 할 수 있어.');$('#start').focus();}
 });
 return{
  setup(ref){g=ref;const d=ForgeData.spec(g.id);attach(profile(d.defaultMaterial,d.defaultShape));},
  start:()=>({materialId:current.material.id,shapeId:current.shape.id,params:params()}),
  changed(){if(!step)return;note();send('tuning',{processId:g.id,params:changes()});},
  complete(){},ready(){send('ready',{processId:g.id});},get current(){return current;}
 };
})();
// core.js와 tuning.js가 찾는 이름. 실험실의 저장 DB 대신 이 연결부를 쓰게 한다.
const ForgeProfiles=PlayBridge;
