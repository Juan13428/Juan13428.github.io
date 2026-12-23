// Fantasy gem faceting: one committed gesture per facet, geometrically clipped silhouette.
// This is a game abstraction, not a real lapidary recipe.
const GEM_C={x:160,y:84},GEM_RADIUS=65,GEM_EPS=1e-7;
const gemDot=(a,b)=>a.x*b.x+a.y*b.y;
const gemNormal=(i,n)=>{const a=-Math.PI/2+i*2*Math.PI/n;return{x:Math.cos(a),y:Math.sin(a)}};
const gemRotate=(v,a)=>({x:v.x*Math.cos(a)-v.y*Math.sin(a),y:v.x*Math.sin(a)+v.y*Math.cos(a)});
const gemScreen=p=>[GEM_C.x+p.x,GEM_C.y+p.y];
const gemScale=(p,a)=>({x:p.x*a,y:p.y*a});
function gemRaw(n){return Array.from({length:n*2},(_,j)=>{const geo=typeof game!=='undefined'?game?.profileGeometry:null,a=-Math.PI/2+j*Math.PI/n+(geo?.rotation||0)*Math.PI/180,base=j%2?70+((j*7)%5):65+((j*3)%4),r=65+(base-65)*(geo?.roughness||1);return{x:r*Math.cos(a),y:r*Math.sin(a)}})}
function gemClip(poly,n,d){
 const out=[];if(!poly.length)return out;
 for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=gemDot(a,n)-d,db=gemDot(b,n)-d,inside=da<=GEM_EPS,next=db<=GEM_EPS;
  if(inside)out.push({...a});if(inside!==next){const t=da/(da-db);out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t})}
 }
 return out;
}
function gemArea(poly){let a=0;for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length];a+=p.x*q.y-p.y*q.x;}return Math.abs(a)/2}
function gemGoal(n,depth){let p=gemRaw(n);for(let i=0;i<n;i++)p=gemClip(p,gemNormal(i,n),GEM_RADIUS-depth);return p;}
function gemGesture(v,i,s,g){
 const len=Math.hypot(v.x,v.y),normal=gemNormal(i,s.count),inward=gemScale(normal,-1);if(len<3)return null;
 const unit=gemScale(v,1/len),angle=Math.acos(clamp(gemDot(unit,inward),-1,1))*180/Math.PI,depthErr=Math.abs(len-s.depth);
 const perfect=angle<=g.angleTol+GEM_EPS&&depthErr<=g.depthTol+GEM_EPS;
 const angleLoss=Math.max(0,angle-g.angleTol)/g.angleFalloff,depthLoss=Math.max(0,depthErr-g.depthTol)/g.depthFalloff;
 const score=perfect?100:Math.min(99,Math.round(clamp(100-50*angleLoss-50*depthLoss)));
 // Do not cut on an outward gesture. Bound the simulated cut plane so the central table remains.
 const sign=normal.x*(-unit.y)-normal.y*(-unit.x),signed=sign>=0?angle:-angle;
 const n=gemRotate(normal,clamp(signed,-72,72)*Math.PI/180),d=clamp(gemDot(gemScale(normal,GEM_RADIUS),n)-len,19,80);
 return{angle,len,depthErr,score,perfect,n,d,valid:angle<90};
}
function gemApply(s,g,v){if(s.cuts.length>=s.count)return null;const i=s.cuts.length,judged=gemGesture(v,i,s,g);if(!judged)return null;
 const cut={...judged,i};if(cut.valid)s.poly=gemClip(s.poly,cut.n,cut.d);else{cut.score=0;cut.perfect=false;}
 s.cuts.push(cut);s.lastCut=cut;return cut;
}
function gemAverage(s){return Math.round(s.cuts.reduce((sum,c)=>sum+c.score,0)/s.count);}
const GAME={
 id:'gemcutting',material:'jade-crystal',materialName:'비취 원석',tool:'facet-cutter',manualFinish:true,
 faceCount:6,cutDepth:24,angleTol:12,depthTol:4,angleFalloff:40,depthFalloff:22,
 intro:'원석을 한 면씩 깎아 빛을 반사하는 보석으로 세공하자.',
 guide:'금빛 시작점을 잡고 초록 목표점까지 드래그한 뒤 놓아. 드래그 방향(각도)과 길이(깊이)가 모두 허용 범위면 해당 면은 100점. 잘못 깎은 면은 되돌릴 수 없고, 모든 면을 가공하면 판정돼. 키보드: 방향키로 각도·깊이 조절, Space로 확정.',
 ready:'금빛 시작점을 잡아 초록점 쪽으로 드래그해 첫 면을 세공해.',
 labels:{facets:'완료 면',perfect:'완벽 가공 면',angleError:'평균 각도 오차',depthError:'평균 깊이 오차',remaining:'남은 원석 면적',average:'평균 판정',success:'공정 판정'},
 reset(){const poly=gemRaw(this.faceCount);return{count:this.faceCount,depth:this.cutDepth,poly,cuts:[],rawArea:gemArea(poly),pointer:null,origin:null,vector:null,keyAngle:0,keyDepth:0,lastCut:null,impactAt:-99};},
 settings(){setupTuning(this,[tune('faceCount','세공 면 수',4,8,1,'면',true),tune('cutDepth','목표 절삭 깊이',15,33,1,'칸',true),tune('angleTol','각도 허용 오차',3,25,1,'°'),tune('depthTol','깊이 허용 오차',1,10,1,'칸'),tune('angleFalloff','각도 추가 감점 폭',15,70,1,'°'),tune('depthFalloff','깊이 추가 감점 폭',8,40,1,'칸')],'각도·깊이 두 조건을 모두 충족하면 면당 100점. 면 수와 목표 깊이는 다음 시도, 허용 오차와 감점 폭은 실시간 적용돼.');},
 onTune(k){if(!active&&!finished&&['faceCount','cutDepth','reset'].includes(k))state=this.reset();},
 startPoint(s=state){const p=gemScale(gemNormal(s.cuts.length%s.count,s.count),GEM_RADIUS);return{x:GEM_C.x+p.x,y:GEM_C.y+p.y}},
 positionStart(){const b=$('#gemStart');if(!b)return;if(state.cuts.length>=state.count){b.disabled=true;return;}const p=this.startPoint(),r=13;placeSceneButton(b,{x:p.x-r,y:p.y-r,w:r*2,h:r*2});},
 eventPoint(e){const r=$('#sceneWrap').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*320,y:(e.clientY-r.top)/r.height*180}},
 track(){const p=$('#special');p.className='point-track gem-facet-track';p.innerHTML=Array.from({length:state.count},(_,i)=>'<div class="point-tile" id="gemTile'+i+'"><span class="point-label">'+(i+1)+'면</span><strong id="gemScore'+i+'">대기</strong></div>').join('');},
 controls(){
  this.track();const w=$('#sceneWrap');this.pointerAbort?.abort();this.pointerAbort=new AbortController();const signal=this.pointerAbort.signal;
  w.classList.add('gem-surface');w.setAttribute('aria-label','보석 세공 작업대. 금빛 점에서 초록 목표점으로 방향과 길이를 맞춰 드래그합니다.');
  const b=sceneButton('gemStart','현재 면의 금빛 시작점, 목표점 방향으로 드래그',{x:0,y:0,w:26,h:26},'','gem-start');this.positionStart();
  b.addEventListener('pointerdown',e=>{if(!active||state.pointer!==null||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();state.origin=this.eventPoint(e);state.vector={x:0,y:0};state.pointer=e.pointerId;w.classList.add('gem-dragging');try{w.setPointerCapture(e.pointerId)}catch{};},{signal});
  w.addEventListener('pointermove',e=>{if(!active||state.pointer!==e.pointerId)return;if(e.pointerType==='mouse'&&(e.buttons&1)===0){this.release();return}const p=this.eventPoint(e);state.vector={x:p.x-state.origin.x,y:p.y-state.origin.y};},{signal});
  w.addEventListener('pointerup',e=>{if(state.pointer!==e.pointerId)return;if(active){const p=this.eventPoint(e),v={x:p.x-state.origin.x,y:p.y-state.origin.y};this.release();this.cut(v);}else this.release();},{signal});
  for(const event of ['pointercancel','lostpointercapture'])w.addEventListener(event,e=>{if(state.pointer===e.pointerId)this.release();},{signal});
  this.holdEnd=()=>this.release();
 },
 release(){if(!state)return;state.pointer=null;state.origin=null;state.vector=null;$('#sceneWrap')?.classList.remove('gem-dragging');},
 cut(v){if(!active)return;const cut=gemApply(state,this,v);if(!cut){say('조금 더 길게 드래그해서 절삭해.');return}
  state.impactAt=performance.now()/1000;state.vector=null;state.keyAngle=0;state.keyDepth=0;
  if(state.cuts.length===state.count){this.complete();return}
  say((cut.perfect?'완벽한 면 가공!':'세공 완료')+' · '+cut.score+'점 · 다음 면을 가공해.');this.positionStart();this.ui();
 },
 key(k){if(state.pointer!==null)return false;const s=state;if(k==='Space'){if(s.vector){const v=s.vector;this.cut(v)}else say('방향키로 깊이와 각도를 먼저 조절해.');return true}
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'].includes(k))return false;
  if(k==='ArrowLeft'||k==='KeyA')s.keyAngle-=5;if(k==='ArrowRight'||k==='KeyD')s.keyAngle+=5;
  if(k==='ArrowUp'||k==='KeyW')s.keyDepth+=3;if(k==='ArrowDown'||k==='KeyS')s.keyDepth-=3;
  s.keyAngle=clamp(s.keyAngle,-90,90);s.keyDepth=clamp(s.keyDepth,0,75);
  s.vector=gemScale(gemRotate(gemNormal(s.cuts.length,s.count),s.keyAngle*Math.PI/180),-s.keyDepth);return true;
 },
 complete(){if(!active)return;const s=state,score=gemAverage(s),count=s.cuts.length;finish(score,{facets:count+' / '+s.count,perfect:s.cuts.filter(c=>c.perfect).length+' / '+s.count,angleError:round(mean(s.cuts.map(c=>c.angle)))+'°',depthError:round(mean(s.cuts.map(c=>c.depthErr)))+'칸',remaining:Math.round(gemArea(s.poly)/s.rawArea*100)+'%',average:score,success:score>=80?'성공':'미달'});},
 ui(){
  const s=state,idx=s.cuts.length,p=idx<s.count&&s.vector?gemGesture(s.vector,idx,s,this):null;
  const ae=p?p.angle:0,d=p?p.len:0,dmax=65,angleMax=90;
  const a=Math.round(ae),l=round(d);
  const bar=(selector,label,value,max,lo,hi,caption,unit)=>{$(selector).innerHTML='<div class="label"><span>'+label+'</span><strong>'+(p?round(value)+unit:'—')+'</strong></div><div class="meter"><i class="target" style="left:'+lo/max*100+'%;width:'+(hi-lo)/max*100+'%"></i><i class="needle" style="left:'+clamp(value/max*100)+'%"></i></div><div class="range-caption"><span>'+caption+'</span><span>'+max+unit+'</span></div>';};
  bar('#mainMeter','절삭 각도 오차',ae,angleMax,0,this.angleTol,'허용 0–'+this.angleTol+'°','°');
  bar('#subMeter','절삭 깊이',d,dmax,Math.max(0,s.depth-this.depthTol),s.depth+this.depthTol,'목표 '+s.depth+' ± '+this.depthTol,'칸');
  if(!$('#gemTile'+(s.count-1))||$('#special').children.length!==s.count)this.track();
  for(let i=0;i<s.count;i++){const tile=$('#gemTile'+i),label=$('#gemScore'+i),cut=s.cuts[i];if(!tile||!label)continue;tile.className='point-tile '+(cut?cut.perfect?'hit-good':'hit-miss':i===idx&&active?'target-now':'waiting');label.textContent=cut?cut.score+'점':i===idx&&active?'가공 대상':'대기';}
  if(active)status(p?(p.perfect?'적정 각도·깊이 · 놓아서 확정':'절삭 조정 중'):'금빛 시작점에서 드래그',Math.min(idx+1,s.count)+' / '+s.count+'면 · '+(p?'각도 '+a+'° · 깊이 '+l:'완벽 '+s.cuts.filter(c=>c.perfect).length+'면'));
  const b=$('#gemStart');if(b&&!active)b.disabled=true;
 },
 draw(t,s){drawGemScene(t,s)}
};
function gemPath(poly){ctx.beginPath();poly.forEach((p,i)=>{const [x,y]=gemScreen(p);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();}
function gemOutline(poly,color,width=1,dash=[]){ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);gemPath(poly);ctx.stroke();ctx.restore()}
function gemLine(a,b,c,w=1,dash=[]){const p=gemScreen(a),q=gemScreen(b);ctx.save();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke();ctx.restore()}
function gemFacetLine(n,d,color,w=1,dash=[]){const p=gemScale(n,d),t={x:-n.y,y:n.x};gemLine({x:p.x-t.x*95,y:p.y-t.y*95},{x:p.x+t.x*95,y:p.y+t.y*95},color,w,dash)}
function drawGemScene(t,s){
 room45(t,'metal');
 // A low, dark jeweller's pad makes the facets and the cut guides legible.
 rect(82,9,156,150,'#291f1d');rect(85,12,150,144,'#8a7458');rect(88,15,144,138,'#303d38');rect(90,17,140,134,'#25352f');
 const goal=gemGoal(s.count,s.depth),complete=s.cuts.length===s.count,idx=s.cuts.length;
 const base=game?.profileMaterial?.color,tinted=base&&base!=='#8ae5c5',tone=(v,c)=>tinted?materialTone(base,v):c,palette=tinted?[.25,.05,-.2,.12,-.35,.5,-.12,.32].map(v=>materialTone(base,v)):['#8ae5c5','#51bcad','#328f85','#65c9b4','#1f746f','#b0edd0','#4ba79a','#74cfc0'];
 poly(s.poly.map(p=>[GEM_C.x+p.x+2,GEM_C.y+p.y+3]),'#111f20');poly(s.poly.map(gemScreen),tone(-.62,'#445f57'));
 ctx.save();gemPath(s.poly);ctx.clip();
 for(let i=0;i<s.count;i++){
  const n=gemNormal(i,s.count),l=gemRotate(n,-Math.PI/s.count),r=gemRotate(n,Math.PI/s.count),cut=s.cuts[i],bright=cut&&cut.score>=55;
  const pts=[{x:0,y:0},gemScale(l,95),gemScale(n,106),gemScale(r,95)];
  poly(pts.map(gemScreen),cut?(bright?palette[i%palette.length]:tone(-.45,'#52796b')):(i%2?tone(-.56,'#506f62'):tone(-.5,'#587165')));
  if(cut){const a=gemScale(l,25),b=gemScale(r,25),c=gemScale(n,Math.max(24,cut.d+9));poly([a,b,c].map(gemScreen),bright?tone(.45,'#b2ecd1'):tone(-.25,'#709081'));if(cut.valid)gemFacetLine(cut.n,cut.d-.65,cut.perfect?'#e4ffe0':'#bad6bc',1.5);}
  else{for(let j=0;j<6;j++){const q=gemScale(n,35+j*5),a=gemRotate(q,(j%3-1)*.20),[x,y]=gemScreen(a);rect(x,y,2+j%3,1+(j%2),tone(-.3,'#798d7a'));}}
  gemLine({x:0,y:0},gemScale(l,100),'#223e36',1);
 }
 const table=Array.from({length:s.count},(_,i)=>gemScale(gemNormal(i,s.count),23/Math.cos(Math.PI/s.count))).map((p)=>gemRotate(p,Math.PI/s.count));
 poly(table.map(gemScreen),complete?tone(.1,'#79d4b6'):tone(-.3,'#779486'));gemOutline(table,complete?'#d5ffe1':'#9db7a2',1.4);if(complete){poly([table[0],table[1],{x:0,y:0},table.at(-1)].map(gemScreen),tone(.5,'#b5ead2'));}
 ctx.restore();gemOutline(s.poly,'#102821',2);
 if(!complete)gemOutline(goal,'#d2e5a58a',1,[3,3]);
 // The active cut has a dashed target line and a projected line during dragging.
 if(active&&idx<s.count){
  const n=gemNormal(idx,s.count),start=gemScale(n,GEM_RADIUS),end=gemScale(n,GEM_RADIUS-s.depth),side={x:-n.y,y:n.x};
  const half=(GEM_RADIUS-s.depth)*Math.tan(Math.PI/s.count);
  gemLine({x:end.x-side.x*half,y:end.y-side.y*half},{x:end.x+side.x*half,y:end.y+side.y*half},'#b9ed93',1.5,[3,2]);
  const p=s.vector?gemGesture(s.vector,idx,s,game):null,c=p?.perfect?'#c4ffa0':p?'#ffb77d':'#ffdd95';
  // Guidance line runs inward, perpendicular to the target facet plane.
  gemLine(start,end,'#dcf3ad',1.2,[3,2]);const [ex,ey]=gemScreen(end),[sx,sy]=gemScreen(start);circleScreen(ex,ey,4,'#283b2c','#c7f5a6',1.6);circleScreen(sx,sy,6,'#3d3024','#ffde99',1.6);circleScreen(sx,sy,2,'#fff0b8');
  if(s.vector){const v=s.vector,tip={x:start.x+v.x,y:start.y+v.y};gemLine(start,tip,c,2);const [x,y]=gemScreen(tip);circleScreen(x,y,3,c);if(p&&p.valid){ctx.save();gemPath(s.poly);ctx.clip();gemFacetLine(p.n,p.d,c,2);ctx.restore();}}
 }
 const age=t-s.impactAt;if(s.lastCut&&age>=0&&age<.55){const c=s.lastCut,n=gemNormal(c.i,s.count),p=gemScale(n,GEM_RADIUS-s.depth),[x,y]=gemScreen(p),f=age/.55;
  ctx.save();ctx.globalAlpha=1-f;for(let j=0;j<13;j++){const a=j*2.399,dist=4+f*25;rect(x+Math.cos(a)*dist,y+Math.sin(a)*dist,j%2?1:2,2,c.perfect?'#efffba':'#d7e9da')}ctx.restore();}
 castText(44,48,game?.profileMaterial?.name||'비취 원석','#e6d1a6',9);castText(44,60,s.cuts.length+' / '+s.count+'면','#a8e8b6',10);
 castText(276,45,'목표','#e6d1a6',9);const mini=goal.map(p=>({x:276-GEM_C.x+p.x*.27,y:75-GEM_C.y+p.y*.27}));poly(mini.map(gemScreen),tone(-.1,'#4c9d87'));gemOutline(mini,'#b4efce',1);castText(276,100,s.count+'면','#b8e7c4',9);
 castText(160,169,complete?'보석 세공 완료':'금빛 점에서 초록점으로','#f5d5a4',9);
}
