(()=>{'use strict';
const KEY='mythic-v1', BACKUP='mythic-forge-before-import', VERSION='V0.9.5';
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x), num=x=>Number.isFinite(x)&&x>=0, int=x=>Number.isSafeInteger(x)&&x>=0, str=x=>typeof x==='string', arr=(x,f)=>Array.isArray(x)&&x.every(f), map=(x,f)=>obj(x)&&Object.values(x).every(f);
const stats=x=>obj(x)&&['hard','tough','magic'].every(k=>num(x[k])&&x[k]<=100);
const material=x=>str(x)&&Object.hasOwn(DATA.materials,x);
const parts=x=>obj(x)&&Object.keys(ASSEMBLY.parts).every(k=>str(x[k])&&Object.hasOwn(ASSEMBLY.parts[k],x[k]));
const item=x=>obj(x)&&str(x.name)&&material(x.material)&&stats(x.stats)&&num(x.pay)&&(!x.parts||parts(x.parts));
function validate(s){
 if(!obj(s)||!int(s.gold)||!int(s.xp)||!arr(s.known,str)||!arr(s.log,str))throw Error('기본 저장 정보 오류');
 if(!map(s.lab,x=>obj(x)&&typeof x.unlocked==='boolean'&&arr(x.records,r=>obj(r)&&arr(r.values,Number.isFinite)&&typeof r.ok==='boolean'&&arr(r.feedback,str)&&(!r.method||str(r.method))&&(!r.reward||str(r.reward))))throw Error('연구 기록 오류');
 if(!Object.keys(RESEARCH).every(k=>Object.hasOwn(s.lab,k)&&Object.hasOwn(s.researchStock||{},k))||!map(s.researchStock,int)||!arr(s.discoveredMaterials,k=>str(k)&&Object.hasOwn(RESEARCH,k)))throw Error('연구 재료 오류');
 if(!map(s.discoveries,x=>obj(x)&&str(x.source)))throw Error('도감 오류');
 if(!arr(s.blades,x=>obj(x)&&material(x.material)&&stats(x.stats)&&num(x.q))||!arr(s.assembled,item))throw Error('조립 기록 오류');
 if(!obj(s.shop)||!int(s.shop.next)||s.shop.next<1||!arr(s.shop.items,x=>item(x)&&int(x.id)&&int(x.price)&&x.price>=1&&x.price<=9999&&typeof x.display==='boolean'&&['장검','가죽 방어구'].includes(x.kind))||new Set(s.shop.items.map(x=>x.id)).size!==s.shop.items.length||s.shop.items.some(x=>x.id>=s.shop.next)||!arr(s.shop.sales,x=>obj(x)&&str(x.name)&&str(x.buyer)&&num(x.price)))throw Error('상점 기록 오류');
 if(s.expedition!==null&&(!obj(s.expedition)||!EXPEDITIONS.some(r=>r.id===s.expedition.id)||!num(s.expedition.end)))throw Error('파견 기록 오류');
 if(!arr(s.facilities,k=>FACILITIES.some(f=>f.id===k)))throw Error('설비 기록 오류');
 if(s.commissions!==undefined&&(!obj(s.commissions)||!arr(s.commissions.accepted,k=>NPC_ORDERS.some(d=>d.id===k))||!arr(s.commissions.completed,k=>NPC_ORDERS.some(d=>d.id===k))||new Set(s.commissions.accepted).size!==s.commissions.accepted.length||new Set(s.commissions.completed).size!==s.commissions.completed.length||s.commissions.accepted.some(k=>s.commissions.completed.includes(k))))throw Error('특수 의뢰 기록 오류');
 return s;
}
function clean(s){s=JSON.parse(JSON.stringify(s));delete s.generation;s.discoveries=Object.fromEntries(Object.entries(s.discoveries||{}).filter(([,v])=>!v.demo));return s;}
const status=document.getElementById('saveStatus'), input=document.getElementById('saveInput');
function idle(){if(g.stage>=0||g.result){status.textContent='진행 중인 제작과 완성품 처리를 먼저 마쳐 주세요.';return false;}return true;}
function apply(s){if(!idle())return;if(obj(s)&&obj(s.lab)&&obj(s.researchStock)){for(const k of ['frostResin','emberAlloy','elasticFiber']){if(!Object.hasOwn(s.lab,k))s.lab[k]={records:[],unlocked:false};if(!Object.hasOwn(s.researchStock,k))s.researchStock[k]=0;}}validate(s);if(!confirm('현재 진행 기록을 교체할까요? 기존 기록은 이 기기에 백업됩니다.'))return;localStorage.setItem(BACKUP,JSON.stringify(clean(g.save)));localStorage.setItem(KEY,JSON.stringify(clean(s)));location.reload();}
document.getElementById('saveExport').onclick=()=>{if(!idle())return;try{const s=validate(clean(g.save)),blob=new Blob([JSON.stringify({format:'mythic-forge-save',schema:1,version:VERSION,exportedAt:new Date().toISOString(),save:s},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Mythic_Forge_Save_'+new Date().toISOString().slice(0,10)+'_'+VERSION+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);status.textContent='저장 파일을 내보냈습니다.';}catch(e){status.textContent=e.message;}};
document.getElementById('saveImport').onclick=()=>{if(idle())input.click();};
input.onchange=async()=>{try{const f=input.files[0];if(!f)return;if(f.size>10000000)throw Error('저장 파일은 10MB 이하여야 합니다.');const d=JSON.parse(await f.text());if(d.format!=='mythic-forge-save'||d.schema!==1)throw Error('지원하지 않는 저장 파일입니다.');apply(d.save);}catch(e){status.textContent='불러오기 실패: '+e.message;}finally{input.value='';}};
document.getElementById('saveRestore').onclick=()=>{try{const raw=localStorage.getItem(BACKUP);if(!raw)throw Error('이 기기에 복구용 백업이 없습니다.');apply(JSON.parse(raw));}catch(e){status.textContent=e.message;}};
})();