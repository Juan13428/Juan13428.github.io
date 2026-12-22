// Fictional normalized heat index and a direct drag/drop immersion challenge.
const QUENCH_BATH={x:147,y:37,w:151,h:100},QUENCH_TRAY={x:85,y:86},QUENCH_EPS=1e-8;
let QUENCH_HALF={x:12,y:42};
function quenchBand(g){return{lo:g.targetLow,hi:g.targetHigh}}
function quenchInBand(s){return s.temp>=s.band.lo-QUENCH_EPS&&s.temp<=s.band.hi+QUENCH_EPS}
function quenchScore(s,g){if(!s.dipped)return 0;if(quenchInBand(s))return 100;const dist=Math.max(s.band.lo-s.temp,s.temp-s.band.hi,0);return Math.min(99,Math.round(clamp(100-dist*100/g.falloff)))}
function quenchStep(s,g,dt){if(!s.immersed||dt<=0)return;const duration=Math.min(dt,s.temp/g.coolRate);s.duration+=duration;s.temp=Math.max(0,s.temp-g.coolRate*duration);}
function quenchPosition(p){return{x:clamp(p.x,QUENCH_HALF.x+2,320-QUENCH_HALF.x-2),y:clamp(p.y,QUENCH_HALF.y+2,180-QUENCH_HALF.y-2)}}
// The center must cross the inner rim; contact with the tank exterior is not immersion.
function quenchInBath(p){const b=QUENCH_BATH;return p.x-QUENCH_HALF.x>=b.x+5&&p.x+QUENCH_HALF.x<=b.x+b.w-5&&p.y-QUENCH_HALF.y>=b.y+5&&p.y+QUENCH_HALF.y<=b.y+b.h-5}
function quenchGrabRect(p){return{x:p.x-QUENCH_HALF.x-4,y:p.y-QUENCH_HALF.y-2,w:2*QUENCH_HALF.x+8,h:2*QUENCH_HALF.y+4}}
const GAME={
 id:'quenching',material:'heated-blank',materialName:'달군 무구',tool:'quench-bath',manualFinish:true,
 startHeat:92,coolRate:30,targetLow:28,targetHigh:40,falloff:35,
 intro:'작업물을 클릭해 집고, 냉각수 위에서 누른 채 담금질하자.',
 guide:'작업물을 단발 클릭하면 커서에 붙어 이동해. 수면 위에서 좌클릭을 누르고 있는 동안 냉각, 손을 떼면 인양 및 판정. 초록 구간에서 놓아. Space를 눌렀다 떼어도 담금질할 수 있어.',
 ready:'왼쪽 작업물을 한 번 클릭해 집어.',
 labels:{initial:'시작 온도 지수',final:'최종 온도 지수',target:'적정 냉각 구간',duration:'침수 시간(초)',rate:'초당 냉각량',success:'공정 판정'},
 applyGeometry(g){QUENCH_HALF={x:Math.ceil(12*g.scaleX),y:Math.ceil(48*g.scaleY)}},
 reset(){return{carrying:false,liftedAt:-999,temp:this.startHeat,initial:this.startHeat,band:quenchBand(this),dipped:false,immersed:false,duration:0,lastAt:null,pos:{...QUENCH_TRAY},pointer:null,offset:{x:0,y:0},steam:[],steamCarry:0,steamSerial:0,enteredAt:-999,waterPos:null}},
 settings(){setupTuning(this,[tune('startHeat','시작 온도 지수',60,100,1,'칸',true),tune('coolRate','초당 냉각량',5,65,1,'칸'),tune('targetLow','적정 냉각 하한',5,60,1,'칸',true),tune('targetHigh','적정 냉각 상한',10,75,1,'칸',true),tune('falloff','영역 밖 감점 거리',10,75,1,'칸')],'시작 온도와 판정 구간은 다음 시도에 적용. 냉각 속도는 실시간 변경할 수 있어. 수치는 게임용 온도 지수야.');},
 onTune(k,before){if(active&&state.immersed&&before?.coolRate!==this.coolRate)this.advance(before.coolRate);this.targetHigh=Math.min(this.targetHigh,this.startHeat-1);this.targetLow=Math.min(this.targetLow,this.targetHigh-1);if(!active&&!finished)state=this.reset()},
 advance(rate=this.coolRate){const s=state;if(!s.immersed)return;const now=performance.now()/1000,dt=Math.max(0,now-(s.lastAt??now));s.lastAt=now;quenchStep(s,{coolRate:rate},dt);},
 pickup(){if(!active||state.carrying)return;state.carrying=true;this.positionGrab();say('작업물을 냉각조 위로 이동해.');},
 dip(){if(!active||state.immersed||!state.carrying||!quenchInBath(state.pos))return false;const s=state;s.immersed=true;s.dipped=true;s.waterPos={...s.pos};s.lastAt=performance.now()/1000;s.enteredAt=s.lastAt;s.steamCarry=1;say('누르는 동안 냉각 · 적정 온도에서 손을 떼.');return true;},
 lift(){if(!state.immersed)return;this.advance();state.immersed=false;state.lastAt=null;state.liftedAt=performance.now()/1000;state.pointer=null;this.complete();},
 move(p){if(!active||!state.carrying||state.immersed)return;state.pos=quenchPosition(p);const b=QUENCH_BATH;if(p.x>=b.x+5&&p.x<=b.x+b.w-5&&p.y>=b.y+5&&p.y<=b.y+b.h-5)state.pos={x:clamp(p.x,b.x+5+QUENCH_HALF.x,b.x+b.w-5-QUENCH_HALF.x),y:clamp(p.y,b.y+5+QUENCH_HALF.y,b.y+b.h-5-QUENCH_HALF.y)};if(quenchInBath(state.pos))say('좌클릭 유지로 담금질');this.positionGrab();},
 eventPoint(e){const r=$('#sceneWrap').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*320,y:(e.clientY-r.top)/r.height*180}},
 positionGrab(){const b=$('#quenchWorkpiece');if(b){placeSceneButton(b,quenchGrabRect(state.pos));b.disabled=state.carrying;}},
 release(){const s=state;if(!s)return;s.pointer=null;if(s.immersed){this.advance();s.immersed=false;s.lastAt=null;}$('#sceneWrap')?.classList.remove('quench-dragging');},
 controls(){
  const w=$('#sceneWrap');this.pointerAbort?.abort();this.pointerAbort=new AbortController();const signal=this.pointerAbort.signal;
  w.classList.add('quench-surface');w.setAttribute('aria-label','작업물을 클릭해 집고 냉각수 위에서 누르는 동안 담금질, 해제하여 인양.');
  const b=sceneButton('quenchWorkpiece','작업물 집기',quenchGrabRect(state.pos),'','quench-workpiece');
  b.addEventListener('click',e=>{if(!active||state.carrying)return;e.stopPropagation();this.pickup();},{signal});
  w.addEventListener('pointermove',e=>{if(active&&state.carrying&&!state.immersed)this.move(this.eventPoint(e));},{signal});
  w.addEventListener('pointerdown',e=>{if(!active||!state.carrying||state.pointer!==null||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();this.move(this.eventPoint(e));if(this.dip()){state.pointer=e.pointerId;try{w.setPointerCapture(e.pointerId)}catch{}w.classList.add('quench-dragging');}},{signal});
  w.addEventListener('pointerup',e=>{if(state.pointer!==e.pointerId)return;this.lift();},{signal});
  for(const event of ['pointercancel','lostpointercapture'])w.addEventListener(event,e=>{if(state.pointer===e.pointerId){if(state.immersed){cancel();}else this.release();}},{signal});
  w.addEventListener('contextmenu',e=>{e.preventDefault();if(active&&state.carrying&&!state.immersed){state.carrying=false;state.pos={...QUENCH_TRAY};this.positionGrab();say('작업물을 다시 받침에 놓았어.')}},{signal});
  this.holdEnd=()=>{if(active&&state.immersed){this.advance();state.immersed=false;state.lastAt=null;cancel();}else this.release();};
  this.keyHold=(k,on)=>{if(k!=='Space')return false;if(on){if(!state.carrying)this.pickup();this.move({x:222,y:87});this.dip();}else if(state.immersed)this.lift();return true};
 },
 tick(dt){
  const s=state;if(!s.immersed)return;this.advance();
  // Cooling at zero waits for release; no automatic result.
  // Frame-rate-independent steam spawning; keep particles as separate rising vapor puffs.
  s.steamCarry+=dt*(7+s.temp*.26);let count=Math.floor(s.steamCarry);s.steamCarry-=count;
  const b=QUENCH_BATH,p=s.waterPos||s.pos,now=performance.now()/1000;
  while(count-->0){const i=s.steamSerial++,x=clamp(p.x+Math.sin(i*2.399)*13,b.x+7,b.x+b.w-7),y=clamp(p.y+Math.cos(i*1.53)*33,b.y+7,b.y+b.h-7);s.steam.push({x,y,at:now,life:.65+(i%5)*.13,drift:Math.sin(i*2.1)*14,r:3+i%4});}
  if(s.steam.length>64)s.steam.splice(0,s.steam.length-64);
 },
 complete(){if(!active)return;const s=state,score=quenchScore(s,this);s.immersed=false;s.lastAt=null;finish(score,{initial:s.initial,final:round(s.temp),target:s.band.lo+'–'+s.band.hi,duration:round(s.duration),rate:this.coolRate,success:score===100?'성공':s.temp>s.band.hi?'냉각 부족':'과냉각'});},
 ui(){
  const s=state;meter('#mainMeter','현재 온도 지수',s.temp,s.band.lo,s.band.hi,'적정 '+s.band.lo+'–'+s.band.hi);$('#mainMeter').querySelector('.meter')?.classList.add('quench-meter');
  simpleMeter('#subMeter','냉각 진행',clamp((s.initial-s.temp)/s.initial*100),round(s.duration)+'초 침수');
  if(active)status(s.immersed?(quenchInBand(s)?'적정 온도 · 지금 놓기':s.temp<s.band.lo?'과냉각 · 손을 떼기':'담금질 중 · 냉각 중'):(s.carrying?(quenchInBath(s.pos)?'좌클릭 유지로 담금질':'냉각조로 이동'):'작업물을 한 번 클릭'),Math.round(s.temp)+' · 목표 '+s.band.lo+'–'+s.band.hi);
 },
 draw(t,s){drawQuenchScene(t,s)}
};
function quenchBlade(x,y,s,under=false){
 ctx.save();ctx.translate(x,y);ctx.rotate(-Math.PI/2);const geo=typeof game!=='undefined'?game?.profileGeometry:null;ctx.scale(geo?.scaleY||.88,geo?.scaleX||1);
 const [base,edge,shadow]=heatPalette(s.temp),outer=under?'#466775':'#292c2c';
 poly([[-48,-5],[-35,-5],[-34,-11],[28,-11],[47,0],[28,11],[-34,11],[-35,5],[-48,5]],outer);
 poly([[-32,-9],[28,-9],[44,0],[28,9],[-32,9]],under?'#6f9999':base);
 poly([[-32,0],[44,0],[28,9],[-32,9]],under?'#527a83':edge);rect(-46,-3,14,6,shadow);rect(-31,-8,55,2,under?'#b0d6d2':'#ffe2ad');ctx.restore();
}
function drawSteam(t,s){
 s.steam=s.steam.filter(p=>t-p.at<p.life);
 for(const p of s.steam){const age=t-p.at;if(age<0||age>p.life)continue;const f=age/p.life,x=p.x+p.drift*f,y=p.y-25*f,r=p.r+f*10;
  ctx.save();ctx.globalAlpha=Math.sin(f*Math.PI)*.54;circleScreen(x,y,r,'#e9eeec');circleScreen(x-r*.55,y+r*.14,r*.62,'#f2f1e8');circleScreen(x+r*.55,y-r*.18,r*.65,'#dbe9e4');ctx.restore();}
}
function drawQuenchScene(t,s){
 room45(t,'metal');
 rect(38,37,94,100,'#362d27');rect(41,40,88,94,'#76685b');rect(44,43,82,88,'#51443a');rect(47,46,76,82,'#6b5947');
 castText(85,29,'작업물 받침','#e3c4a2',9);
 const b=QUENCH_BATH;rect(b.x-4,b.y-4,b.w+8,b.h+8,'#302a28');rect(b.x-2,b.y-2,b.w+4,b.h+4,'#8d806a');rect(b.x,b.y,b.w,b.h,'#29454b');rect(b.x+5,b.y+5,b.w-10,b.h-10,'#456d70');
 for(let i=0;i<10;i++){const y=b.y+9+i*8,x=b.x+9+Math.sin(t*1.8+i)*3;rect(x,y,b.w-20,1,i%2?'#537d7d':'#6c9694');}
 for(const x of [b.x+2,b.x+b.w-3])for(let y=b.y+8;y<b.y+b.h-4;y+=22)rect(x,y,2,4,'#b39c70');
 const tx=b.x+b.w/2,ty=b.y+b.h/2,{x,y}=s.pos;
 castText(tx,29,'냉각조','#b8e4db',9);
 if(s.immersed){
  ctx.save();ctx.beginPath();ctx.rect(b.x+5,b.y+5,b.w-10,b.h-10);ctx.clip();
  quenchBlade(x,y,s,true);ctx.globalAlpha=.16;rect(b.x+5,b.y+5,b.w-10,b.h-10,'#75c9db');ctx.globalAlpha=1;
  for(let i=0;i<4;i++){const f=(t*1.6+i*.25)%1;ctx.save();ctx.globalAlpha=(1-f)*.75;ctx.strokeStyle='#b0e5e4';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,y,8+f*36,14+f*27,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  if(t-s.enteredAt<.35){const f=Math.max(0,(t-s.enteredAt)/.35);for(let i=0;i<11;i++){const a=i*2.4;circleScreen(x+Math.cos(a)*(8+f*25),y+Math.sin(a)*(12+f*35),1.5,'#e0f7f1');}}
  ctx.restore();
 }else{if(s.carrying&&active){ctx.save();ctx.globalAlpha=.35;quenchBlade(x+5,y+5,s,true);ctx.restore();if(quenchInBath(s.pos)){ctx.strokeStyle='#b6edb2';ctx.lineWidth=1.5;ctx.strokeRect(b.x+5,b.y+5,b.w-10,b.h-10);}}if(s.temp>60){ctx.save();ctx.globalAlpha=(s.temp-60)/100;circleScreen(x,y,24,'#d29b4d');ctx.restore();}quenchBlade(x,y,s);}
 drawSteam(t,s);if(t-s.liftedAt<.5){const f=Math.max(0,(t-s.liftedAt)/.5);for(let i=0;i<8;i++)circleScreen(x+Math.sin(i*2.4)*(9+f*16),y+Math.cos(i*1.9)*(20+f*24),1.4,'#c1edf1');}
 if(active){const c=s.immersed&&quenchInBand(s)?'#c2f59d':'#e8d7ab';const r=quenchGrabRect(s.pos);ctx.save();ctx.strokeStyle=c;ctx.setLineDash([3,3]);ctx.lineWidth=1;ctx.strokeRect(r.x,r.y,r.w,r.h);ctx.restore();}
 castText(tx,151,s.immersed?'손을 떼면 인양':'좌클릭 유지 → 침수','#dbede1',9);
 castText(85,151,Math.round(s.temp)+' / 100','#e8d3ae',10);
}
