/* 게임 데이터의 하나뿐인 창구. 기본값(data/*.json)은 그대로 두고, 실험실에서 바꾼 값만 따로 기억해 게임이 읽는 데이터에 덮어쓴다.
 * 게임 규칙은 늘 같은 데이터 객체를 읽으므로 값을 바꾸면 새로고침 없이 바로 적용된다. 화면을 모르는 순수 규칙만 둔다. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.LabData=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const KEY='mythic-forge-lab-v1',OLD_TUNING='mythic-forge-process-tuning-v06',FORMAT='mythic-forge-lab';
  const copy=v=>JSON.parse(JSON.stringify(v));
  const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const get=(o,path)=>path.split('.').reduce((v,k)=>v[k],o);
  const put=(o,path,v)=>{const k=path.split('.'),last=k.pop();k.reduce((x,y)=>x[y],o)[last]=v};

  function create({balance,exploration,weapons,materials,routes,forge,sections,rules,storage}){
    /* params: 무구별 공정에 실제로 들어가는 수치. unlock: 등급과 분류가 열리는 레벨(balance.levels를 뒤집어 본 것). */
    const D={balance,exploration,weapons,materials,routes,
      params:Object.fromEntries(Object.entries(routes.routes).map(([id,r])=>[id,r.steps.map(s=>forge.resolve(s.processId,s.materialId,s.shapeId,s.params).params)])),
      unlock:{grades:Object.fromEntries(Object.keys(balance.grades).map(g=>[g,1+balance.levels.findIndex(l=>l.grades.includes(g))])),
        categories:balance.categories.map((_,i)=>1+balance.levels.findIndex(l=>l.categories.includes(i)))}};
    const base=copy(D),context={D,forge,...rules};
    const tables=(section,weapon=0)=>section.tables({...context,weapon});
    const rowName=n=>typeof n==='string'?n:has(n,'weapon')?base.weapons[n.weapon].n:has(n,'grade')?base.balance.grades[n.grade].name:base.materials.find(m=>m.id===n.material).name;

    // 표에 있는 칸만 바꿀 수 있다. 불러온 파일도 이 목록으로 검사한다.
    const fields=new Map();
    for(const s of sections)for(const w of s.perWeapon?weapons:[null])for(const t of tables(s,w?.id))for(const r of t.rows)r.cells.forEach((c,i)=>{
      if(typeof c==='string')return;
      const column=t.cols[i+1];
      fields.set(c.path,{...c,section:s.id,label:[s.name,...(w?[w.n]:[]),...(t.rows.length>1&&w?[t.title.replace(/^\d+\. /,'')]:[]),rowName(r.name),...(column==='값'?[]:[column])].join(' › ')});
    });

    let changes={};
    const listeners=[];
    function apply(){
      for(const path of fields.keys())put(D,path,get(base,path));
      for(const [path,v] of Object.entries(changes))put(D,path,v);
      balance.levels.forEach((l,i)=>{l.grades=Object.keys(D.unlock.grades).filter(g=>D.unlock.grades[g]===i+1);l.categories=D.unlock.categories.flatMap((n,c)=>n===i+1?[c]:[])});
    }
    function checkValue(path,v){
      const f=fields.get(path);
      if(!f)return '바꿀 수 없는 항목이야: '+path;
      if(f.type==='number'){
        if(typeof v!=='number'||!Number.isFinite(v))return '숫자를 넣어 줘.';
        if(v<f.min||v>f.max)return f.min+'에서 '+f.max+' 사이로 넣어 줘.';
        if(Math.abs(v/f.step-Math.round(v/f.step))>1e-5)return f.step+' 단위로 넣어 줘.';
      }else if(f.type==='pick'){if(!f.options.some(([id])=>id===v))return '목록에 있는 것만 고를 수 있어.'}
      else if(typeof v!=='string'||!v.trim()||v.length>f.max||/[<>&"]/.test(v))return '1~'+f.max+'글자로, <, >, &, " 없이 써 줘.';
      return null;
    }
    /* 값 하나로는 알 수 없는, 여러 값 사이의 규칙 */
    function checkAll(){
      for(const g of Object.values(balance.grades))if(g.cuts.some((n,i)=>i&&n<=g.cuts[i-1]))return g.name+' 등급은 별이 늘수록 점수가 높아야 해.';
      const i=balance.levels.findIndex((l,i)=>i&&l.xp<=balance.levels[i-1].xp);
      if(i>0)return 'Lv.'+(i+1)+'은 Lv.'+i+'보다 경험치가 많아야 해.';
      const z=exploration.zones.find(z=>!Object.values(z.sizes).some(n=>n>0));
      if(z)return z.name+'에 슬라임이 한 종류는 있어야 해.';
      if(exploration.chest.coins[0]>exploration.chest.coins[1])return '상자의 돈은 최소가 최대보다 클 수 없어.';
      for(const [id,r] of Object.entries(routes.routes))for(const [k,s] of r.steps.entries())
        try{forge.validateParams(s.processId,D.params[id][k],true)}catch(e){return weapons[id].n+' '+s.name+': '+e.message}
      return null;
    }
    function write(){try{storage?.setItem(KEY,JSON.stringify({format:FORMAT,version:1,changes}))}catch{}}
    /* 새 묶음이 규칙에 맞을 때만 바꾸고, 아니면 이유를 돌려준다. */
    function commit(next,keep=true){
      for(const [path,v] of Object.entries(next)){const e=checkValue(path,v);if(e)return (fields.get(path)?.label||'')+' '+e}
      const before=changes;
      changes=Object.fromEntries(Object.entries(next).filter(([path,v])=>v!==get(base,path)));
      apply();
      const error=checkAll();
      if(error){changes=before;apply();return error}
      if(keep)write();
      listeners.forEach(f=>f());
      return null;
    }
    const without=test=>Object.fromEntries(Object.entries(changes).filter(([p])=>!test(p)));
    const set=(path,v)=>checkValue(path,v)||commit({...changes,[path]:v});
    const reset=path=>commit(path?without(p=>p===path):{});
    /* 공정 하나의 수치를 통째로 바꾼다. 미니게임 안의 수치 조절이 쓴다. */
    const stepPath=(id,i)=>'params.'+id+'.'+i+'.';
    const tune=(id,i,params)=>commit({...without(p=>p.startsWith(stepPath(id,i))),...Object.fromEntries(Object.entries(params).map(([k,v])=>[stepPath(id,i)+k,v]))});
    const stepTuning=(id,i)=>Object.fromEntries(Object.entries(changes).filter(([p])=>p.startsWith(stepPath(id,i))).map(([p,v])=>[p.slice(stepPath(id,i).length),v]));

    const show=(path,v)=>{const f=fields.get(path);return f.type==='pick'?f.options.find(([id])=>id===v)[1]:v+(f.unit||'')};
    const list=()=>Object.entries(changes).map(([path,v])=>({path,section:fields.get(path).section,label:fields.get(path).label,from:show(path,get(base,path)),to:show(path,v)}));
    function importText(text){
      let d;try{d=JSON.parse(text)}catch{return '읽을 수 없는 파일이야.'}
      if(d?.format!==FORMAT||d.version!==1||!d.changes||typeof d.changes!=='object')return '실험실에서 저장한 파일이 아니야.';
      return commit(d.changes);
    }
    /* 저장된 값. 게임이 바뀌어 더는 맞지 않는 값은 하나씩 버리고 나머지를 살린다. */
    function load(){
      let saved=null;try{saved=JSON.parse(storage?.getItem(KEY)||'null')}catch{}
      if(!saved?.changes){changes={};apply();migrate();return}
      if(!commit(saved.changes,false))return;
      changes={};for(const [path,v] of Object.entries(saved.changes))if(!checkValue(path,v))commit({...changes,[path]:v},false);
    }
    /* V0.8까지 미니게임 안에서 조절하던 값(공정|재료|형태)을 처음 한 번 옮겨 온다. */
    function migrate(){
      let old=null;try{old=JSON.parse(storage?.getItem(OLD_TUNING)||'null')}catch{}
      if(!old)return;
      for(const [id,r] of Object.entries(routes.routes))r.steps.forEach((s,i)=>{const t=old[[s.processId,s.materialId,s.shapeId].join('|')];if(t)tune(id,i,t)});
    }
    apply();load();
    return {KEY,D,fields,sections,tables,value:p=>get(D,p),original:p=>get(base,p),changed:p=>has(changes,p),get count(){return Object.keys(changes).length},
      set,reset,tune,stepTuning,list,load,importText,exportText:()=>JSON.stringify({format:FORMAT,version:1,changes},null,2),onChange:f=>listeners.push(f)};
  }
  return {create,KEY,OLD_TUNING};
});
