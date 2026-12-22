// Texture samples carry independent stacked durability, not click-counts.
// Top: dirt -> middle: healthy layer -> bottom: damage layer.
let TAN_OUTLINE=[[72,25],[99,34],[117,23],[147,31],[173,22],[202,34],[230,24],[253,42],[242,66],[253,87],[229,124],[205,118],[177,137],[150,127],[121,137],[98,118],[72,126],[58,95],[68,73],[56,48]];
const TAN_PRESETS=[{name:'일반 가죽',dirt:28,safe:100,damage:25},{name:'얇은 가죽',dirt:18,safe:65,damage:15},{name:'두꺼운 가죽',dirt:42,safe:155,damage:38}];
const TAN_STEP=5;
function tanIn(p,poly=TAN_OUTLINE){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside}
function tanCells(dirt,safe,damage){const cells=[];for(let y=22;y<140;y+=TAN_STEP)for(let x=55;x<255;x+=TAN_STEP){if(!tanIn([x+2.5,y+2.5]))continue;const initial=dirt*(.67+((x*13+y*7)%19)/30);cells.push({x,y,dirt:initial,initial,safe,safeMax:safe,damage,damageMax:damage,exposed:false});}return cells}
function tanWear(c,wear){const d=Math.min(c.dirt,wear);c.dirt-=d;wear-=d;const s=Math.min(c.safe,wear);c.safe-=s;wear-=s;if(c.safe<=1e-8&&c.dirt<=1e-8)c.exposed=true;c.damage=Math.max(0,c.damage-wear)}
function tanRub(cells,a,b,radius,power){const distance=Math.hypot(b.x-a.x,b.y-a.y);if(distance<.05)return false;const n=Math.ceil(distance/1.7),wear=distance/n*power;for(let i=1;i<=n;i++){const q={x:a.x+(b.x-a.x)*(i-.5)/n,y:a.y+(b.y-a.y)*(i-.5)/n};for(const c of cells){const dx=c.x+2.5-q.x,dy=c.y+2.5-q.y;if(Math.abs(dx)>radius||Math.abs(dy)>radius)continue;const d=Math.hypot(dx,dy);if(d<=radius)tanWear(c,wear*(1-.6*d/radius));}}return true;}
function tanStats(cells){const total=cells.reduce((a,c)=>a+c.initial,0),left=cells.reduce((a,c)=>a+c.dirt,0),safeMax=cells.reduce((a,c)=>a+c.safeMax,0),safe=cells.reduce((a,c)=>a+c.safe,0),depthMax=cells.reduce((a,c)=>a+c.damageMax,0),depth=cells.reduce((a,c)=>a+c.damage,0);return{dirty:total?left/total*100:0,safe:safeMax?safe/safeMax*100:0,damage:cells.filter(c=>c.exposed).length/cells.length*100,depth:depthMax?(1-depth/depthMax)*100:0};}
function tanScore(stats,allow,penalty){const clean=stats.dirty<=allow+1e-8?100:100*(100-stats.dirty)/(100-allow);const score=Math.round(clamp(clean-(stats.damage>0?Math.max(1,(stats.damage+stats.depth)*penalty):0)));return stats.dirty>allow+1e-8||stats.damage>0?Math.min(99,score):score;}
const GAME={
 id:'tanning',material:'leather',materialName:'가죽 원단',tool:'scraper',limit:60,dirtDurability:28,safeDurability:100,damageDurability:25,allowance:12,radius:12,rubPower:2.4,damagePenalty:2,materialPreset:0,
 intro:'표면을 계속 문질러 오염층을 제거하고, 두꺼운 적정층 아래의 손상층은 드러내지 말자.',
 guide:'가죽 위에서 마우스를 누른 채 움직여. 문지른 거리만큼 오염 → 적정 → 손상 순서로 닳아. 일부 오염이 남아도 허용치 이내이고 손상이 없으면 100점이야. 작업 종료로 판정해.',
 ready:'누른 채 드래그하여 표면의 오염을 벗겨내.',
 labels:{material:'가죽 재료',dirt:'남은 오염률',safe:'적정층 잔여 내구도',damage:'손상 노출 면적',depth:'손상층 마모량',score:'정밀도'},
 applyGeometry(g){TAN_OUTLINE=g.outline||TAN_OUTLINE},
 reset(){const cells=tanCells(this.dirtDurability,this.safeDurability,this.damageDurability);return{cells,stats:tanStats(cells),pointer:null,holding:null,last:null,material:this.profileMaterial?.name||TAN_PRESETS[this.materialPreset]?.name||'사용자 설정',layers:[this.dirtDurability,this.safeDurability,this.damageDurability]};},
 settings(){
  setupTuning(this,[tune('dirtDurability','오염층 내구도',5,90,1,'',true),tune('safeDurability','적정층 내구도',10,240,1,'',true),tune('damageDurability','손상층 내구도',5,90,1,'',true),tune('allowance','100점 오염 허용률',0,35,1,'%'),tune('radius','문지르기 반경',4,30,1,'px'),tune('rubPower','거리당 마찰량',.5,7,.1,''),tune('damagePenalty','손상 감점 강도',.5,5,.1,'배'),limitTune()],'재료별 내구도는 다음 시도에 적용돼. 적정층은 다른 두 층보다 항상 두껍게 유지돼.');

 },
 onTune(k){const max=Math.max(this.dirtDurability,this.damageDurability);this.safeDurability=Math.max(this.safeDurability,max+1);if(['dirtDurability','safeDurability','damageDurability','reset'].includes(k)){this.materialPreset=k==='reset'?0:3;const q=$('#tanMaterial');if(q)q.value=String(this.materialPreset);if(!active&&!finished)state=this.reset();}},
 eventPoint(e){const r=$('#sceneWrap').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*320,y:(e.clientY-r.top)/r.height*180}},
 move(p){state.pointer=p;if(state.holding!==null&&state.last){if(tanRub(state.cells,state.last,p,this.radius,this.rubPower))state.stats=tanStats(state.cells);state.last=p;}},
 controls(){
  const w=$('#sceneWrap');if(this.pointerAbort)this.pointerAbort.abort();this.pointerAbort=new AbortController();const signal=this.pointerAbort.signal;w.classList.add('rub-surface');
  w.addEventListener('pointerdown',e=>{if(!active||e.target.closest('button')||e.button!==0&&e.pointerType==='mouse'||state.holding!==null)return;const p=this.eventPoint(e);state.pointer=p;state.last=p;state.holding=e.pointerId;e.preventDefault();try{w.setPointerCapture(e.pointerId)}catch{}say('문지르는 중 · 오염층을 제거하고 손상층을 피하자.');},{signal});
  w.addEventListener('pointermove',e=>{if(active&&(state.holding===null||state.holding===e.pointerId))this.move(this.eventPoint(e));},{signal});
  w.addEventListener('pointerup',e=>{if(state.holding!==e.pointerId)return;this.move(this.eventPoint(e));state.holding=null;state.last=null;try{if(w.hasPointerCapture(e.pointerId))w.releasePointerCapture(e.pointerId)}catch{}say('남은 오염 '+round(state.stats.dirty)+'% · 손상 '+round(state.stats.damage)+'%');},{signal});
  const stop=()=>{state.holding=null;state.last=null;state.pointer=null};w.addEventListener('pointercancel',stop,{signal});w.addEventListener('lostpointercapture',e=>{if(state.holding!==null)stop();},{signal});w.addEventListener('pointerleave',()=>{if(state.holding===null)state.pointer=null},{signal});this.holdEnd=stop;
  sceneButton('finishLeather','무두질 작업 종료',{x:225,y:146,w:87,h:26},'작업 종료','finish-action').onclick=()=>this.complete();this.key=k=>{if(k==='Space'){this.complete();return true}return false};
 },
 complete(){const a=state.stats,score=tanScore(a,this.allowance,this.damagePenalty);finish(score,{material:state.material,dirt:round(a.dirty)+'%',safe:round(a.safe)+'%',damage:round(a.damage)+'%',depth:round(a.depth)+'%',score});},
 timeout(){this.complete()},
 ui(){const a=state.stats;meter('#mainMeter','오염 잔여율',a.dirty,0,this.allowance,'허용 0–'+this.allowance+'%');simpleMeter('#subMeter','손상 없는 면적',100-a.damage,'노출 '+round(a.damage)+'%');const p=$('#special');p.className='cast-track';p.innerHTML='<div class="cast-card"><span class="cast-name">오염층</span><strong>'+round(a.dirty)+'%</strong><small>초기 '+state.layers[0]+' 내구도</small></div><div class="cast-card good"><span class="cast-name">적정층</span><strong>'+round(a.safe)+'%</strong><small>초기 '+state.layers[1]+' 내구도</small></div><div class="cast-card '+(a.damage?'bad':'')+'"><span class="cast-name">손상층</span><strong>'+round(a.damage)+'% 노출</strong><small>초기 '+state.layers[2]+' 내구도</small></div>';if(active)status(a.damage>0?'손상층 노출':a.dirty<=this.allowance?'목표 충족 · 종료 가능':'오염층 벗기기',state.material+' · 예상 '+tanScore(a,this.allowance,this.damagePenalty)+'점');},
 draw(t,s){tanning45(t,s)}
};
function tanColor(c){
 const tint=typeof game!=='undefined'?game?.profileMaterial?.color:null;
 if(c.exposed)return c.damage<=0?'#4b2928':c.damage/c.damageMax<.5?'#8e5048':'#b36754';
 if(c.dirt>0){const ratio=c.dirt/c.initial;return ratio>.72?'#6d5538':ratio>.35?'#907044':'#ac8754';}
 const r=c.safe/c.safeMax;return tint&&tint!=='#d5ab74'?materialTone(tint,r>.65?0:r>.3?.18:.32):r>.65?'#d5ab74':r>.3?'#e3bf8b':'#efd2a3';
}
function drawTanningScene(t,s){
 room45(t,'wood');poly(TAN_OUTLINE.map(([x,y])=>[x+2,y+2]),'#2b211b');poly(TAN_OUTLINE,'#87613e');
 ctx.save();ctx.beginPath();TAN_OUTLINE.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();
 for(const c of s.cells){rect(c.x,c.y,5,5,tanColor(c));if(c.dirt>0&&((c.x+c.y)%15===0))rect(c.x+1,c.y+1,1,1,'#4a402e66');if(c.exposed&&((c.x+c.y)%15===0))rect(c.x+1,c.y+2,3,1,'#5e3730');}
 ctx.restore();ctx.save();ctx.strokeStyle='#563c28';ctx.lineWidth=1.5;ctx.beginPath();TAN_OUTLINE.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.stroke();ctx.restore();
 // Stack cross section: layer height is proportional to its configured durability.
 const vals=s.layers,total=vals.reduce((a,b)=>a+b,0),x=7,y=47,w=44,h=74;rect(x-3,y-13,w+6,h+28,'#31251e');castText(x+w/2,y-4,'가죽 단면','#e7cfab',8);
 let pos=y;const cs=['#806342','#d5aa78','#a55a4c'],names=['오염','적정','손상'];for(let i=0;i<3;i++){const height=h*vals[i]/total;rect(x,pos,w,height,cs[i]);ctx.save();ctx.beginPath();ctx.rect(x,pos,w,height);ctx.clip();castText(x+w/2,pos+height/2+3,names[i],'#fff0d0',7);ctx.restore();pos+=height;}
 castText(x+w/2,y+h+10,'위 → 아래','#c9ad85',7);
 if(s.pointer&&active){const p=s.pointer;circleScreen(p.x,p.y,game.radius,s.holding!==null?'#ffe6ad24':null,s.holding!==null?'#ffe5a0':'#e0c48d',1);if(s.holding!==null){rect(p.x-7,p.y-5,14,9,'#4b3628');rect(p.x-6,p.y-4,12,7,'#c8bd91');for(let i=0;i<3;i++)rect(p.x-5+i*4,p.y+3,2,2,'#8c754e');}}
 castText(150,151,s.stats.damage?'손상층이 드러났어':s.stats.dirty<=game.allowance?'100점 조건 충족':'마우스를 누르고 표면 문지르기',s.stats.damage?'#f0a68c':'#e4cfab',8);
}
