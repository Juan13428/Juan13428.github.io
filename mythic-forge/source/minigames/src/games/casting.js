// Each mold owns a volume, capacity, target band and a physical area of the workbench.
const CAST_TYPES=[
 {id:'dagger',name:'단검',capacity:75,offset:-5,path:[[0,-1],[.37,-.45],[.34,.13],[.68,.13],[.68,.31],[.20,.31],[.20,.90],[-.20,.90],[-.20,.31],[-.68,.31],[-.68,.13],[-.34,.13],[-.37,-.45]]},
 {id:'sword',name:'검',capacity:120,offset:0,path:[[0,-1],[.30,-.68],[.30,.30],[.85,.30],[.85,.45],[.21,.45],[.21,.91],[-.21,.91],[-.21,.45],[-.85,.45],[-.85,.30],[-.30,.30],[-.30,-.68]]},
 {id:'axe',name:'도끼',capacity:100,offset:5,path:[[-.16,-.9],[.12,-.9],[.16,-.71],[.65,-.82],[.92,-.52],[.85,-.02],[.18,.05],[.18,.9],[-.18,.9],[-.18,.06],[-.72,.08],[-.92,-.1],[-.92,-.55],[-.66,-.75],[-.16,-.63]]},
 {id:'guard',name:'원형 가드',capacity:90,offset:-2,path:Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8)*.92,Math.sin(i*Math.PI/8)*.71]),hole:true}
];
function castLayout(count,capacityScale=1,types=CAST_TYPES){
 const spacing=count===1?0:count===2?85:count===3?58:43,w=count===1?85:count===2?77:count===3?52:39;
 return types.slice(0,count).map((type,i)=>({...type,index:i,cx:(i-(count-1)/2)*spacing,w,y:-40,d:78,capacity:Math.round(type.capacity*capacityScale),amount:0}));
}
function castPct(m){return Math.round(m.amount/m.capacity*1000)/10}
function castBand(g,m){const c=clamp(Math.round(g.targetCenter+m.offset*g.targetVariation),g.targetHalf,100-g.targetHalf);return{low:c-g.targetHalf,high:c+g.targetHalf,center:c};}
function castInBand(g,m){const p=castPct(m),b=castBand(g,m);return p>=b.low&&p<=b.high;}
function castScore(g,m){const b=castBand(g,m),p=castPct(m),d=Math.abs(p-b.center);return Math.round(clamp(d<=g.targetHalf?100-10*d/g.targetHalf:90*(1-(d-g.targetHalf)/Math.max(12,Math.max(b.low,120-b.high)))));}
function castArea(m){return area45(m.cx-m.w/2,m.y,m.w,m.d,32,52,0);}
function castStatus(g,m){const p=castPct(m),b=castBand(g,m);return p>100?'넘침':p<b.low?'부족':p>b.high?'과다':'적정';}
const GAME={
 id:'casting',material:'bronze',materialName:'청동 용탕',tool:'casting-mold',limit:28,pourRate:32,moldCount:3,capacityScale:1,targetCenter:85,targetHalf:5,targetVariation:1,
 intro:'여러 주형에 각각 필요한 양의 용탕을 채워 모든 주형을 완성하자.',
 guide:'마우스를 주형 위에 올리면 왼쪽 측면 액면을 확인할 수 있어. 길게 누르는 동안 용탕이 차오르고 놓으면 멈춰. 모두 적정량에 맞춘 후 판정하기를 눌러.',
 ready:'주형을 길게 눌러 용탕을 붓고 목표 충전량에서 손을 떼.',
 labels:{success:'도전 판정',correctMolds:'적정 주형 수',totalMolds:'전체 주형 수',average:'평균 정밀도',dagger:'단검',sword:'검',axe:'도끼',guard:'원형 가드'},
 reset(){return{molds:castLayout(this.moldCount,this.capacityScale,this.profileGeometry?.molds||CAST_TYPES),selected:0,holding:-1,pointerId:null,lastPourMs:0,pointer:null,overIndex:-1,judged:false};},
 settings(){setupTuning(this,[
   tune('moldCount','동시 주형 개수',1,4,1,'개',true),
   tune('pourRate','초당 용탕 주입량',5,120,1,'량'),
   tune('capacityScale','주형 용량 배율',.5,2,.1,'배',true),
   tune('targetCenter','목표 충전율 기준',20,95,1,'%'),
   tune('targetHalf','판정 범위 반폭',1,20,1,'%p'),
   tune('targetVariation','주형별 목표 차이',0,2,.1,'배'),
   limitTune()
 ],'주형 개수와 용량은 다음 시도에 적용돼. 나머지 조건은 바로 바뀌어. 넘친 용탕은 되돌릴 수 없어.');},
 onTune(k,before){
   if(active&&state.holding>=0)this.syncPour(before.pourRate);
   if(!active&&!finished&&(k==='moldCount'||k==='capacityScale'||k==='reset'))state=this.reset();
 },
 eventPoint(e){const r=$('#sceneWrap').getBoundingClientRect();return{x:clamp((e.clientX-r.left)/r.width*320,0,320),y:clamp((e.clientY-r.top)/r.height*180,0,180)};},
 moldAt(p){return state.molds.findIndex(m=>{const a=castArea(m);return p.x>=a.x&&p.x<=a.x+a.w&&p.y>=a.y&&p.y<=a.y+a.h;});},
 trackPointer(e){
   if(!active)return;const p=this.eventPoint(e);state.pointer=p;const i=this.moldAt(p);state.overIndex=i;
   if(state.holding>=0&&state.pointerId!==null&&e.pointerId===state.pointerId&&i!==state.holding)this.stopPour();
   if(state.holding<0&&i>=0)state.selected=i;
 },
 controls(){
   const wrap=$('#sceneWrap');
   // Replace the prior run's listeners; retain a single cursor follower for this page.
   if(this.pointerAbort)this.pointerAbort.abort();this.pointerAbort=new AbortController();const signal=this.pointerAbort.signal;
   wrap.addEventListener('pointermove',e=>this.trackPointer(e),{signal});
   wrap.addEventListener('pointerenter',e=>this.trackPointer(e),{signal});
   wrap.addEventListener('pointerleave',e=>{if(active&&state.holding<0){state.pointer=null;state.overIndex=-1;}},{signal});
   state.molds.forEach((m,i)=>{
     const b=sceneButton('mold-'+i,m.name+' 주형 누르고 붓기',castArea(m),'','mold-hit');
     b.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;e.preventDefault();state.pointer=this.eventPoint(e);state.selected=i;state.overIndex=i;if(this.startPour(i,e.pointerId)){try{b.setPointerCapture(e.pointerId)}catch{}}});
     b.addEventListener('pointerup',e=>{if(state.holding===i&&state.pointerId===e.pointerId){this.stopPour();if(e.pointerType==='touch')state.pointer=null;}});
     b.addEventListener('pointercancel',e=>{if(state.holding===i&&state.pointerId===e.pointerId){this.stopPour();state.pointer=null;}});
     b.addEventListener('lostpointercapture',e=>{if(state.holding===i&&state.pointerId===e.pointerId)this.stopPour();});
     b.addEventListener('focus',()=>{if(active&&state.holding<0)state.selected=i;});
   });
   sceneButton('judgeCasting','모든 주형 판정하기',{x:231,y:151,w:81,h:23},'판정하기','finish-action').onclick=()=>this.complete();
   this.keyHold=(k,on)=>{if(k!=='Space')return false;if(on){if(state.holding<0){const m=state.molds[state.selected],a=castArea(m);state.pointer={x:a.x+a.w/2,y:a.y+a.h/2};state.overIndex=state.selected;this.startPour(state.selected,null);}}else if(state.pointerId===null)this.stopPour();return true;};
   this.key=k=>{if(!['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(k))return false;if(state.holding<0){const step=k==='ArrowLeft'||k==='KeyA'?-1:1;state.selected=(state.selected+step+state.molds.length)%state.molds.length;}return true;};
   this.holdEnd=()=>{this.stopPour(true);state.pointer=null;state.overIndex=-1;};
 },
 startPour(i,pointerId=null){
   if(!active||state.holding>=0||!state.molds[i])return false;
   state.selected=i;state.holding=i;state.pointerId=pointerId;state.lastPourMs=performance.now();$('#mold-'+i)?.classList.add('held');say(state.molds[i].name+' 주형에 용탕을 붓는 중…');return true;
 },
 syncPour(rate=this.pourRate){
   if(state.holding<0)return;
   const m=state.molds[state.holding],now=Math.min(performance.now(),started+this.limit*1000),dt=Math.max(0,now-state.lastPourMs)/1000;
   m.amount=Math.min(m.capacity*1.2,m.amount+rate*dt);state.lastPourMs=now;
 },
 stopPour(silent=false){
   if(state.holding<0)return;
   this.syncPour();const i=state.holding,m=state.molds[i],pointer=state.pointerId,b=$('#mold-'+i);
   state.holding=-1;state.pointerId=null;
   b?.classList.remove('held');if(pointer!==null&&b?.hasPointerCapture?.(pointer)){try{b.releasePointerCapture(pointer);}catch{}}
   if(active&&!silent)say(m.name+' '+castPct(m)+'% · '+castStatus(this,m));
 },
 tick(){this.syncPour();},
 complete(){
   if(!active)return;this.stopPour(true);state.judged=true;
   const count=state.molds.filter(m=>castInBand(this,m)).length,total=state.molds.length,success=count===total,scores=state.molds.map(m=>castScore(this,m)),avg=Math.round(mean(scores));
   const metrics={success:success?'성공':'실패',correctMolds:count+' / '+total,totalMolds:total,average:avg};
   for(const m of state.molds){const b=castBand(this,m);this.labels[m.id]=m.name;metrics[m.id]=castPct(m)+'% / '+b.low+'–'+b.high+'% · '+castStatus(this,m);}
   finish(avg,metrics);
   $('#resultTitle').textContent=success?'주조 성공':'주조 실패';status(success?'주조 성공':'주조 실패',count+' / '+total+'개 주형 적정');
   say(success?'모든 주형을 적정량으로 채웠어!':'모든 주형이 적정량이어야 성공해. '+count+' / '+total+'개 성공.');
 },
 timeout(){this.complete()},
 ui(){
   const count=state.molds.filter(m=>castInBand(this,m)).length,m=state.molds[state.selected]||state.molds[0],b=castBand(this,m),p=castPct(m);
   meter('#mainMeter',m.name+' 충전량',Math.min(100,p),b.low,b.high,'실제 '+p+'% · 적정 '+b.low+'–'+b.high+'%');
   simpleMeter('#subMeter','적정 주형',count/state.molds.length*100,count+' / '+state.molds.length+'개');
   const panel=$('#special');panel.className='cast-track';
   if(panel.children.length!==state.molds.length||!panel.querySelector('.cast-card'))panel.innerHTML=state.molds.map((m,i)=>'<div class="cast-card" id="cast-card-'+i+'"><span class="cast-name">'+m.name+'</span><strong id="cast-value-'+i+'"></strong><small id="cast-target-'+i+'"></small></div>').join('');
   for(const item of state.molds){const i=item.index,band=castBand(this,item),val=castPct(item),stateName=castStatus(this,item),card=$('#cast-card-'+i);card.className='cast-card '+(castInBand(this,item)?'good':val>band.high?'bad':'')+(i===state.selected?' selected':'');$('#cast-value-'+i).textContent=val+'% · '+stateName;$('#cast-target-'+i).textContent='목표 '+band.low+'–'+band.high+'% · 용량 '+item.capacity;
    const btn=$('#mold-'+i);if(btn){btn.classList.toggle('mold-good',castInBand(this,item));btn.classList.toggle('mold-bad',val>band.high);btn.classList.toggle('mold-selected',i===state.selected);updateSceneButton(btn,item.name+' 주형 '+val+'%, 목표 '+band.low+'–'+band.high+'%, '+stateName+'. 누르고 붓기');}}
   if(active)status(state.holding>=0?m.name+' 주형 주입 중':'주형별 용탕 주입',count+' / '+state.molds.length+'개 적정');
 },
 draw(t,s){casting45(t,s)}
}
