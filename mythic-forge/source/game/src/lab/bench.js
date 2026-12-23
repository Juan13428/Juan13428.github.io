/* 실험실의 제작 공정 작업대. 왼쪽에서 무기를 고르고, 위에서 공정을 고르고, 아래에서 그 공정의 수치를 조절한다. */
const LabBench=(()=>{
  'use strict';
  const S=LabStore,INFO={heating:['M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 3-5 0 2 1 3 2 3 1-3-1-5 1-9z','온도를 올려 적정 구간에 머물기'],forging:['M4 5h9v6H4zM13 7h3v2h-3M8 11v10','박자에 맞춰 두드려 모양 잡기'],casting:['M5 4h11l-2 7H7zM16 5l4-1M10 11v5M4 17h12v4H4z','주형에 쇳물을 알맞게 붓기'],sawing:['M3 7h14l4 3v2H3zM3 12l2 4 2-4 2 4 2-4 2 4 2-4 2 4 2-4','점선을 따라 자르기'],tanning:['M8 3l4 2 4-2 1 4 4 1-3 5 2 6-5-1-3 3-3-3-5 1 2-6-3-5 4-1z','가죽을 상하지 않게 닦기'],sharpening:['M4 20L17 3l3 1-1 4L7 21zM4 9l3 3M3 14l2 2','양면을 고르게 갈기'],grinding:['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM18 4l3-2M20 8l3-1','과열되지 않게 구간마다 갈기'],quenching:['M12 2v9M9 5h6M3 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0','알맞은 온도에서 꺼내기'],gemcutting:['M7 4h10l4 6-9 11L3 10zM3 10h18M9 10l3 11 3-11M7 4l2 6M17 4l-2 6','각도와 깊이를 맞춰 깎기']};
  const icon=p=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+INFO[p][0]+'"/></svg>';
  const GROUP={metal:'금속',wood:'목재',leather:'가죽',gem:'보석'};
  const spec=p=>ForgeData.spec(p),changed=(w,test=()=>true)=>S.list().filter(c=>S.ofWeapon(c.path,w)&&test(c.path)).length;
  const inStep=(w,p)=>path=>path.startsWith('params.'+w+'.'+p+'.')||path.startsWith('steps.'+w+'.'+p+'.');
  const dot=n=>n?'<i class="count" title="바꾼 값 '+n+'개">'+n+'</i>':'';

  function setting(f,path,{esc,undoHTML}){
    const v=S.value(path),on=S.changed(path),attr='min="'+f.min+'" max="'+f.max+'" step="'+f.step+'" value="'+v+'" data-path="'+path+'"';
    return '<div class="bench-setting'+(on?' changed':'')+'" data-setting><strong>'+esc(f.label)+'</strong>'+(on?undoHTML(path,S.original(path)+(f.unit||'')):'<i></i>')+'<span class="bench-num"><input type="number" '+attr+' aria-label="'+esc(f.label)+'"><em>'+esc(f.unit||'')+'</em></span>'+
      '<span class="bench-range"><small>'+f.min+'</small><input type="range" '+attr+' aria-label="'+esc(f.label)+' 막대" style="--fill:'+(v-f.min)/(f.max-f.min)*100+'%"><small>'+f.max+'</small></span></div>';
  }
  function stepPanel(ui,tools){
    const w=ui.weapon,p=ui.process,list=S.flow(w),i=list.indexOf(p),{esc,cellHTML}=tools,step='steps.'+w+'.'+p+'.',own=(label,key)=>'<label>'+label+cellHTML(S.fields.get(step+key),label)+'</label>';
    return '<section class="bench-panel"><header><h3><span>'+icon(p)+'</span>'+spec(p).name+'</h3><p>'+INFO[p][1]+'</p><button class="gold-btn" data-run="step">▶ 이 공정만 해 보기</button></header>'+
      '<div class="bench-basic">'+own('재료','materialId')+own('작업물 형태','shapeId')+own('점수 비중','weight')+
      '<span class="bench-move"><button class="pill" data-bench="move" data-arg="-1"'+(i?'':' disabled')+'>◀ 앞으로</button><button class="pill" data-bench="move" data-arg="1"'+(i<list.length-1?'':' disabled')+'>뒤로 ▶</button><button class="pill danger" data-bench="remove"'+(list.length>1?'':' disabled')+'>공정 빼기</button></span></div>'+
      '<h4>난이도 수치 <small>'+esc(recipes[w].n)+'의 '+spec(p).name+'에만 적용돼. 다른 무기는 바뀌지 않아.</small></h4><div class="bench-settings">'+spec(p).fields.map(f=>setting(f,'params.'+w+'.'+p+'.'+f.key,tools)).join('')+'</div></section>';
  }
  function addPanel(ui){
    const w=ui.weapon,now=S.flow(w);
    return '<section class="bench-panel"><header><h3><span aria-hidden="true">＋</span>넣을 공정 고르기</h3><p>'+recipes[w].n+'의 재료로 할 수 있는 공정만 고를 수 있어.</p><button class="secondary-btn" data-bench="cancel">닫기</button></header><div class="bench-choices">'+
      Object.keys(ForgeData.catalog.processes).filter(p=>!now.includes(p)).map(p=>{const ok=S.fit[w][p];return '<button data-bench="add" data-arg="'+p+'"'+(ok?'':' disabled')+'><span>'+icon(p)+'</span><b>'+spec(p).name+'</b><small>'+(ok?INFO[p][1]:GROUP[spec(p).group]+' 재료가 없어서 못 넣어')+'</small></button>'}).join('')+'</div></section>';
  }
  function html(ui,tools){
    const w=ui.weapon,r=recipes[w],list=S.flow(w),mine=changed(w);
    if(!list.includes(ui.process))ui.process=list[0];
    const needs=r.slots.map(s=>requirement(s)).join(', ');
    return '<nav class="bench-weapons" aria-label="무기 고르기"><h3>무기</h3><div>'+recipes.map(x=>'<button data-bench="weapon" data-arg="'+x.id+'"'+(x.id===w?' aria-current="true"':'')+'><span class="bench-art">'+wa(x,.5,true)+'</span><span><b>'+tools.esc(x.n)+'</b><small>'+gradeChip(x)+'공정 '+S.flow(x.id).length+'개</small></span>'+dot(changed(x.id))+'</button>').join('')+'</div></nav>'+
      '<div class="bench-main" id="benchMain"><header class="bench-head"><span class="bench-art big">'+wa(r,.82,true)+'</span><div><h2>'+tools.esc(r.n)+' '+gradeChip(r)+'</h2><p>필요 재료: '+tools.esc(needs)+'</p></div>'+(mine?'<button class="pill" data-bench="reset">↺ 이 무기의 공정 되돌리기</button>':'')+'<button class="secondary-btn" data-run="route">▶ 처음부터 끝까지 만들기</button></header>'+
      '<ol class="bench-flow" aria-label="공정 고르기">'+list.map((p,i)=>'<li><button data-bench="process" data-arg="'+p+'"'+(!ui.adding&&p===ui.process?' aria-current="step"':'')+'><small>'+(i+1)+'번째</small><span>'+icon(p)+'</span><b>'+spec(p).name+'</b>'+dot(changed(w,inStep(w,p)))+'</button></li>').join('')+
      '<li><button class="add" data-bench="adding"'+(ui.adding?' aria-current="step"':'')+'><span aria-hidden="true">＋</span><b>공정 넣기</b></button></li></ol>'+(ui.adding?addPanel(ui):stepPanel(ui,tools))+'</div>';
  }
  /* 버튼 하나를 처리하고, 할 수 없으면 이유를 돌려준다. */
  function act(ui,name,arg){
    const w=ui.weapon,list=S.flow(w),i=list.indexOf(ui.process);
    if(name==='weapon'){ui.weapon=+arg;ui.process='';ui.adding=false}
    if(name==='process'){ui.process=arg;ui.adding=false}
    if(name==='adding'||name==='cancel')ui.adding=name==='adding';
    if(name==='reset'){ui.adding=false;return S.resetWeapon(w)}
    if(name==='add'){const e=S.setFlow(w,[...list,arg]);if(!e){ui.process=arg;ui.adding=false}return e}
    if(name==='move'){list.splice(i+Number(arg),0,...list.splice(i,1));return S.setFlow(w,list)}
    if(name==='remove'){list.splice(i,1);const e=S.setFlow(w,list);if(!e)ui.process=list[Math.max(0,i-1)];return e}
    return null;
  }
  return {html,act};
})();
