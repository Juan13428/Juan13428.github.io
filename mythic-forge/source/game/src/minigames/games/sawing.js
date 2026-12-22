// All pieces remain in the same planar coordinates; each new cut splits one chosen polygon.
const SAW_W=82,SAW_D=48,SAW_Z=0,SAW_RECT=[[-82,-48],[82,-48],[82,48],[-82,48]],SAW_DROP={x:16,y:144,w:190,h:30},SAW_EPS=.001,SAW_STROKE_TIME=.6,SAW_STROKE_GAP=.10;
const sawDist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const sawArea=p=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0))/2;
function sawPointIn(p,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside}
function sawProjection(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],d=dx*dx+dy*dy,u=d?clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/d,0,1):0,q=[a[0]+u*dx,a[1]+u*dy];return{q,u,d:sawDist(p,q)};}
const sawSegDist=(p,a,b)=>sawProjection(p,a,b).d;
function sawNearest(p,poly){let best=null,t=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],len=sawDist(a,b),h=sawProjection(p,a,b);if(!best||h.d<best.d)best={...h,t:t+h.u*len};t+=len;}return{...best,length:t}}
function sawEdge(p,poly=SAW_RECT){return sawNearest(p,poly).d<SAW_EPS}
function sawContains(p,poly){return sawPointIn(p,poly)||sawEdge(p,poly)}
function sawBoundaryCorners(a,b,poly){const A=sawNearest(a,poly),B=sawNearest(b,poly),length=A.length,start=A.t,end=start+(B.t-start+length)%length;let t=0;const out=poly.map((p,i)=>{const q={p,t:t<=start+SAW_EPS?t+length:t};t+=sawDist(p,poly[(i+1)%poly.length]);return q;});return out.filter(q=>q.t<end-SAW_EPS).sort((a,b)=>a.t-b.t).map(q=>q.p.slice())}
function sawSegmentInside(a,b,poly){const n=Math.max(2,Math.ceil(sawDist(a,b)/.65));for(let i=1;i<n;i++){const f=i/n,p=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];if(!sawPointIn(p,poly)&&!sawEdge(p,poly))return false;}return true}
function sawSplit(path,poly=SAW_RECT){
 if(path.length<2||path.length>3||!sawEdge(path[0],poly)||!sawEdge(path.at(-1),poly)||sawDist(path[0],path.at(-1))<2)return null;
 if(path.length===3&&(!sawPointIn(path[1],poly)||sawEdge(path[1],poly)||sawDist(path[0],path[1])<2||sawDist(path[1],path[2])<2))return null;
 for(let i=1;i<path.length;i++)if(!sawSegmentInside(path[i-1],path[i],poly))return null;
 const a=path[0],b=path.at(-1),p=[...path,...sawBoundaryCorners(b,a,poly)],q=[...path.slice().reverse(),...sawBoundaryCorners(a,b,poly)];
 if(sawArea(p)<8||sawArea(q)<8||Math.abs(sawArea(p)+sawArea(q)-sawArea(poly))>.05)return null;
 return [p,q].map((poly,i)=>({id:i,poly,removed:false}));
}
function sawTarget(mode){
 if(mode===2){const left=[[-34,-48],[-18,0],[-40,48]],right=[[34,-48],[18,0],[40,48]];return{paths:[left,right],path:left,keep:[...left,...right.slice().reverse()]};}
 const path=mode===1?[[17,-48],[-8,0],[25,48]]:[[-15,-48],[24,48]],shapes=sawSplit(path);
 return{paths:[path],path,keep:shapes.find(p=>sawPointIn([-80,0],p.poly)).poly};
}
function sawSample(path,fn){let sum=0,count=0;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(sawDist(a,b)/2));for(let j=0;j<n;j++){const f=(j+.5)/n;sum+=fn([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);count++;}}return count?sum/count:0}
function sawPrecisionPaths(actual,target,tol,falloff){if(!actual.length||!target.length)return 0;const dist=(p,paths)=>Math.min(...paths.flatMap(path=>path.slice(1).map((b,i)=>sawSegDist(p,path[i],b))));const score=(a,b)=>mean(a.map(path=>sawSample(path,p=>clamp(1-Math.max(0,dist(p,b)-tol)/falloff,0,1))));return Math.round((score(actual,target)+score(target,actual))*.5*100)}
const sawPrecision=(a,b,t,f)=>sawPrecisionPaths([a],[b],t,f);
function sawShapeMatchMany(actual,target){let both=0,either=0;for(let y=-47;y<48;y+=2)for(let x=-81;x<82;x+=2){const a=actual.some(poly=>sawPointIn([x,y],poly)),b=sawPointIn([x,y],target);if(a||b)either++;if(a&&b)both++;}return either?Math.round(both/either*100):0}
const sawShapeMatch=(a,b)=>sawShapeMatchMany(a?[a]:[],b);
function sawSnap(p,range,joint=null,poly=SAW_RECT){if(joint&&sawDist(p,joint)<=range)return joint.slice();const h=sawNearest(p,poly);return !sawPointIn(p,poly)||h.d<=range?h.q:p.slice()}
// First and third markers are always projected onto the remaining polygon boundary.
function sawCutPoint(p,poly,first,partial,range){return !first||partial?sawNearest(p,poly).q:sawSnap(p,range,null,poly)}
// A stroke always starts at the chosen outer boundary and ends at the joint.
function sawNow(){return typeof elapsed==='number'?elapsed:0}
function sawStrokePlan(a,b,at,speed=1){return{a:a.slice(),b:b.slice(),at,end:at+SAW_STROKE_TIME/speed}}
function sawProgress(stroke,now){return clamp((now-stroke.at)/(stroke.end-stroke.at),0,1)}
// Retiming preserves the currently drawn fraction and the fixed gap between strokes.
function sawRetime(strokes,now,speed){
 const duration=SAW_STROKE_TIME/speed,result=[];
 for(const old of strokes){
  if(old.end<=now){result.push(old);continue;}
  let at=old.at;
  if(now>=old.at)at=now-sawProgress(old,now)*duration;
  else if(result.length)at=result.at(-1).end+SAW_STROKE_GAP;
  result.push({...old,at,end:at+duration});
 }
 return result;
}
function sawFrame(strokes,now){
 for(let i=0;i<strokes.length;i++){const stroke=strokes[i];if(now>=stroke.at&&now<stroke.end){const f=sawProgress(stroke,now);return{...stroke,index:i,progress:f,point:stroke.a.map((v,j)=>v+(stroke.b[j]-v)*f)};}}
 return null;
}
function sawScreen(p){return P(p[0],p[1],0)}
function sawWorld(p){const a=P(0,0),x=P(1,0),y=P(0,1);return[(p.x-a[0])/(x[0]-a[0]),(p.y-a[1])/(y[1]-a[1])]}
function sawDrop(p){return p.x>=SAW_DROP.x&&p.x<=SAW_DROP.x+SAW_DROP.w&&p.y>=SAW_DROP.y&&p.y<=SAW_DROP.y+SAW_DROP.h;}
function sawOriginalEdge(a,b){return (Math.abs(a[0]-b[0])<SAW_EPS&&Math.abs(Math.abs(a[0])-SAW_W)<SAW_EPS)||(Math.abs(a[1]-b[1])<SAW_EPS&&Math.abs(Math.abs(a[1])-SAW_D)<SAW_EPS)}
function sawRetainedEdges(pieces){return pieces.flatMap(p=>p.poly.map((a,i)=>[a,p.poly[(i+1)%p.poly.length]]).filter(([a,b])=>!sawOriginalEdge(a,b)))}
const GAME={
 id:'sawing',material:'wood',materialName:'목재',tool:'saw',manualFinish:true,targetBend:2,tolerance:4,snapDistance:5,falloff:20,shapeWeight:40,strokeSpeed:1,
 intro:'원하는 형태가 남을 때까지 자르고 불필요한 조각을 반복해서 버리자.',
 guide:'첫 점은 테두리에 고정돼. 두 번째 점을 다른 테두리에 찍으면 바로 절단하고, 내부에 찍으면 세 번째 점을 테두리에 찍은 다음 양쪽에서 접합점으로 톱질해. 조각이 하나 남을 때까지 불필요한 조각을 폐기 영역으로 끌어다 버려. 우클릭으로 미완성 선을 취소하고, 작업 종료로 판정해.',
 ready:'목재 테두리에 첫 점을 찍어. 마우스 위치에서 가장 가까운 테두리에 포인터가 붙어.',
 labels:{line:'절단선 정밀도',shape:'남긴 목재 일치도',cuts:'절단 횟수',segments:'절단선 수',discard:'폐기 조각 수',remaining:'남은 조각 수',verdict:'도전 판정'},
 reset(){return{target:this.profileGeometry&&this.profileGeometry.paths&&this.targetBend===(typeof ForgeProfiles!=='undefined'?ForgeProfiles.current?.shape.params?.targetBend:undefined)?structuredClone(this.profileGeometry):sawTarget(this.targetBend),first:null,partial:null,selected:null,pieces:[{id:0,poly:SAW_RECT.map(p=>p.slice()),removed:false}],nextId:1,hover:null,drag:null,pending:null,discarded:0,cuts:0,segments:0,cutFx:[],cutPending:null,judged:false,line:0,shape:0};},
 settings(){setupTuning(this,[{...tune('targetBend','목표 형태',0,2,1,'',true),format:v=>['직선','꺾인선','양면 재단'][v]},tune('tolerance','절단 판정 반폭',1,12,1,'칸'),tune('snapDistance','두 번째 점 경계 스냅 거리',1,12,1,'칸'),tune('falloff','영역 밖 감점 거리',5,50,1,'칸'),tune('shapeWeight','남긴 형태 점수 비중',10,80,5,'%'),tune('strokeSpeed','톱질 연출 속도',.25,3,.05,'배')],'형태 변경은 다음 시도부터. 첫째·셋째 점은 테두리에 고정되고 둘째 점만 내부에 찍을 수 있어. 조각을 하나만 남긴 뒤 다시 절단할 수 있어. 연출 속도는 실시간 적용돼(1배 = 한 선 0.6초).');},
 onTune(k,before){
  if(!active&&!finished&&(k==='targetBend'||k==='reset'))state=this.reset();
  if(active&&state.cutPending&&(k==='strokeSpeed'||k==='reset')&&before?.strokeSpeed!==this.strokeSpeed){
   state.cutFx=sawRetime(state.cutFx,sawNow(),this.strokeSpeed);state.cutPending.end=state.cutFx.at(-1).end;
  }
  this.recalc();
 },
 living(){return state.pieces.filter(p=>!p.removed)},
 chosen(){return this.living().find(p=>p.id===state.selected)},
 canSaw(){return !state.cutPending&&this.living().length===1},
 eventPoint(e){const r=$('#sceneWrap').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*320,y:(e.clientY-r.top)/r.height*180};},
 point(p){if(!this.canSaw())return null;const piece=this.chosen()||this.living()[0],world=sawWorld(p),q=sawCutPoint(world,piece.poly,state.first,state.partial,this.snapDistance);return{point:q,piece:piece.id,d:sawDist(world,q)}},
 erase(){if(!active||!this.canSaw()||(!state.first&&!state.partial))return false;state.first=null;state.partial=null;state.selected=null;state.cutFx=[];say('미완성 절단선을 취소했어. 테두리에 첫 점을 다시 찍어.');return true;},
 selectPoint(p,pieceId=null){
  if(!active||!p||!this.canSaw())return false;const piece=this.living()[0];if(pieceId!==null&&piece.id!==pieceId)return false;
  const edge=x=>sawEdge(x,piece.poly),q=sawCutPoint(p,piece.poly,state.first,state.partial,this.snapDistance);
  if(state.partial){
   if(this.cut([...state.partial,q]))return true;
   say('목재를 나눌 수 있는 다른 테두리에 세 번째 점을 찍어.');return false;
  }
  if(!state.first){state.selected=piece.id;state.first=q;say('두 번째 점: 테두리면 직선 절단, 내부면 꺾인선 준비.');return true;}
  const a=state.first,b=q;
  if(sawDist(a,b)<2){say('두 점 사이에 간격이 필요해.');return false;}
  if(!sawSegmentInside(a,b,piece.poly)){say('선은 선택한 목재 조각 안에만 있어야 해.');return false;}
  if(edge(b)){if(this.cut([a,b]))return true;say('조각을 나눌 수 있는 다른 테두리에 찍어.');return false;}
  state.partial=[a,b];state.first=null;say('세 번째 점을 테두리에 찍으면 두 번의 톱질 연출이 시작돼.');return true;
 },
 cut(path){
  if(!active||!this.canSaw())return false;const piece=this.chosen();if(!piece)return false;const children=sawSplit(path,piece.poly);if(!children)return false;
  const now=sawNow();
  if(path.length===2){state.cutFx=[sawStrokePlan(path[0],path[1],now,this.strokeSpeed)];}
  else{
   const first=sawStrokePlan(path[0],path[1],now,this.strokeSpeed);
   state.cutFx=[first,sawStrokePlan(path[2],path[1],first.end+SAW_STROKE_GAP,this.strokeSpeed)];
  }
  state.cutPending={piece,children,path,end:state.cutFx.at(-1).end};state.first=null;state.partial=null;state.selected=null;state.hover=null;
  this.cursor();say(path.length===3?'양쪽 테두리에서 접합점까지 톱질하는 중.':'테두리에서 반대쪽 테두리까지 톱질하는 중.');return true;
 },
 tick(dt,now){
  const cut=state.cutPending;if(!cut||now+1e-8<cut.end)return;
  const i=state.pieces.indexOf(cut.piece);state.pieces.splice(i,1,...cut.children.map(p=>({...p,id:state.nextId++})));
  state.cuts++;state.segments+=cut.path.length-1;state.cutPending=null;state.cutFx=[];this.recalc();this.cursor();
  say('절단 완료! 버릴 조각을 폐기 영역으로 끌어 놓아. 하나만 남기면 다시 절단할 수 있어.');
 },
 pieceAt(p){const q=sawWorld(p);return this.living().find(piece=>sawContains(q,piece.poly))},
 discard(id){if(!active||state.cutPending||this.living().length<2)return false;const piece=this.living().find(p=>p.id===id);if(!piece)return false;piece.removed=true;state.discarded++;state.drag=null;this.recalc();this.cursor();say(this.canSaw()?'조각 하나 남음 · 다시 테두리에 첫 점을 찍어.':'불필요한 조각을 더 버려서 하나만 남겨.');return true;},
 cursor(){const w=$('#sceneWrap');w.classList?.toggle('saw-cutting',active&&!!state.cutPending);w.classList?.toggle('saw-discard',active&&!state.cutPending&&this.living().length>1);w.classList?.toggle('saw-dragging',active&&!!state.drag);},
 controls(){
  const wrap=$('#sceneWrap');if(this.pointerAbort)this.pointerAbort.abort();this.pointerAbort=new AbortController();const signal=this.pointerAbort.signal;
  wrap.classList.add('saw-surface');wrap.setAttribute('aria-label','목재 작업대. 첫째·셋째 점은 테두리에 고정. 두 점 또는 세 점으로 절단. 조각이 두 개면 드래그로 폐기. 우클릭으로 미완성 선 취소.');this.cursor();
  wrap.addEventListener('pointermove',e=>{if(!active)return;const p=this.eventPoint(e);state.hover=p;const d=state.pending;if(d&&d.mode==='discard'&&d.pointer===e.pointerId&&d.piece!==null&&!this.canSaw()&&Math.hypot(p.x-d.start.x,p.y-d.start.y)>4){state.drag={piece:d.piece,dx:p.x-d.start.x,dy:p.y-d.start.y};}else if(d&&state.drag&&d.pointer===e.pointerId){state.drag.dx=p.x-d.start.x;state.drag.dy=p.y-d.start.y;}this.cursor();},{signal});
  wrap.addEventListener('pointerleave',()=>{if(!state.pending)state.hover=null},{signal});
  wrap.addEventListener('pointerdown',e=>{if(!active||state.cutPending||e.target.closest('button')||(e.pointerType==='mouse'&&e.button!==0)||state.pending)return;const p=this.eventPoint(e);state.hover=p;const mode=this.canSaw()?'saw':'discard',piece=mode==='discard'?this.pieceAt(p)?.id??null:null;state.pending={pointer:e.pointerId,start:p,piece,mode};e.preventDefault();try{wrap.setPointerCapture(e.pointerId)}catch{}},{signal});
  wrap.addEventListener('pointerup',e=>{
   const d=state.pending;if(!active||!d||d.pointer!==e.pointerId)return;const p=this.eventPoint(e),drag=state.drag,travel=Math.hypot(p.x-d.start.x,p.y-d.start.y);state.pending=null;state.drag=null;
   try{if(wrap.hasPointerCapture(e.pointerId))wrap.releasePointerCapture(e.pointerId)}catch{}
   if(d.mode==='discard'){if(d.piece!==null&&(drag||travel>4)){if(sawDrop(p))this.discard(d.piece);else say('폐기 영역 밖에 놓으면 조각이 돌아가.');}else say('조각을 폐기 영역으로 끌어 놓아.');}
   else if(this.canSaw()){const q=this.point(p);if(q)this.selectPoint(q.point,q.piece);}
   this.cursor();
  },{signal});
  wrap.addEventListener('contextmenu',e=>{if(!active)return;e.preventDefault();if(this.canSaw())this.erase();},{signal});
  const stop=()=>{state.pending=null;state.drag=null;state.hover=null;this.cursor();};wrap.addEventListener('pointercancel',stop,{signal});wrap.addEventListener('lostpointercapture',stop,{signal});this.holdEnd=stop;
  sceneButton('eraseSaw','미완성 절단선 취소 (우클릭)',{x:237,y:5,w:76,h:18},'선 취소 · 우클릭','finish-action').onclick=()=>this.erase();
  sceneButton('finishSaw','작업 종료',{x:218,y:146,w:94,h:26},'작업 종료','finish-action').onclick=()=>this.complete();
  this.key=k=>{if(k==='Space'){this.complete();return true}return false};
 },
 recalc(){const pieces=this.living();state.line=sawPrecisionPaths(sawRetainedEdges(pieces),state.target.paths,this.tolerance,this.falloff);state.shape=sawShapeMatchMany(pieces.map(p=>p.poly),state.target.keep);},
 complete(){
  if(!active||state.judged||state.cutPending)return;state.judged=true;state.first=null;state.partial=null;state.selected=null;state.cutFx=[];this.recalc();const line=state.line,shape=state.shape,score=!state.cuts?0:!state.discarded?Math.min(35,Math.round(line*.35)):Math.round(line*(100-this.shapeWeight)/100+shape*this.shapeWeight/100),finalScore=shape<50?Math.min(49,score):score,verdict=!state.cuts?'미절단':!state.discarded?'미폐기':shape<50?'보존 조각 오류':finalScore>=90?'정밀 재단':finalScore>=60?'적정 재단':'재단 오차';
  finish(finalScore,{line,shape,cuts:state.cuts,segments:state.segments,discard:state.discarded,remaining:this.living().length,verdict});
  $('#resultTitle').textContent=verdict;status(verdict,finalScore+'점');say('절단선 '+line+'점 · 남긴 목재 형태 '+shape+'점');
 },
 timeout(){this.complete()},
 ui(){
  simpleMeter('#mainMeter','절단선 정밀도',state.line,state.cuts?state.line+'점':'절단 후 계산');simpleMeter('#subMeter','남긴 형태 일치도',state.cuts?state.shape:0,state.cuts?state.shape+'점 · 폐기 '+state.discarded+'개':'목표 형태에 맞춰 재단');
  if(active){this.cursor();const canSaw=this.canSaw(),erase=$('#eraseSaw'),end=$('#finishSaw');if(erase)erase.disabled=!canSaw||(!state.first&&!state.partial);if(end)end.disabled=!!state.cutPending;
   const fx=sawFrame(state.cutFx,sawNow()),detail=state.cutPending?(fx?'톱질 '+(fx.index+1)+' / '+state.cutFx.length:'다음 톱질 준비'):state.partial?'세 번째 점 확정 후 톱질 시작':canSaw?state.cuts+'회 절단 · '+state.discarded+'개 폐기':'남은 조각 '+this.living().length+'개 · 1개까지 폐기';
   status(state.cutPending?'톱질 중':!canSaw?(state.drag?'폐기할 조각 이동':'조각 폐기 · 톱질 잠김'):state.partial?'세 번째 점 · 테두리':state.first?'두 번째 점 · 내부 또는 테두리':'첫 번째 점 · 테두리',detail);
  }
 },
 draw(t,s){sawing45(t,s)}
};
function sawStroke(path,color,width=1,dash=[],world=false){if(!path.length)return;ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.setLineDash(dash);if(world){const o=P(0,0),a=P(1,0),b=P(0,1);ctx.translate(...o);ctx.scale(a[0]-o[0],b[1]-o[1]);}ctx.beginPath();path.forEach((p,i)=>{const q=world?p:sawScreen(p);if(i)ctx.lineTo(...q);else ctx.moveTo(...q)});ctx.stroke();ctx.restore();}
function sawDrawPiece(piece,dx=0,dy=0,highlight=false,target=null){
 const p=piece.poly;ctx.save();ctx.translate(dx,dy);face(p,highlight?'#c18c57':'#ad7c50');ctx.save();ctx.beginPath();p.forEach((v,i)=>{const q=sawScreen(v);if(i)ctx.lineTo(...q);else ctx.moveTo(...q)});ctx.closePath();ctx.clip();
 for(let y=-44;y<=46;y+=6)line45([-82,y,0],[82,y,0],y%4?'#93643a':'#cda06e');
 if(target){face(target.keep,'#7fba7945');for(const path of target.paths){sawStroke(path,'#9fd28485',game.tolerance*2,[],true);sawStroke(path,'#c9eb9c',1,[3,2],true);for(const point of path){const q=sawScreen(point);rect(q[0]-2,q[1]-2,4,4,'#b0d990');}}}
 ctx.restore();sawStroke([...p,p[0]],highlight?'#ffe2a0':'#533925',highlight?2:2.1);ctx.restore();
}
function sawPointMark(p,kind){const [x,y]=sawScreen(p);rect(x-3,y-3,7,7,'#30231b');rect(x-2,y-2,5,5,kind);rect(x-1,y-1,3,3,'#fff0bf');}
function drawSawScene(t,s){
 room45(t,'wood');box45(-87,-52,0,174,104,0,['#504439','#6d5c4a','#332821']);
 const d=SAW_DROP,hot=!!s.drag&&sawDrop(s.hover||{x:-1,y:-1});rect(d.x-2,d.y-2,d.w+4,d.h+4,'#251b17');rect(d.x,d.y,d.w,d.h,hot?'#665333':'#34281f');ctx.save();ctx.strokeStyle=hot?'#f7d38d':'#a68053';ctx.setLineDash([4,3]);ctx.strokeRect(d.x+2,d.y+2,d.w-4,d.h-4);ctx.restore();castText(111,156,'폐기 영역','#f0d6a6',10);castText(111,168,s.discarded+'개 폐기 · 조각 끌어 놓기','#bca58c',7);
 const live=s.pieces.filter(p=>!p.removed),canSaw=live.length===1&&!s.cutPending,hover=active&&s.hover&&canSaw?game.point(s.hover):null,grabbed=active&&s.hover&&live.length>1?game.pieceAt(s.hover):null;
 for(const p of live){if(s.drag?.piece===p.id)continue;sawDrawPiece(p,0,0,s.selected===p.id||hover?.piece===p.id||grabbed?.id===p.id,active||!finished?s.target:null);}
 if(s.drag){const p=live.find(p=>p.id===s.drag.piece);if(p)sawDrawPiece(p,s.drag.dx,s.drag.dy,true);}
 if(!s.cuts&&!s.cutFx.length){const center=sawScreen(s.target.paths.length===2?[0,-5]:[-46,-6]);castText(...center,'남길 목재','#ddf5bf',9);}
 if(canSaw&&s.partial){sawStroke(s.partial,'#302019',3);sawStroke(s.partial,'#ffd18b',1);s.partial.forEach(p=>sawPointMark(p,'#edbd75'));}
 if(canSaw&&s.first)sawPointMark(s.first,'#ffcf71');
 const anchor=s.partial?.at(-1)||s.first;if(active&&canSaw&&hover&&!s.drag){if(anchor)sawStroke([anchor,hover.point],'#ffe6a1',1,[3,2]);sawPointMark(hover.point,anchor?'#edc674':'#d9b882');}
 // Draw the completed kerf progressively, before exposing separable pieces.
 if(active&&s.cutFx.length&&!s.drag){
  const now=sawNow(),f=sawFrame(s.cutFx,now);
  if(s.cutPending)sawStroke(s.cutPending.path,'#ffe6a1',1,[3,2]);
  for(const stroke of s.cutFx){
   if(now<stroke.at)continue;
   const progress=sawProgress(stroke,now),end=stroke.a.map((v,i)=>v+(stroke.b[i]-v)*progress);
   sawStroke([stroke.a,end],'#4f3120',2);sawStroke([stroke.a,end],'#e0b080',.6);
  }
  if(f){const q=sawScreen(f.point),aa=sawScreen(f.a),bb=sawScreen(f.b);ctx.save();ctx.translate(...q);ctx.rotate(Math.atan2(bb[1]-aa[1],bb[0]-aa[0]));ctx.translate(Math.sin(f.progress*SAW_STROKE_TIME*40)*2,0);poly([[-12,-6],[10,-5],[14,-1],[-12,2]],'#c0c6bf');rect(-20,-7,9,10,'#65412c');for(let i=0;i<6;i++)poly([[-11+i*4,1],[-8+i*4,1],[-10+i*4,4]],'#d4d6c5');ctx.restore();}
 }
}
