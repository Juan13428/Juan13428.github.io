// A fictional workshop precision task, using normalized material and heat values.
const GRIND_WORK={x:57,y:57,w:206,h:65},GRIND_EPS=1e-7;let GRIND_INIT=[18,8,27,13,22],GRIND_N=5;
function grindZone(p){const z=GRIND_WORK;if(!p||p.x<z.x||p.x>z.x+z.w||p.y<z.y||p.y>z.y+z.h)return -1;return Math.min(GRIND_N-1,Math.floor((p.x-z.x)/z.w*GRIND_N))}
function grindCenter(i){return{x:GRIND_WORK.x+(i+.5)*GRIND_WORK.w/GRIND_N,y:94}}
function grindInBand(value,g){return value>=g.targetLow-GRIND_EPS&&value<=g.targetHigh+GRIND_EPS}
function grindZoneScore(value,g){const delta=Math.max(g.targetLow-value,value-g.targetHigh,0);return clamp(100-delta*100/g.falloff)}
function grindScore(s,g){const perfect=s.values.every(v=>grindInBand(v,g))&&s.overheat<=GRIND_EPS;return perfect?100:Math.min(99,Math.round(clamp(mean(s.values.map(v=>grindZoneScore(v,g)))-s.overheat*g.damagePenalty)))}
function grindStep(s,g,dt){
 if(dt<=0)return;const i=s.holding?grindZone(s.pos):-1;
 if(i<0){s.heat=Math.max(0,s.heat-g.coolRate*dt);return}
 s.values[i]=clamp(s.values[i]+g.wearRate*dt);
 const above=g.heatRate>0?Math.max(0,dt-Math.max(0,(g.heatLimit-s.heat)/g.heatRate)):(s.heat>g.heatLimit?dt:0);
 s.overheat+=above;s.heat=clamp(s.heat+g.heatRate*dt);s.peak=Math.max(s.peak,s.heat);s.work+=dt;
}
const GAME={
 id:'grinding',material:'rough-blank',materialName:'거친 무구 표면',tool:'grinder',manualFinish:true,
 wearRate:38,heatRate:24,coolRate:32,heatLimit:80,targetLow:70,targetHigh:84,falloff:40,damagePenalty:20,
 intro:'회전 연삭기로 모든 가공 구간을 고르게 정리하자.',
 guide:'작업물 위에 마우스를 올리면 연삭기가 따라와. 좌클릭을 누르면 해당 구간이 깎이고 열이 올라가. 손을 떼면 냉각돼. 각 구간의 가공량을 초록 범위에 맞추되 과열과 과다 가공을 피한 뒤 작업 종료를 눌러.',
 ready:'작업물 위에서 클릭을 누르고 구간별로 표면을 가공해.',
 labels:{zones:'적정 가공 구간',average:'평균 가공량',heat:'최고 열 지수',overheat:'과열 시간(초)',work:'가공 시간(초)',success:'공정 판정',zone1:'1구간',zone2:'2구간',zone3:'3구간',zone4:'4구간',zone5:'5구간'},
 applyGeometry(g){GRIND_INIT=g.initialValues.slice();GRIND_N=GRIND_INIT.length},
 reset(){return{values:GRIND_INIT.slice(),heat:0,peak:0,overheat:0,work:0,pos:{x:160,y:94},holding:false,pointer:null,lastAt:null}},
 settings(){setupTuning(this,[tune('wearRate','초당 가공량',5,85,1,'칸'),tune('heatRate','초당 열 상승량',0,70,1,'칸'),tune('coolRate','초당 냉각량',0,80,1,'칸'),tune('heatLimit','과열 기준',35,95,1,'칸'),tune('targetLow','적정 가공 하한',40,85,1,'칸'),tune('targetHigh','적정 가공 상한',45,98,1,'칸'),tune('falloff','오차 감점 거리',10,70,1,'칸'),tune('damagePenalty','과열 감점 / 초',0,60,1,'점')],'5개 구간의 적정 가공량과 과열 방지를 모두 충족하면 100점. 설정은 실시간 적용돼.');},
 onTune(k,before){if(active)this.advance(before);pairTune(this,k,'targetLow','targetHigh');if(!active&&!finished)state=this.reset()},
 eventPoint(e){const r=$('#sceneWrap').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*320,y:(e.clientY-r.top)/r.height*180}},
 advance(config=this){if(!active)return;const now=performance.now()/1000,dt=Math.max(0,now-(state.lastAt??now));state.lastAt=now;grindStep(state,config,dt)},
 stop(){this.advance();state.holding=false;state.pointer=null;$('#sceneWrap').classList.remove('grind-holding')},
 controls(){
  const w=$('#sceneWrap');this.pointerAbort?.abort();this.pointerAbort=new AbortController();const signal=this.pointerAbort.signal;
  w.classList.add('grind-surface');w.setAttribute('aria-label','그라인더 작업대, 작업물 위를 누르고 드래그해 가공하고 손을 떼서 냉각.');w.setAttribute('tabindex','0');
  w.addEventListener('pointerdown',e=>{if(!active||e.target.closest('button')||(e.pointerType==='mouse'&&e.button!==0)||state.holding)return;const p=this.eventPoint(e);if(grindZone(p)<0)return;e.preventDefault();this.advance();state.pos=p;state.holding=true;state.pointer=e.pointerId;w.classList.add('grind-holding');try{w.setPointerCapture(e.pointerId)}catch{};},{signal});
  w.addEventListener('pointermove',e=>{if(!active||e.target.closest('button')&&!state.holding||(state.pointer!==null&&state.pointer!==e.pointerId))return;this.advance();state.pos=this.eventPoint(e);if(state.pointer!==null&&e.pointerType==='mouse'&&(e.buttons&1)===0)this.stop()},{signal});
  w.addEventListener('pointerleave',()=>{if(!state.holding){this.advance();state.pos={x:0,y:0}}},{signal});
  const release=e=>{if(state.pointer===e.pointerId)this.stop()};for(const event of ['pointerup','pointercancel','lostpointercapture'])w.addEventListener(event,release,{signal});
  this.holdEnd=()=>this.stop();
  this.keyHold=(k,on)=>{if(k!=='Space')return false;if(on){this.advance();if(grindZone(state.pos)<0)state.pos=grindCenter(0);state.holding=true;w.classList.add('grind-holding')}else this.stop();return true;};
  sceneButton('grindFinish','그라인더 작업 종료',{x:225,y:146,w:87,h:26},'작업 종료','finish-action').onclick=()=>this.complete();
 },
 key(k){if(!['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(k))return false;this.advance();const i=grindZone(state.pos),step=k==='ArrowLeft'||k==='KeyA'?-1:1;state.pos=grindCenter(clamp(i<0?0:i+step,0,GRIND_N-1));return true},
 tick(){this.advance()},
 complete(){if(!active)return;this.advance();const s=state,good=s.values.filter(v=>grindInBand(v,this)).length,score=grindScore(s,this);finish(score,{zones:good+' / '+GRIND_N,average:round(mean(s.values)),heat:round(s.peak),overheat:round(s.overheat),work:round(s.work),success:score===100?'성공':'미달',...Object.fromEntries(s.values.map((v,i)=>['zone'+(i+1),round(v)]))});},
 ui(){
  const s=state,good=s.values.filter(v=>grindInBand(v,this)).length,i=grindZone(s.pos);meter('#mainMeter','현재 구간 가공량',i<0?0:s.values[i],this.targetLow,this.targetHigh,'적정 '+this.targetLow+'–'+this.targetHigh);
  meter('#subMeter','마찰 열 지수',s.heat,0,this.heatLimit,'과열 기준 '+this.heatLimit);
  const p=$('#special');p.className='point-track grind-track';p.style.gridTemplateColumns='repeat('+GRIND_N+',minmax(0,1fr))';
  const html=s.values.map((v,j)=>'<div class="point-tile '+(grindInBand(v,this)?'hit-good':v>this.targetHigh?'hit-miss':'')+(i===j?' target-now':'')+'"><span class="point-label">'+(j+1)+'구간</span><strong>'+round(v)+'</strong><div class="mini-meter"><i class="zone-band" style="left:'+this.targetLow+'%;width:'+(this.targetHigh-this.targetLow)+'%"></i><i class="zone-pin" style="left:'+v+'%"></i></div></div>').join('');if(p.innerHTML!==html)p.innerHTML=html;
  if(active)status(s.heat>this.heatLimit?'과열 · 손을 떼서 냉각':s.holding&&i>=0?'연삭 중 · '+(i+1)+'구간':good===GRIND_N?'목표 충족 · 작업 종료 가능':'표면 가공 준비','적정 '+good+' / '+GRIND_N+' · 과열 '+round(s.overheat)+'초');
 },
 draw(t,s){drawGrindScene(t,s)}
};
function drawGrindScene(t,s){
 room45(t,'metal');const z=GRIND_WORK,w=z.w/GRIND_N,selected=active?grindZone(s.pos):-1,working=active&&s.holding&&selected>=0;
 rect(46,35,228,102,'#302b28');rect(49,38,222,96,'#646762');rect(51,40,218,92,'#3a403f');for(const x of [54,265])for(const y of [43,128])circleScreen(x,y,2,'#c5b49a','#292521',1);
 castText(160,29,'회전 연삭기 · 표면 가공','#f2d2a4',9);
 // Each material segment has a visible excess thickness; the green band is the intended contour.
 const base=73,edge=109,scale=.30,mat=game?.profileMaterial?.color,tone=mat&&mat!=='#a2aaa3'?mat:'#a2b0ad';
 poly([[38,83],[57,83],[57,98],[38,98],[33,94],[33,87]],'#728187');rect(35,86,19,3,'#c2c9c0');
 for(let i=0;i<GRIND_N;i++){
  const x=z.x+i*w,v=s.values[i],target=grindInBand(v,game),bad=v>game.targetHigh,top=base+(v-75)*scale;
  rect(x,55,w,68,selected===i?'#5b5350':'#434846');
  rect(x+2,edge-26, w-4,26,'#6a7c80');
  poly([[x+1,edge],[x+1,top],[x+w*.25,top-2],[x+w*.52,top+1],[x+w*.76,top-1],[x+w-1,top],[x+w-1,edge]],target?'#b9cbc0':bad?'#8f7a6e':tone);
  rect(x+2,base+(game.targetLow-75)*scale,w-4,Math.max(2,(game.targetHigh-game.targetLow)*scale),'#83bb8077');
  rect(x+2,base+(game.targetLow-75)*scale,w-4,1,'#b6e49d');rect(x+2,edge-4,w-4,2,'#d1d9d1');
  if(bad)rect(x+3,edge-2,w-6,2,'#e18c65');
  if(s.heat>game.heatLimit&&selected===i)rect(x+1,top,w-2,edge-top,'#e2774c40');
  if(selected===i){ctx.strokeStyle='#ffdfa0';ctx.lineWidth=1;ctx.strokeRect(x+1,55,w-2,68)}
  castText(x+w/2,119,(i+1)+' · '+Math.round(v),target?'#c6e9b0':bad?'#f7aa8b':'#e8d7b1',7);
 }
 const p=selected>=0?s.pos:{x:285,y:91};const x=clamp(p.x,24,296),y=clamp(p.y,22,141),spin=working?t*20:0;
 ctx.save();ctx.translate(x,y);
 rect(-12,-8,41,16,'#292827');rect(5,-7,27,14,'#8b5935');rect(8,-5,21,5,'#cf965e');rect(29,-5,7,10,'#474b48');
 circleScreen(-5,2,15,'#2d3333','#231e1a',3);circleScreen(-6,0,13,working?'#c0c8c1':'#838f8d','#5a655f',2);
 for(let i=0;i<12;i++){const a=i*Math.PI/6+spin;ctx.strokeStyle=i%2?'#dbe2d7':'#6d7875';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-6+Math.cos(a)*4,Math.sin(a)*4);ctx.lineTo(-6+Math.cos(a)*12,Math.sin(a)*12);ctx.stroke()}
 circleScreen(-6,0,3,'#4d5a59','#c6d3ce',1);ctx.restore();
 if(working){for(let i=0;i<16;i++){const f=(i*.073+t*1.8)%1,a=-2.5+i%5*.26;rect(x+Math.cos(a)*f*42,y+Math.sin(a)*f*42,1+(i%3===0),1,i%3?'#f4ad5f':'#fff2b0')}}
 castText(113,155,working?'연삭 중 · 손을 떼면 냉각':'좌클릭 유지 · 구간 이동','#e8cfa8',9);
}
