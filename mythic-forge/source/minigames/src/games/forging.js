// Fantasy shaping challenge: the billet transforms toward a fixed prototype silhouette.
const FORGE_ORIGIN={x:160,y:84};
const FORGE_BILLET=[[-52,-15],[-46,-21],[-28,-21],[-22,-21],[41,-21],[49,-15],[53,0],[49,15],[41,21],[-22,21],[-28,21],[-46,21],[-52,15]];
const FORGE_GOAL=[[-77,-5],[-72,-5],[-56,-5],[-54,-15],[46,-15],[65,-11],[82,0],[65,11],[46,15],[-54,15],[-56,5],[-72,5],[-77,5]];
function forgeShape(progress){const f=clamp(progress,0,1),geo=typeof game!=='undefined'?game?.profileGeometry:null,b=geo?.billet||FORGE_BILLET,q=geo?.goal||FORGE_GOAL;return b.map(([x,y],i)=>[FORGE_ORIGIN.x+x+(q[i][0]-x)*f,FORGE_ORIGIN.y+y+(q[i][1]-y)*f]);}
function forgeContains(p,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [x,y]=poly[i],[a,b]=poly[j];if((y>p.y)!==(b>p.y)&&p.x<(a-x)*(p.y-y)/(b-y)+x)inside=!inside;}return inside}
function forgeEdgeDistance(p,poly){return Math.min(...poly.map(([x,y],i)=>{const [a,b]=poly[(i+1)%poly.length],dx=a-x,dy=b-y,d=dx*dx+dy*dy,t=d?clamp(((p.x-x)*dx+(p.y-y)*dy)/d,0,1):0;return Math.hypot(p.x-x-t*dx,p.y-y-t*dy)}))}
function forgeTarget(progress,prev=null,rng=Math.random){
 const shape=forgeShape(progress),xs=shape.map(p=>p[0]),ys=shape.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const valid=p=>forgeContains(p,shape)&&forgeEdgeDistance(p,shape)>=5;
 for(let i=0;i<120;i++){const p={x:minX+rng()*(maxX-minX),y:minY+rng()*(maxY-minY)};if(valid(p)&&(!prev||Math.hypot(p.x-prev.x,p.y-prev.y)>=22))return p;}
 const choices=[];for(let x=minX+5;x<=maxX-5;x+=6)for(let y=minY+5;y<=maxY-5;y+=6){const p={x,y};if(valid(p))choices.push(p);}
 if(prev&&choices.length)return choices.sort((a,b)=>Math.hypot(b.x-prev.x,b.y-prev.y)-Math.hypot(a.x-prev.x,a.y-prev.y))[0];
 return choices[Math.floor(rng()*choices.length)]||{...FORGE_ORIGIN};
}
function forgeScore(marker,width=8){const d=Math.abs(marker-50);return Math.round(clamp(d<=width+1e-8?100:85*(1-(d-width)/(50-width))));}
function forgeAdvance(s,at,speed){const d=Math.max(0,at-s.lastElapsed);s.lastElapsed=Math.max(s.lastElapsed,at);s.phase=(s.phase+d/speed)%2;s.marker=(s.phase<=1?s.phase:2-s.phase)*100;}
const GAME={
 id:'forging',material:'steel',materialName:'달군 청강 주괴',tool:'hammer',limit:25,halfWidth:8,pinSpeed:.85,hitCooldown:.15,hitCount:8,targetRadius:10,
 intro:'주괴를 망치로 두드려 목표 형태까지 성형하자.',
 guide:'작업물 내부에 무작위로 빛나는 타격점이 나타나. 왕복 핀이 초록 구간에 있는 순간 타격점을 좌클릭하면 100점. 타격할 때마다 작업물의 형태가 바뀌고 다음 타격점이 나타나. 제한 시간 안에 목표 타수를 채워. Space도 타격할 수 있어.',
 ready:'빛나는 타격점을 찾아 핀이 초록 구간에 진입하는 순간 클릭해.',
 labels:{hits:'완료 타격',required:'목표 타수',accurateHits:'완벽 타격',misses:'미완료 타격',form:'성형 진행률',average:'평균 판정',reason:'종료 사유'},
 reset(){return{notes:Array.from({length:this.hitCount},()=>({})),hits:[],target:forgeTarget(0),marker:0,hitAt:-9,lastImpact:null,impactAt:-99,phase:0,lastElapsed:0,reason:null}},
 settings(){setupTuning(this,[tune('pinSpeed','왕복 핀 편도 시간',.3,4,.05,'초'),tune('halfWidth','왕복 판정 반폭',2,30,1,'%'),tune('hitCooldown','최소 타격 간격',.08,.5,.01,'초'),tune('hitCount','목표 타수',3,16,1,'타',true),tune('targetRadius','타격점 반경',6,16,1,'칸'),limitTune()],'초록 범위의 모든 타격은 100점. 목표 타수는 다음 시도부터 적용돼. 제한 시간 안에 목표 타수를 채우지 못하면 남은 타격이 0점으로 계산돼.');},
 onTune(k,before){if(active&&before?.pinSpeed!==this.pinSpeed)forgeAdvance(state,Math.max(state.lastElapsed,(performance.now()-started)/1000),before.pinSpeed);if(!active&&!finished&&(k==='hitCount'||k==='reset'))state=this.reset();if(active)this.positionTarget()},
 track(){const p=$('#special');p.className='point-track forge-form-track';p.innerHTML=state.notes.map((_,i)=>'<div class="point-tile" id="pointTile'+i+'"><span class="point-label">'+(i+1)+'타</span><strong id="pointState'+i+'">대기</strong></div>').join('');},
 positionTarget(){const b=$('#forgeTarget');if(!b)return;const p=state.target,r=this.targetRadius;if(!p){b.disabled=true;return;}placeSceneButton(b,{x:p.x-r,y:p.y-r,w:r*2,h:r*2});},
 controls(){
  this.track();const b=sceneButton('forgeTarget','빛나는 타격점 (Space)',{x:0,y:0,w:20,h:20},'','forge-strike');
  b.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();this.strike();};b.onclick=e=>{if(e.detail===0)this.strike()};this.positionTarget();
  try{if(typeof AudioContext!=='undefined'){this.audio=this.audio||new AudioContext();this.audio.resume().catch(()=>{});}}catch{}
 },
 key(k){if(k==='Space'){this.strike();return true}return false},
 sound(perfect){try{if(!this.audio||this.audio.state!=='running')return;const a=this.audio,o=a.createOscillator(),g=a.createGain(),n=a.currentTime;o.type='triangle';o.frequency.setValueAtTime(perfect?840:530,n);o.frequency.exponentialRampToValueAtTime(perfect?240:150,n+.10);g.gain.setValueAtTime(.075,n);g.gain.exponentialRampToValueAtTime(.001,n+.11);o.connect(g);g.connect(a.destination);o.start();o.stop(n+.12);}catch{}},
 strike(at=Math.max(0,(performance.now()-started)/1000)){
  const s=state;if(!active||!s.target||s.hits.length>=s.notes.length)return;
  if(at>=this.limit){elapsed=this.limit;this.timeout();return;}
  if(at-s.hitAt<this.hitCooldown)return;
  forgeAdvance(s,at,this.pinSpeed);elapsed=Math.max(elapsed,at);
  const score=forgeScore(s.marker,this.halfWidth),p={...s.target};s.hits.push({score,accurate:score===100,point:p});s.lastImpact={...p,score};s.impactAt=performance.now()/1000;s.hitAt=at;this.sound(score===100);
  if(s.hits.length===s.notes.length){s.target=null;s.reason='완성';this.complete();return;}
  s.target=forgeTarget(s.hits.length/s.notes.length,p);this.positionTarget();
  say((score===100?'완벽한 타격!':score>0?'타이밍 오차':'빗나간 타이밍')+' · '+score+'점 · 다음 타격점');this.ui();
 },
 tick(dt,e){forgeAdvance(state,e,this.pinSpeed)},
 complete(){if(!active)return;const s=state,n=s.notes.length,score=Math.round(s.hits.reduce((sum,h)=>sum+h.score,0)/n);finish(score,{hits:s.hits.length,required:n,accurateHits:s.hits.filter(h=>h.accurate).length,misses:n-s.hits.length,form:Math.round(s.hits.length/n*100)+'%',average:score,reason:s.reason||'제한시간 종료'});},
 timeout(){state.reason='제한시간 종료';state.target=null;this.complete();},
 ui(){
  const s=state,n=s.hits.length,total=s.notes.length,lo=50-this.halfWidth,hi=50+this.halfWidth,inRange=s.marker>=lo&&s.marker<=hi;
  $('#mainMeter').innerHTML='<div class="label"><span>타격 타이밍</span><strong class="forge-tempo">'+(active&&inRange?'지금 타격!':'중앙 판정')+'</strong></div><div class="meter forge-meter"><i class="target" style="left:'+lo+'%;width:'+(hi-lo)+'%"></i><i class="center-line"></i><i class="needle forge-pin" style="left:'+s.marker+'%"></i></div><div class="range-caption"><span>0</span><span>중앙 '+lo+'–'+hi+'</span><span>100</span></div>';
  simpleMeter('#subMeter','성형 진행도',n/total*100,n+' / '+total+'타');
  if(!$('#pointTile'+(total-1))||$('#special').children.length!==total)this.track();
  s.notes.forEach((_,i)=>{const tile=$('#pointTile'+i),label=$('#pointState'+i);if(!tile||!label)return;const h=s.hits[i];tile.className='point-tile '+(h?h.accurate?'hit-good':'hit-miss':i===n&&active?'target-now':'waiting');label.textContent=h?h.score+'점':i===n&&active?'타격 대상':s.reason==='제한시간 종료'?'미완료':'대기';});
  const b=$('#forgeTarget');if(b){b.classList.toggle('in-range',inRange);if(!active)b.disabled=true;}
  if(active)status(inRange?'지금 타격!':'핀의 중앙 진입을 기다려',Math.min(n+1,total)+' / '+total+'타 · 정확 '+s.hits.filter(h=>h.accurate).length+'타');
 },
 draw(t,s){drawForgeScene(t,s)}
};
function forgeOutline(points,color,dash=[]){ctx.save();ctx.strokeStyle=color;ctx.lineWidth=1;ctx.setLineDash(dash);ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.stroke();ctx.restore();}
function drawForgeScene(t,s){
 room45(t,'metal');const n=s.hits.length,total=s.notes.length,progress=n/total;
 // Anvil close to the workpiece, plus the goal outline as a visual preview.
 box45(-84,-29,0,158,58,0,IRON);face([[74,-29],[93,0],[74,29]],'#919b94');surface(-78,-23,149,46,0,'#5d696a');
 castText(160,32,'목표 형태 · 점선','#e6d1af',9);
 forgeOutline(forgeShape(1),'#e9e0bf',[3,3]);
 const age=t-s.impactAt,blend=Math.min(1,Math.max(0,age/.12)),visual=progress-(n>0?(1-blend)/total:0),shape=forgeShape(visual);
 const steel=heatPalette(87-visual*44);
 poly(shape.map(([x,y])=>[x+1,y+2]),'#292321');poly(shape,steel[0]);forgeOutline(shape,'#48332a');
 ctx.save();ctx.beginPath();shape.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();
 rect(76,84,170,30,steel[1]);rect(76,65,170,3,'#fff0c2');rect(76,97,170,2,steel[2]);
 if(visual<.6){for(let i=0;i<6;i++)rect(123+i*12,70+(i%2)*3,6,2,'#ffe7a38a')}
 else{rect(107,81,128,2,'#ffd99a');}
 ctx.restore();if(progress<1)forgeOutline(forgeShape(1),'#e9e0bf99',[3,3]);
 if(active&&s.target){const {x,y}=s.target,r=game.targetRadius,ok=forgeScore(s.marker,game.halfWidth)===100,c=ok?'#bbf39b':'#ffdc93';circleScreen(x,y,r,'#31261f70',c,1.5);circleScreen(x,y,2.8,c);ctx.strokeStyle=c;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x-5,y);ctx.lineTo(x+5,y);ctx.moveTo(x,y-5);ctx.lineTo(x,y+5);ctx.stroke();}
 const hit=s.lastImpact&&age>=0&&age<.19;
 if(hit){const {x,y,score}=s.lastImpact;topHammer(x,y,-.25,true);if(age<.16)sparks45((x-160)/1.15,(y-80)/1.15,0,t,score===100?16:7);castText(x,y-19,score===100?'PERFECT':score+'점',score===100?'#daffba':'#f2c29c',9);}
 else if(active){topHammer(260,36,.55,false);}
 castText(160,135,n===total?'목표 형태 완성':n===0?'달군 주괴':Math.round(progress*100)+'% 성형 중','#f1d3a2',10);
 castText(160,151,'초록 판정에서 타격점을 클릭','#ead1a5',9);
}
