// Shared local authoring database + deterministic profile resolution. No player economy writes.
const ForgeData=(()=>{
 const catalog=typeof FORGE_CATALOG==='object'?FORGE_CATALOG:null;
 const copy=v=>JSON.parse(JSON.stringify(v)), idOK=v=>typeof v==='string'&&/^[a-z][a-z0-9_-]{0,63}$/.test(v), colorOK=v=>/^#[0-9a-fA-F]{6}$/.test(v||'');
 let db=null, opening=null, custom={materials:[],shapes:[],profiles:[],runs:[]};
 const stores=Object.keys(custom), events=new EventTarget();
 const spec=p=>catalog.processes[p];
 const key=(p,m,s)=>[p,m,s].join('|');
 const list=(type)=>type==='materials'||type==='shapes'?[...catalog[type],...custom[type].filter(x=>!catalog[type].some(b=>b.id===x.id))]:custom[type];
 const find=(type,id)=>list(type).find(x=>x.id===id);
 const must=(ok,msg)=>{if(!ok)throw new Error(msg)};
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const number=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
 const polygon=(v,x,y,min=3,max=80)=>Array.isArray(v)&&v.length>=min&&v.length<=max&&v.every(p=>Array.isArray(p)&&p.length===2&&number(p[0],-x,x)&&number(p[1],-y,y));
 const area=p=>Math.abs(p.reduce((a,q,i)=>{const n=p[(i+1)%p.length];return a+q[0]*n[1]-q[1]*n[0]},0))/2;
 function validateParams(p,params,complete=false){
  const s=spec(p);must(s&&object(params),'등록되지 않은 공정 또는 수치 형식');
  for(const [k,v] of Object.entries(params)){const f=s.fields.find(x=>x.key===k);must(f,'알 수 없는 변수: '+k);must(number(v,f.min,f.max),f.label+'의 범위: '+f.min+' ~ '+f.max);must(Math.abs(v/f.step-Math.round(v/f.step))<1e-5,f.label+'의 변경 단위: '+f.step);}
  if(complete){must(s.fields.every(f=>Object.hasOwn(params,f.key)),'누락된 필수 변수');
   if(p==='heating'){must(params.low<params.high,'적정 온도 하한 < 상한');must(params.holdSeconds<=params.limit,'유지 시간은 제한 시간 이하');}
   if(p==='tanning')must(params.safeDurability>Math.max(params.dirtDurability,params.damageDurability),'적정층 내구도는 오염층·손상층보다 높아야 함');
   if(p==='quenching')must(params.targetLow<params.targetHigh&&params.targetHigh<params.startHeat,'냉각 하한 < 상한 < 시작 온도');
   if(p==='grinding')must(params.targetLow<params.targetHigh,'가공 하한 < 상한');
   if(p==='forging')must((params.hitCount-1)*params.hitCooldown<params.limit,'목표 타수가 제한 시간에 맞지 않음');
  }return params;
 }
 function validateMaterial(m){must(object(m)&&idOK(m.id)&&typeof m.name==='string'&&m.name.trim()&&m.name.length<=60,'재료 ID 또는 이름이 올바르지 않음');must(['metal','wood','leather','gem'].includes(m.group),'재료 분류 확인');must(colorOK(m.color),'색상은 #RRGGBB');must(object(m.overrides),'공정별 수치 객체 필요');for(const [p,v] of Object.entries(m.overrides)){must(spec(p)?.group===m.group,'재료와 공정이 호환되지 않음: '+p);validateParams(p,v);validateParams(p,{...defaults(p),...v},true)}return m}
 function validateShape(s){
  must(object(s)&&idOK(s.id)&&spec(s.process)&&typeof s.name==='string'&&s.name.trim()&&s.name.length<=60,'형태 ID/공정/이름 확인');
  validateParams(s.process,s.params||{});validateParams(s.process,{...defaults(s.process),...(s.params||{})},true);
  must(object(s.slots)&&spec(s.process).slots.every(k=>typeof s.slots[k]==='string'&&s.slots[k].length<=200),'필수 리소스 슬롯을 채워야 함');
  const g=s.geometry;must(object(g),'형태 기하 데이터 필요');
  switch(s.process){
   case 'heating':must(number(g.width,20,95)&&number(g.height,8,48),'주괴 너비 20~95, 높이 8~48');break;
   case 'forging':must(polygon(g.billet,90,32)&&polygon(g.goal,90,32)&&g.billet.length===g.goal.length&&area(g.billet)>300&&area(g.goal)>300,'시작·목표 폴리곤의 대응점 수와 작업 범위 확인');break;
   case 'casting':must(Array.isArray(g.molds)&&g.molds.length===4,'주형 4칸의 템플릿 필요 (도전에는 1~4개 사용)');must(new Set(g.molds.map(m=>m.id)).size===4,'주형 ID 중복');for(const m of g.molds){must(idOK(m.id)&&typeof m.name==='string'&&/^[^<>]{1,25}$/.test(m.name)&&number(m.capacity,1,500)&&number(m.offset,-30,30)&&polygon(m.path,1,1)&&area(m.path)>.05,'주형 이름·용량·윤곽 범위 확인');}break;
   case 'sawing':must(Array.isArray(g.paths)&&g.paths.length>=1&&g.paths.length<=4&&g.paths.every(p=>polygon(p,82,48,2,3))&&polygon(g.keep,82,48)&&area(g.keep)>100,'재단 목표선 및 잔여 영역 확인');for(const path of g.paths){must(path[0][0]===-82||path[0][0]===82||Math.abs(path[0][1])===48,'시작점은 목재 테두리');const q=path.at(-1);must(Math.abs(q[0])===82||Math.abs(q[1])===48,'끝점은 목재 테두리')}break;
   case 'tanning':must(polygon(g.outline,255,140)&&g.outline.every(([x,y])=>x>=55&&y>=22)&&area(g.outline)>500,'가죽 윤곽은 작업판 내부에 배치');break;
   case 'sharpening':case 'quenching':must(number(g.scaleX,.5,1.3)&&number(g.scaleY,.45,s.process==='quenching'?.9:1.6),'작업물 크기 비율 확인');break;
   case 'grinding':must(Array.isArray(g.initialValues)&&g.initialValues.length>=2&&g.initialValues.length<=8&&g.initialValues.every(v=>number(v,0,100)),'초기 가공량 2~8구간, 값 0~100');break;
   case 'gemcutting':must(number(g.roughness,.5,1.5)&&number(g.rotation,-45,45),'거칠기 .5~1.5, 회전 -45~45');break;
  }return s;
 }
 const defaults=p=>Object.fromEntries(spec(p).fields.map(f=>[f.key,f.default]));
 function resolve(p,m,s,override,source=null){
  const data=source||{materials:list('materials'),shapes:list('shapes'),profiles:custom.profiles};
  const material=data.materials.find(x=>x.id===m),shape=data.shapes.find(x=>x.id===s);must(material&&shape&&spec(p)?.group===material.group&&shape.process===p,'재료·형태·공정 조합이 호환되지 않음');
  const values={...defaults(p),...(material.overrides[p]||{}),...(shape.params||{})};
  const base=copy(values),saved=data.profiles.find(x=>x.id===key(p,m,s));
  Object.assign(values,override??saved?.overrides??{});validateParams(p,values,true);
  return{processId:p,variantId:spec(p).variantId,material:copy(material),shape:copy(shape),params:values,base,profileId:key(p,m,s),revision:saved?.revision||0};
 }
 function open(){if(opening)return opening;opening=new Promise((resolve,reject)=>{if(typeof indexedDB==='undefined'){reject(new Error('브라우저 DB를 사용할 수 없습니다.'));return}const q=indexedDB.open('mythic-forge-designer-v1',1);q.onupgradeneeded=()=>{for(const s of stores)if(!q.result.objectStoreNames.contains(s))q.result.createObjectStore(s,{keyPath:'id'})};q.onsuccess=()=>{db=q.result;resolve(db)};q.onerror=()=>reject(q.error);q.onblocked=()=>reject(new Error('다른 탭에서 DB가 열려 있습니다.'))});return opening;}
 function tx(names,mode,cb){return open().then(()=>new Promise((ok,no)=>{const t=db.transaction(names,mode);let value;t.oncomplete=()=>ok(value);t.onerror=()=>no(t.error||new Error('저장 실패'));t.onabort=()=>no(t.error||new Error('저장 취소'));try{value=cb(t)}catch(e){t.abort();no(e)}}))}
 const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 async function refresh(){await open();const t=db.transaction(stores,'readonly');custom=Object.fromEntries(await Promise.all(stores.map(async s=>[s,await req(t.objectStore(s).getAll())])));return custom}
 async function put(type,v){await tx([type],'readwrite',t=>t.objectStore(type).put(copy(v)));await refresh();events.dispatchEvent(new Event('changed'));return v}
 async function saveMaterial(m){validateMaterial(m);must(!catalog.materials.some(x=>x.id===m.id),'기본 재료 ID는 변경할 수 없습니다. 복제 ID를 사용하세요.');return put('materials',m)}
 async function saveShape(s){validateShape(s);must(!catalog.shapes.some(x=>x.id===s.id),'기본 형태 ID는 변경할 수 없습니다. 복제 ID를 사용하세요.');return put('shapes',s)}
 async function saveProfile(ctx,params){await refresh();const r=resolve(ctx.processId,ctx.material.id,ctx.shape.id,{});validateParams(ctx.processId,params,true);const overrides=Object.fromEntries(Object.entries(params).filter(([k,v])=>v!==r.base[k]));const old=custom.profiles.find(x=>x.id===r.profileId);return put('profiles',{id:r.profileId,processId:r.processId,materialId:r.material.id,shapeId:r.shape.id,overrides,revision:(old?.revision||0)+1,updatedAt:new Date().toISOString()})}
 async function removeProfile(id){await tx(['profiles'],'readwrite',t=>t.objectStore('profiles').delete(id));await refresh()}
 async function saveRun(run){return put('runs',{...run,id:run.runId,createdAt:new Date().toISOString()})}
 function exportData(){return{schemaVersion:catalog.schemaVersion,format:'mythic-forge-designer',...copy(custom)}}
 function validateImport(b){must(object(b)&&b.format==='mythic-forge-designer'&&b.schemaVersion===catalog.schemaVersion,'지원하지 않는 데이터 파일');for(const s of stores){must(Array.isArray(b[s])&&b[s].length<=4000,'데이터 목록 확인: '+s);must(new Set(b[s].map(v=>v.id)).size===b[s].length,'중복 ID: '+s);}b.materials.forEach(m=>{validateMaterial(m);must(!catalog.materials.some(x=>x.id===m.id),'기본 재료 덮어쓰기 불가')});b.shapes.forEach(s=>{validateShape(s);must(!catalog.shapes.some(x=>x.id===s.id),'기본 형태 덮어쓰기 불가')});const source={materials:[...catalog.materials,...b.materials],shapes:[...catalog.shapes,...b.shapes],profiles:b.profiles};for(const p of b.profiles){must(p.id===key(p.processId,p.materialId,p.shapeId)&&object(p.overrides)&&Number.isInteger(p.revision)&&p.revision>=1,'프리셋 키 또는 버전 확인');resolve(p.processId,p.materialId,p.shapeId,p.overrides,source)}for(const r of b.runs)must(typeof r.id==='string'&&spec(r.processId)&&['completed','cancelled'].includes(r.status),'테스트 기록 확인');return b}
 async function importData(data){validateImport(data);await tx(stores,'readwrite',t=>{for(const s of stores){const st=t.objectStore(s);st.clear();for(const v of data[s])st.put(copy(v))}});await refresh()}
 function download(value,name){const u=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
 return{catalog,spec,list,find,key,defaults,resolve,validateParams,validateMaterial,validateShape,validateImport,refresh,saveMaterial,saveShape,saveProfile,removeProfile,saveRun,exportData,importData,download,copy,events};
})();
