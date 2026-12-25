/* 개발자 실험실 화면. 표의 내용은 fields.js, 값의 저장과 검사는 store.js가 맡는다. 여기서 해 본 결과는 게임 기록에 남지 않는다. */
(()=>{
  'use strict';
  const S=LabStore,ui={section:S.sections[0].id,weapon:B.starters[0],process:'',adding:false,order:{},sort:{}},el=id=>document.getElementById(id);
  const section=()=>S.sections.find(s=>s.id===ui.section);
  const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const cellValue=c=>typeof c==='string'?c:c.type==='pick'?c.options.findIndex(([id])=>id===S.value(c.path)):S.value(c.path);

  const undoHTML=(path,shown)=>'<button data-undo="'+path+'" title="기본값으로 되돌리기">↺ 기본 '+esc(shown)+'</button>';
  function cellHTML(c,label){
    if(typeof c==='string')return esc(c);
    const v=S.value(c.path),on=S.changed(c.path),attr=' data-path="'+c.path+'" aria-label="'+esc(label)+'"',base=S.original(c.path);
    const input=c.type==='pick'?'<select'+attr+'>'+c.options.map(([id,n])=>'<option value="'+id+'"'+(id===v?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'
      :'<input'+attr+(c.type==='number'?' type="number" min="'+c.min+'" max="'+c.max+'" step="'+c.step+'"':' type="text" maxlength="'+c.max+'"'+(c.max>30?' class="long"':''))+' value="'+esc(v)+'">';
    const shown=c.type==='pick'?c.options.find(([id])=>id===base)[1]:base;
    return '<div class="lab-cell'+(on?' changed':'')+'"><span>'+input+(c.unit?'<em>'+esc(c.unit)+'</em>':'')+'</span>'+(on?undoHTML(c.path,shown):'')+'</div>';
  }
  function rowName(n){
    if(typeof n==='string')return esc(n);
    if('weapon' in n)return '<span class="lab-item"><i>'+wa(recipes[n.weapon],.42,true)+'</i>'+esc(recipes[n.weapon].n)+'</span>';
    if('material' in n)return '<span class="lab-item"><i>'+ma(n.material,.5)+'</i>'+esc(mats[n.material].name)+'</span>';
    return '<span class="grade-chip g-'+n.grade+'">'+esc(B.grades[n.grade].name)+'</span>';
  }
  const plainName=n=>typeof n==='string'?n:'weapon' in n?recipes[n.weapon].n:'material' in n?mats[n.material].name:B.grades[n.grade].name;
  const rowKey=n=>typeof n==='string'?n:Object.values(n).join();
  const buttons=list=>(list||[]).map(a=>'<button class="pill" data-run="'+a.run+'" data-arg="'+(a.arg??'')+'">▶ '+a.label+'</button>').join('');
  function tableHTML(t,i){
    const id=ui.section+i,order=ui.order[id],sort=ui.sort[id];
    const rows=order?[...t.rows].sort((a,b)=>order.indexOf(rowKey(a.name))-order.indexOf(rowKey(b.name))):t.rows;
    return '<section class="lab-card'+(t.half?' half':'')+'"><header><h3>'+esc(t.title)+'</h3>'+buttons(t.actions)+'</header><div class="lab-scroll"><table><thead><tr>'+
      t.cols.map((c,k)=>'<th scope="col"'+(sort?.col===k?' aria-sort="'+(sort.dir>0?'ascending':'descending')+'"':'')+'>'+(t.sort?'<button data-sort="'+i+','+k+'">'+c+'<i>'+(sort?.col===k?(sort.dir>0?'▲':'▼'):'↕')+'</i></button>':c)+'</th>').join('')+
      '</tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+rowName(r.name)+'</th>'+r.cells.map((c,k)=>'<td>'+cellHTML(c,plainName(r.name)+' '+t.cols[k+1])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></section>';
  }
  function bodyHTML(){
    const s=section();
    if(s.view==='bench')return LabBench.html(ui,{esc,cellHTML,undoHTML});
    return '<div class="lab-intro"><p>'+esc(s.note)+'</p>'+buttons(s.actions)+'</div><div class="lab-tables">'+S.tables(s).map(tableHTML).join('')+'</div>';
  }
  function navHTML(){const n={};S.list().forEach(c=>n[c.section]=(n[c.section]||0)+1);return S.sections.map(s=>'<button data-section="'+s.id+'"'+(s.id===ui.section?' aria-current="page"':'')+'>'+s.name+(n[s.id]?'<i>'+n[s.id]+'</i>':'')+'</button>').join('')}
  function status(){el('labCount').textContent=S.count?'바꾼 값 '+S.count+'개가 게임에 적용되고 있어.':'모두 기본값이야.';el('labChanges').textContent='바꾼 값 보기'+(S.count?' '+S.count:'')}
  function draw(){el('labNav').innerHTML=navHTML();el('labBody').className='lab-body'+(section().view?' '+section().view:'');el('labBody').innerHTML=bodyHTML();el('labBody').scrollTop=0;status();message('')}
  /* 값을 고친 뒤에는 화면을 새로 만들지 않고 달라진 곳만 바꾼다. 그래야 누르던 버튼이나 Tab으로 옮겨 간 입력 칸을 잃지 않는다. */
  function morph(a,b){
    if(a.nodeName!==b.nodeName){a.replaceWith(b);return}
    if(a.nodeType===3){if(a.data!==b.data)a.data=b.data;return}
    for(const {name} of [...a.attributes])if(!b.hasAttribute(name))a.removeAttribute(name);
    for(const {name,value} of b.attributes)if(a.getAttribute(name)!==value)a.setAttribute(name,value);
    const now=[...a.childNodes],then=[...b.childNodes];
    then.forEach((n,i)=>now[i]?morph(now[i],n):a.append(n));now.slice(then.length).forEach(n=>n.remove());
    if(a.matches('input,select')&&a.value!==b.value)a.value=b.value;
  }
  function patch(){
    const next=el('labBody').cloneNode(false);next.innerHTML=bodyHTML();morph(el('labBody'),next);el('labNav').innerHTML=navHTML();status();
  }
  function message(t){el('labMessage').textContent=t}

  /* 시험해 보기: 게임과 같은 화면을 쓰되 기록(state)은 건드리지 않는다. */
  const run={
    step:()=>craft(routeOf(recipes[ui.weapon]).steps.filter(s=>s.processId===ui.process)),
    route:()=>craft(routeOf(recipes[ui.weapon]).steps),
    cave:level=>CaveGame.start({data:X,rules:V,lampLevel:level,names:Object.fromEntries(matList.map(m=>[m.id,m.name])),icon:ma,candidates:recipes.slice(),onEnd:r=>{
      open('lab-result','<h2>시험 탐험 결과</h2><p>'+(r.escaped?'탈출 성공':'저주에 쓰러짐')+' · 지하 '+r.deepest+'층 · 등불 '+level+'단계</p><div class="batch-needs">'+Object.entries(r.bag).filter(([,n])=>n).map(([id,n])=>'<div>'+ma(id,.48)+'<span>'+mats[id].name+'</span><strong>'+n+'</strong></div>').join('')+'</div><p>돈 '+r.coins+'전 · 도면 '+r.blueprints.length+'장 · 생포 '+r.slimes.length+'마리. 시험이라 게임 기록에는 남지 않아.</p>'+again());bindAgain(()=>run.cave(level))}})
  };
  const again=()=>'<div class="button-row"><button class="secondary-btn" id="labAgain">다시 해 보기</button><button class="gold-btn" id="labDone">실험실로</button></div>';
  function bindAgain(f){$('#labAgain').onclick=()=>{closeModal();f()};$('#labDone').onclick=closeModal}
  function craft(steps){const r=recipes[ui.weapon],full=steps.length===routeOf(r).steps.length;
    CraftFlow.start({name:r.n+' 시험',art:wa(r,.7,true),route:{...routeOf(r),steps},onQuit(){},onComplete(score,scores){const n=M.stars(r.id,score,scores);
      open('lab-result','<div class="result"><h2>시험 결과 '+score+'점</h2>'+(full?stars(r,n,'stars'):'')+'<ul class="step-scores">'+scores.map(s=>'<li>'+s.name+'<b>'+s.score+'</b></li>').join('')+'</ul><p>'+(full?'판매가 '+saleText(r,M.sale(r,n))+'. ':'')+'시험이라 게임 기록에는 남지 않아.</p></div>'+again());bindAgain(()=>craft(steps))}})}

  /* 바꾼 값 모아 보기, 파일로 저장하고 불러오기 */
  const asText=()=>'환상공방 V'+document.body.dataset.version+' 실험실에서 바꾼 값\n'+S.list().map(c=>'- '+c.label+': '+c.from+' → '+c.to).join('\n');
  function showChanges(note=''){
    const list=S.list();
    open('lab-changes','<h2>바꾼 값 '+list.length+'개</h2>'+note+(list.length?'<div class="lab-changes">'+list.map(c=>'<div><span>'+esc(c.label)+'</span><b>'+esc(c.from)+' → '+esc(c.to)+'</b><button class="pill" data-undo="'+c.path+'" aria-label="'+esc(c.label)+' 되돌리기">↺</button></div>').join('')+'</div>':'<div class="empty">아직 바꾼 값이 없어.</div>')+
      '<p class="help">바꾼 값은 이 브라우저에만 남아. 게임의 기본값으로 굳히고 싶으면 글로 복사해서 채팅에 붙여 넣어 줘.</p><div class="button-row"><button class="secondary-btn" id="labImport">파일 불러오기</button>'+(list.length?'<button class="secondary-btn danger" id="labResetAll">전부 되돌리기</button>'+(self===top?'<button class="secondary-btn" id="labExport">파일로 저장</button>':'')+'<button class="gold-btn" id="labCopy">글로 복사</button>':'')+'</div>',true);
    const box=(ok,t)=>'<div class="status-box '+(ok?'success':'error')+'">'+esc(t)+'</div>';
    dialog.querySelectorAll('[data-undo]').forEach(b=>b.onclick=()=>{const e=S.reset(b.dataset.undo);showChanges(e?box(false,e):'')});
    el('labImport').onclick=()=>{const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=async()=>{if(!f.files[0])return;const e=S.importText(await f.files[0].text());showChanges(box(!e,e||'파일의 값을 불러왔어. 전에 바꾼 값은 이 파일의 값으로 바뀌었어.'))};f.click()};
    if(!list.length)return;
    let sure=false;el('labResetAll').onclick=e=>{if(!sure){sure=true;e.currentTarget.textContent='정말 전부 되돌리기';return}S.reset();showChanges(box(true,'모두 기본값으로 돌아왔어.'))};
    if(el('labExport'))el('labExport').onclick=()=>{const u=URL.createObjectURL(new Blob([S.exportText()],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='MythicForge_Lab.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)};
    el('labCopy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(asText())}catch{const t=document.createElement('textarea');t.value=asText();dialog.append(t);t.select();try{ok=document.execCommand('copy')}catch{ok=false}t.remove()}toast(ok?'바꾼 값을 복사했어.':'복사가 막혀 있어. 목록을 직접 긁어서 복사해 줘.')};
  }

  el('labNav').onclick=e=>{const b=e.target.closest('[data-section]');if(b){ui.section=b.dataset.section;draw()}};
  el('labBody').addEventListener('change',e=>{
    const path=e.target.dataset.path;if(!path)return;
    const f=S.fields.get(path),v=f.type==='number'?e.target.valueAsNumber:f.type==='pick'?f.options[e.target.selectedIndex][0]:e.target.value.trim(),error=S.set(path,v);
    if(error)patch();message(error?error+' 원래 값으로 돌려놨어.':'');
  });
  // 막대를 끄는 동안에는 옆의 숫자만 따라 움직이고, 놓으면 저장한다.
  el('labBody').addEventListener('input',e=>{const r=e.target;if(r.type!=='range')return;r.closest('[data-setting]').querySelector('input[type=number]').value=r.value;r.style.setProperty('--fill',(r.value-r.min)/(r.max-r.min)*100+'%')});
  el('labBody').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input'))e.target.blur()});
  el('labBody').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.bench){const error=LabBench.act(ui,b.dataset.bench,b.dataset.arg);patch();message(error||'');if(b.dataset.bench==='weapon')el('benchMain').scrollTop=0}
    else if(b.dataset.undo)message(S.reset(b.dataset.undo)||'');
    else if(b.dataset.run)run[b.dataset.run](+b.dataset.arg);
    else if(b.dataset.sort){const [i,k]=b.dataset.sort.split(',').map(Number),id=ui.section+i,old=ui.sort[id],dir=old?.col===k?-old.dir:1,val=r=>k?cellValue(r.cells[k-1]):plainName(r.name);
      ui.sort[id]={col:k,dir};ui.order[id]=S.tables(section(),ui.weapon)[i].rows.slice().sort((x,y)=>{const a=val(x),c=val(y);return dir*(typeof a==='number'&&typeof c==='number'?a-c:String(a).localeCompare(String(c),'ko',{numeric:true}))}).map(r=>rowKey(r.name));
      const top=el('labBody').scrollTop;draw();el('labBody').scrollTop=top}
  });
  el('labChanges').onclick=()=>showChanges();el('labHome').onclick=()=>Screens.show('title');el('labPlay').onclick=()=>Screens.show('play');
  S.onChange(()=>{if(Screens.current==='lab')patch()});
  Screens.add('lab',{enter:draw});
})();
Screens.start();
