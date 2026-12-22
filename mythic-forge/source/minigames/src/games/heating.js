const HEAT_DEFAULTS=Object.freeze({gain:40,coolRate:14,low:62,high:78,holdSeconds:4});
const HEAT_FIELDS=[
 {key:'gain',id:'heatGain',label:'1회 온도 상승량',min:1,max:60,step:1,format:v=>'+'+v},
 {key:'coolRate',id:'heatCool',label:'초당 온도 감소량',min:0,max:40,step:1,format:v=>v?'−'+v:'0'},
 {key:'low',id:'heatLow',label:'적정 온도 하한',min:0,max:99,step:1,format:v=>String(v)},
 {key:'high',id:'heatHigh',label:'적정 온도 상한',min:1,max:100,step:1,format:v=>String(v)},
 {key:'holdSeconds',id:'heatHold',label:'적정 온도 유지 시간',min:.5,max:15,step:.5,format:v=>v+'초'}
];
const GAME={
 id:'heating',material:'steel',materialName:'청강 주괴',tool:'furnace',limit:22,...HEAT_DEFAULTS,
 intro:'가열과 자연 냉각을 조절하며 적정 온도를 유지하자.',
 guide:'오른쪽 공기 주입 발판을 한 번 밟으면 설정한 만큼 온도가 상승해. Space 키도 사용할 수 있어.',
 ready:'오른쪽 공기 주입 발판을 클릭해 온도를 올려.',
 labels:{inRangeSeconds:'적정 온도 유지 시간',overheatSeconds:'과열 시간',finalHeat:'최종 온도 지수',heatClicks:'가열 횟수',gain:'최종 상승량',coolRate:'최종 초당 감소량',targetRange:'최종 적정 구간',holdSeconds:'목표 유지 시간'},
 reset(){return{temp:24,good:0,over:0,heatClicks:0,lastHeat:-99,lastGain:0,lastElapsed:0}},
 overheatAt(){return Math.min(100,this.high+7)},
 configure(key,value){
  const field=HEAT_FIELDS.find(f=>f.key===key);
  if(!field||!Number.isFinite(value))return false;
  const beforeLow=this.low,beforeHigh=this.high;
  this[key]=clamp(Math.round(value/field.step)*field.step,field.min,field.max);
  if(this.low>=this.high){if(key==='low')this.high=this.low+1;else this.low=this.high-1;}
  const rangeChanged=beforeLow!==this.low||beforeHigh!==this.high;
  if(active&&rangeChanged){state.good=0;state.over=0;}
  return rangeChanged;
 },
 settings(){setupTuning(this,[
  {...tune('gain','1회 온도 상승량',1,60),format:v=>'+'+v},
  {...tune('coolRate','초당 온도 감소량',0,40),format:v=>v?'−'+v:'0'},
  tune('low','적정 온도 하한',0,99),tune('high','적정 온도 상한',1,100),
  tune('holdSeconds','적정 유지 시간',.5,15,.5,'초'),limitTune()
 ]);},
 tuneNote(){return '범위 변경 시 유지·과열 기록 초기화. 과열 '+(this.overheatAt()===100?'없음':this.overheatAt()+' 초과')+'.';},
 onTune(key,before){
  pairTune(this,key,'low','high');
  if(active&&(before.low!==this.low||before.high!==this.high)){state.good=0;state.over=0;say('적정 범위 변경 · 유지 및 과열 기록을 초기화했어.');}
  if(active)updateSceneButton($('#heat'),'공기 주입 발판: 가열 +'+this.gain+' (Space)','밟기 +'+this.gain);
  if(active&&state.good>=this.holdSeconds)this.complete();
 },
 controls(){sceneButton('heat','공기 주입 발판: 가열 +'+this.gain+' (Space)',HEAT_PEDAL,'밟기 +' + this.gain).onclick=()=>this.heat();this.key=k=>{if(k==='Space'){this.heat();return true}return false}},
 heat(){if(!active)return;const before=state.temp;state.temp=clamp(state.temp+this.gain);state.lastGain=Math.round(state.temp-before);state.lastHeat=elapsed;state.heatClicks++;say(state.temp>this.overheatAt()?'과열! 온도 '+Math.round(state.temp):'가열 +'+state.lastGain+' · 현재 '+Math.round(state.temp));this.ui()},
 tick(dt,e){
  // Actual elapsed time, rather than capping cooling to the last rendered frame.
  let delta=Number.isFinite(e)?Math.max(0,e-state.lastElapsed):Math.max(0,dt);
  state.lastElapsed=Number.isFinite(e)?e:state.lastElapsed+delta;
  const start=state.temp,r=this.coolRate,overAt=this.overheatAt();
  if(r>0){
   const enter=Math.max(0,(start-this.high)/r),exit=this.low===0?Infinity:(start-this.low)/r;
   state.good+=Math.max(0,Math.min(delta,exit)-Math.min(delta,enter));
   state.over+=Math.max(0,Math.min(delta,(start-overAt)/r));
   state.temp=clamp(start-r*delta);
  }else{
   if(start>=this.low&&start<=this.high)state.good+=delta;
   if(start>overAt)state.over+=delta;
  }
  if(state.good+1e-9>=this.holdSeconds){state.good=this.holdSeconds;this.complete();}
 },
 complete(){finish(Math.min(1,state.good/this.holdSeconds)*100-state.over*12,{inRangeSeconds:round(state.good),overheatSeconds:round(state.over),finalHeat:Math.round(state.temp),heatClicks:state.heatClicks,gain:this.gain,coolRate:this.coolRate,targetRange:this.low+'–'+this.high,holdSeconds:this.holdSeconds})},
 timeout(){this.complete()},
 ui(){
  meter('#mainMeter','온도 지수',state.temp,this.low,this.high,'적정 '+this.low+'–'+this.high);
  simpleMeter('#subMeter','적정 유지',state.good/this.holdSeconds*100,round(state.good)+' / '+this.holdSeconds+'초');
  if(active)status(state.temp>this.overheatAt()?'과열':state.temp>=this.low&&state.temp<=this.high?'적정 온도':'가열·냉각',elapsed-state.lastHeat<.35?'+'+state.lastGain+' 상승':this.coolRate?'자연 냉각 −'+this.coolRate+'/초':'온도 감소 없음');
 },
 draw(t,s){furnace45(t,s)}
}
