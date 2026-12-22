// The remaining material is represented by two unfilled edge markers, not a progress fill.
// Center translation and gap reduction are adjustable independently.
const POLISH_ZONE={x:55,y:36,w:210,h:96},POLISH_EPS=1e-8;let POLISH_BLADE={x:53,y:15};
const polishInside=p=>p.x>=POLISH_ZONE.x&&p.x<=POLISH_ZONE.x+POLISH_ZONE.w&&p.y>=POLISH_ZONE.y&&p.y<=POLISH_ZONE.y+POLISH_ZONE.h;
function polishPosition(p){const z=POLISH_ZONE,b=POLISH_BLADE;return{x:clamp(p.x,z.x+b.x,z.x+z.w-b.x),y:clamp(p.y,z.y+b.y,z.y+z.h-b.y)}}
function polishBand(g){return{lo:g.targetCenter-g.targetHalfWidth,hi:g.targetCenter+g.targetHalfWidth}}
function polishInBand(s,b){return s.lo>=b.lo-POLISH_EPS&&s.hi<=b.hi+POLISH_EPS}
function polishScore(s,b,falloff){if(polishInBand(s,b))return 100;const dist=v=>Math.max(b.lo-v,v-b.hi,0);return Math.min(99,Math.round(clamp(100-(dist(s.lo)+dist(s.hi))*50/Math.max(1,falloff))))}
function polishEnd(s,b){if(polishInBand(s,b))return 'perfect';if(s.hi-s.lo<=POLISH_EPS)return 'met';return null}
// Center translation and narrowing are independent, in gauge units per mouse travel unit.
// Intersect the two edge inequalities to detect the earliest perfect result during a stroke.
function polishEntry(s,b,vLo,vHi,maxTravel){
 let start=0,end=maxTravel;
 for(const [value,velocity,target] of [[s.lo,vLo,b.lo],[-s.hi,-vHi,-b.hi]]){
  if(Math.abs(velocity)<POLISH_EPS){if(value<target-POLISH_EPS)return null;continue}
  const t=(target-value)/velocity;
  if(velocity>0)start=Math.max(start,t);else end=Math.min(end,t);
 }
 return start<=end+POLISH_EPS&&start<=maxTravel+POLISH_EPS?clamp(start,0,maxTravel):null;
}
function polishWear(s,b,distance,centerRate,gapRate){
 if(distance<=0||s.reason)return 0;
 const gap=Math.max(0,s.hi-s.lo),dir=s.side==='left'?-1:1,c=(s.lo+s.hi)/2;
 const vLo=dir*centerRate+gapRate/2,vHi=dir*centerRate-gapRate/2;
 let travel=Math.min(distance,gapRate>0?gap/gapRate:distance);
 const entry=polishEntry(s,b,vLo,vHi,travel);
 if(entry!==null)travel=entry;
 const removed=Math.min(gap,travel*gapRate),width=Math.max(0,gap-removed);
 const center=clamp(c+dir*centerRate*travel,width/2,100-width/2);
 s.lo=center-width/2;s.hi=center+width/2;
 if(width<=POLISH_EPS)s.lo=s.hi=center;
 if(dir<0)s.leftWear+=removed;else s.rightWear+=removed;
 s.reason=polishEnd(s,b);return travel;
}
function polishMove(s,b,p,centerRate,gapRate,held){const inside=polishInside(p),next=polishPosition(p);let travel=0;
 if(held&&inside&&s.lastInside)travel=polishWear(s,b,Math.abs(next.y-s.pos.y),centerRate,gapRate);
 s.pos=next;s.lastInside=inside;return travel;
}
const GAME={
 id:'sharpening',material:'steel-blade',materialName:'가공된 칼날',tool:'whetstone',manualFinish:true,
 centerRate:.095,gapRate:.15,initialWidth:80,targetCenter:50,targetHalfWidth:8,falloff:35,
 intro:'칼날을 숫돌 위에서 위아래로 문질러 양쪽 눈금을 초록 판정 구간에 맞추자.',
 guide:'숫돌 위에서 마우스를 움직여 칼날을 옮겨. 좌클릭을 누른 채 위아래로 문지르면 현재 면이 연마돼. 우클릭 또는 면 전환 버튼으로 반대쪽을 갈 수 있어. 선택한 면 방향으로 연마 영역의 중심이 이동하고 간격이 줄어들어. 초록 구간에 모두 들어가거나 서로 만나면 자동 종료돼.',
 ready:'숫돌 위에서 좌클릭을 누르고 위아래로 문질러. 우클릭으로 반대쪽 면을 선택해.',
 labels:{left:'왼쪽 눈금',right:'오른쪽 눈금',width:'남은 연마 폭',target:'적정 판정 구간',leftWear:'좌측면 연마량',rightWear:'우측면 연마량',reason:'종료 판정'},
 applyGeometry(g){POLISH_BLADE={x:53*g.scaleX,y:15*g.scaleY}},
 reset(){const b=polishBand(this);return{lo:50-this.initialWidth/2,hi:50+this.initialWidth/2,band:b,side:'left',pos:{x:160,y:84},lastInside:false,leftWear:0,rightWear:0,held:false,pointer:null,lastRub:-10,reason:null}},
 settings(){setupTuning(this,[tune('centerRate','눈금 중심 이동 속도',0,.5,.005,'칸'),tune('gapRate','눈금 간격 감소 속도',.01,.5,.005,'칸'),tune('initialWidth','초기 눈금 간격',40,98,2,'칸',true),tune('targetCenter','판정 영역 중심',30,70,1,'',true),tune('targetHalfWidth','판정 영역 반폭',3,18,1,'칸',true),tune('falloff','판정 영역 밖 감점 거리',10,75,1,'칸')],'두 속도는 마우스 이동 1칸 기준이며 실시간 조절 가능해. 중심 이동 속도가 간격 감소 속도의 절반보다 크면 두 눈금이 같은 방향으로 이동해. 게이지 양끝에서는 중심 위치만 제한돼. 초기 폭과 판정 구간은 다음 시도부터 적용돼.');},
 onTune(){if(!active&&!finished)state=this.reset()},
 eventPoint(e){const r=$('#sceneWrap').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*320,y:(e.clientY-r.top)/r.height*180}},
 flip(){if(!active)return;state.side=state.side==='left'?'right':'left';say(state.side==='left'?'좌측면 선택 · 연마 영역의 중심이 왼쪽으로 이동해.':'우측면 선택 · 연마 영역의 중심이 오른쪽으로 이동해.');this.ui()},
 move(p,held){if(!active)return;const amount=polishMove(state,state.band,p,this.centerRate,this.gapRate,held);if(amount>0){state.lastRub=performance.now()/1000;if(state.reason){this.complete();return;}}},
 release(){state.held=false;state.pointer=null;state.lastInside=false;},
 controls(){
  const wrap=$('#sceneWrap');this.pointerAbort?.abort();this.pointerAbort=new AbortController();const signal=this.pointerAbort.signal;
  wrap.classList.add('polish-surface');wrap.setAttribute('aria-label','숫돌 작업대. 좌클릭 세로 드래그로 연마, 우클릭으로 면 전환.');wrap.setAttribute('tabindex','0');
  const flip=sceneButton('polishFlip','반대쪽 면으로 전환 (Space)',{x:224,y:145,w:78,h:23},'면 전환 · 우클릭','finish-action');flip.onclick=()=>this.flip();
  wrap.addEventListener('pointerdown',e=>{if(!active||e.target.closest('button')||(e.pointerType==='mouse'&&e.button!==0)||state.pointer!==null)return;const p=this.eventPoint(e);if(!polishInside(p))return;e.preventDefault();this.move(p,false);state.held=true;state.pointer=e.pointerId;try{wrap.setPointerCapture(e.pointerId)}catch{}},{signal});
  wrap.addEventListener('pointermove',e=>{if(!active||e.target.closest('button')&&state.pointer===null)return;if(state.pointer!==null&&state.pointer!==e.pointerId)return;const p=this.eventPoint(e);if(state.held&&e.pointerType==='mouse'&&(e.buttons&1)===0)this.release();if(polishInside(p)||state.held)this.move(p,state.held);else state.lastInside=false;},{signal});
  wrap.addEventListener('pointerleave',()=>{if(!state.held)state.lastInside=false},{signal});
  const release=e=>{if(state.pointer!==e.pointerId)return;if(e.type==='pointerup'&&active)this.move(this.eventPoint(e),state.held);this.release();};
  for(const type of ['pointerup','pointercancel','lostpointercapture'])wrap.addEventListener(type,release,{signal});
  wrap.addEventListener('contextmenu',e=>{if(!active)return;e.preventDefault();if(polishInside(this.eventPoint(e)))this.flip();},{signal});
  this.holdEnd=()=>this.release();
 },
 key(k){if(k==='Space'){this.flip();return true;}if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(k)){state.lastInside=true;const y=clamp(state.pos.y+(k==='ArrowUp'||k==='KeyW'?-24:24),POLISH_ZONE.y+POLISH_BLADE.y,POLISH_ZONE.y+POLISH_ZONE.h-POLISH_BLADE.y);this.move({x:state.pos.x,y},true);return true;}return false},
 complete(){if(!active)return;const s=state,b=s.band,score=polishScore(s,b,this.falloff);finish(score,{left:round(s.lo),right:round(s.hi),width:round(s.hi-s.lo),target:b.lo+'–'+b.hi,leftWear:round(s.leftWear),rightWear:round(s.rightWear),reason:s.reason==='perfect'?'두 눈금 모두 적정':'눈금 맞물림'});const verdict=score===100?'완벽한 연마!':'눈금이 맞물려 연마 종료';status(verdict,score+'점');$('#resultTitle').textContent=verdict;say(score===100?'두 눈금이 모두 초록 판정 영역에 들어왔어. 100점!':'더 이상 연마할 수 없어. 최종 눈금 위치를 기준으로 '+score+'점이야.');},
 ui(){
  const s=state,b=s.band,l=round(s.lo),r=round(s.hi),w=round(s.hi-s.lo),p=$('#mainMeter');
  p.parentElement.classList.add('polish-hud');$('#subMeter').hidden=true;
  const html='<div class="label"><span>연마 판정</span><strong>남은 폭 '+w+'</strong></div><div class="meter polish-meter" role="img" aria-label="왼쪽 눈금 '+l+', 오른쪽 눈금 '+r+', 적정 '+b.lo+'에서 '+b.hi+'"><i class="target" style="left:'+b.lo+'%;width:'+(b.hi-b.lo)+'%"></i><i class="polish-tick tick-left" style="left:'+s.lo+'%"></i><i class="polish-tick tick-right" style="left:'+s.hi+'%"></i></div><div class="range-caption polish-caption"><span>왼쪽 눈금 <b>'+l+'</b></span><span>적정 '+b.lo+'–'+b.hi+'</span><span>오른쪽 눈금 <b>'+r+'</b></span></div>';
  if(p.polishMarkup!==html){p.innerHTML=html;p.polishMarkup=html;}
  const track=$('#special');track.className='point-track polish-faces';
  const tiles=[['left','좌측면',s.leftWear],['right','우측면',s.rightWear]].map(([id,name,wear])=>'<div class="point-tile'+(s.side===id?' target-now':'')+'"><span class="point-label">'+name+(s.side===id?' · 선택 중':'')+'</span><strong>연마량 '+round(wear)+'</strong></div>').join('');
  if(track.innerHTML!==tiles)track.innerHTML=tiles;
  const flip=$('#polishFlip');if(flip)updateSceneButton(flip,'반대쪽 면으로 전환 (Space)','면 전환 · 우클릭');
  if(active)status(s.side==='left'?'좌측면 연마':'우측면 연마',s.held?'마찰 중 · 위아래로 이동':'우클릭으로 면 전환');
 },
 draw(t,s){sharpening45(t,s)}
};
