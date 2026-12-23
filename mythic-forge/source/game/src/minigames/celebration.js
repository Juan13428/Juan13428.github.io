// Presentation-only completion effects. Existing scoring and result data remain unchanged.
const SUCCESS_STYLES={
 heating:{title:'가열',color:'#ffae59',light:'#ffe0a0',detail:'적정 온도 유지 완료',notes:[392,523,659],wave:'triangle'},
 forging:{title:'단조',color:'#f6c468',light:'#fff0b5',detail:'망치질 공정 완료',notes:[523,784,1047],wave:'triangle'},
 casting:{title:'주조',color:'#ffc36a',light:'#fff0b8',detail:'모든 주형 적정량 충전',notes:[330,523,784],wave:'sine'},
 sawing:{title:'재단',color:'#cfad77',light:'#f9e4b5',detail:'목재 형태 완성',notes:[440,587,740],wave:'triangle'},
 tanning:{title:'무두질',color:'#b4d49a',light:'#f7e6b6',detail:'가죽 표면 정리 완료',notes:[392,494,587],wave:'sine'},
 sharpening:{title:'연마',color:'#a9dce9',light:'#f5ffff',detail:'두 눈금 모두 적정',notes:[659,988,1319],wave:'sine'},
 grinding:{title:'그라인더',color:'#e4b38c',light:'#fff3c4',detail:'모든 구간 정밀 가공 완료',notes:[440,659,880],wave:'triangle'},
 quenching:{title:'담금질',color:'#8cd9e1',light:'#e6ffff',detail:'적정 냉각 구간 도달',notes:[392,587,784],wave:'sine'},
 gemcutting:{title:'보석 세공',color:'#9de8c7',light:'#f2ffda',detail:'보석의 면 가공 완료',notes:[659,880,1175],wave:'sine'}
};
const SUCCESS_DURATION=2600;
let successFx=null,successAudio=null;
function processSuccess(g,s,r){
 if(!r||r.status!=='completed')return false;
 switch(g.id){
  case 'heating':return s.good+1e-8>=g.holdSeconds;
  case 'forging':return s.hits.length===s.notes.length&&r.rawScore>=80;
  case 'casting':case 'grinding':case 'quenching':case 'gemcutting':return r.metrics.success==='성공';
  case 'sawing':return r.rawScore>=60&&r.metrics.cuts>0&&r.metrics.discard>0&&r.metrics.shape>=50;
  case 'tanning':return s.stats.damage===0&&r.rawScore>=80;
  case 'sharpening':return s.reason==='perfect'&&r.rawScore===100;
  default:return false;
 }
}
function unlockSuccessAudio(g){try{if(!$('#successSound')?.checked)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;successAudio=successAudio||g.audio||new A();successAudio.resume().catch(()=>{});}catch{}}
function playSuccessSound(style,perfect){try{
 if(!$('#successSound')?.checked||!successAudio||successAudio.state!=='running')return;
 const a=successAudio,at=a.currentTime+.015;
 const notes=perfect?[...style.notes,style.notes.at(-1)*1.25]:style.notes;
 notes.forEach((hz,i)=>{const t=at+i*.085,o=a.createOscillator(),g=a.createGain();o.type=style.wave;o.frequency.value=hz;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.047,t+.016);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.36);});
 }catch{}}
function resetSuccessFx(){successFx=null;const el=$('#successOverlay');if(el)el.hidden=true;$('#sceneWrap')?.classList.remove('success-active','success-perfect');}
function beginSuccessFx(g,s,r,now=performance.now()){
 resetSuccessFx();if(!processSuccess(g,s,r))return false;
 const style=SUCCESS_STYLES[g.id],perfect=r.rawScore===100,reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 successFx={id:g.id,style,start:now,perfect,reduced,seeds:Array.from({length:44},(_,i)=>({angle:i*2.39996,speed:24+(i*37%80),delay:(i%7)*.042,size:1+i%3,drift:(i*13%17)-8}))};
 const el=$('#successOverlay');el.style.setProperty('--success-color',perfect?'#ffe09a':style.color);el.style.setProperty('--success-light',perfect?'#fff2c9':style.light);
 $('#successTitle').textContent=perfect?'완벽한 '+style.title+'!':style.title+' 성공!';
 $('#successScore').textContent=r.rawScore+'점';$('#successDetail').textContent=style.detail;
 el.hidden=false;$('#sceneWrap').classList.add('success-active');if(perfect)$('#sceneWrap').classList.add('success-perfect');
 $('#resultTitle').textContent=style.title+' 성공';status(style.title+' 성공',r.rawScore+'점');say(style.detail+' · '+r.rawScore+'점');
 playSuccessSound(style,perfect);return true;
}
function fxRing(x,y,r,scale,color,alpha=1){if(alpha<=0)return;ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y,Math.max(1,r),Math.max(1,r*scale),0,0,Math.PI*2);ctx.stroke();ctx.restore();}
function fxStar(x,y,r,color,alpha=1){if(alpha<=0||r<=0)return;ctx.save();ctx.globalAlpha=alpha;poly([[x,y-r],[x+r*.22,y-r*.22],[x+r,y],[x+r*.22,y+r*.22],[x,y+r],[x-r*.22,y+r*.22],[x-r,y],[x-r*.22,y-r*.22]],color);ctx.restore();}
function fxGlow(x,y,r,color,alpha){if(alpha<=0)return;ctx.save();ctx.globalAlpha=alpha;const grad=ctx.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,'transparent');ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();}
function fxOutline(points,color,alpha,width=2){if(!points?.length||alpha<=0)return;ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.stroke();ctx.restore();}
function fxBurst(f,x,y,age,mode){
 const {color,light}=f.style;
 for(let i=0;i<f.seeds.length;i++){
  const p=f.seeds[i],t=age-p.delay;if(t<0||t>1.25)continue;
  const a=1-t/1.25,travel=p.speed*(1-Math.exp(-t*2.6));let px=x+Math.cos(p.angle)*travel,py=y+Math.sin(p.angle)*travel*.62;
  ctx.save();ctx.globalAlpha=a*.9;ctx.fillStyle=i%3===0?light:color;
  if(mode==='embers'){px=x+Math.cos(p.angle)*travel*.66+p.drift*t;py=y-8-p.speed*t*.75;ctx.fillRect(Math.round(px),Math.round(py),p.size,p.size);}
  else if(mode==='chips'){py+=34*t*t;ctx.translate(px,py);ctx.rotate(p.angle+t*6);ctx.fillRect(-p.size,-1,p.size+2,2);}
  else if(mode==='sparks'){ctx.strokeStyle=i%3===0?light:color;ctx.lineWidth=i%4===0?2:1;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-Math.cos(p.angle)*(4+p.size*2)*a,py-Math.sin(p.angle)*(4+p.size*2)*a);ctx.stroke();}
  else if(mode==='water'){py+=32*t*t;ctx.beginPath();ctx.ellipse(px,py,Math.max(1,p.size*.65),p.size+1,0,0,Math.PI*2);ctx.fill();}
  else if(mode==='dust'){py-=t*20;ctx.fillRect(Math.round(px),Math.round(py),p.size,p.size);}
  else {ctx.restore();fxStar(px,py,p.size+1,light,a);continue;}
  ctx.restore();
 }
}
function effectForProcess(f,s,age){
 const {color,light}=f.style,decay=Math.max(0,1-age/1.7),pulse=Math.sin(Math.min(1,age/.8)*Math.PI);
 switch(f.id){
  case 'heating':{
   const [x,y]=P(-14,0);fxGlow(x,y,65,color,decay*.55);fxRing(x,y,15+age*51,.65,light,decay*.8);fxBurst(f,x,y,age,'embers');
   for(let i=0;i<4;i++)fxStar(x-19+i*13,y-13-Math.sin(age*3+i)*6,3+3*pulse,light,decay);break;
  }
  case 'forging':{
   const {x,y}=s.lastImpact||{x:160,y:84};fxGlow(x,y,50,light,decay*.65);
   fxRing(x,y,5+age*92,.70,color,decay);fxRing(x,y,12+age*58,.70,light,decay*.75);fxBurst(f,x,y,age,'sparks');
   fxStar(x,y,Math.max(1,14*(1-age*1.4)),light,decay);break;
  }
  case 'casting':{
   s.molds.forEach((m,i)=>{const [x,y]=P(m.cx,0),t=age-i*.12;if(t<0)return;const a=Math.max(0,1-t/1.5);fxGlow(x,y,32,color,a*.58);fxRing(x,y,8+t*22,.95,light,a*.9);
    const half=Math.min(m.w*.36,27);fxOutline(m.path.map(([u,v])=>P(m.cx+u*half,v*32)),light,a);
    for(let j=0;j<3;j++)fxStar(x+(j-1)*11,y-11+j*12,Math.max(1,4+3*Math.sin(t*5+j)),light,a);});fxBurst(f,160,80,age,'sparks');break;
  }
  case 'sawing':{
   s.pieces.filter(p=>!p.removed).forEach(p=>fxOutline(p.poly.map(q=>P(q[0],q[1])),light,decay*.94));fxRing(160,80,24+age*52,.72,light,decay*.6);fxBurst(f,160,80,age,'chips');break;
  }
  case 'tanning':{
   fxOutline(TAN_OUTLINE,light,decay*.82);fxGlow(157,82,72,color,decay*.28);fxBurst(f,160,80,age,'dust');
   for(let i=0;i<10;i++){const x=80+(i*37)%155,y=39+(i*29)%83,t=age-i*.063;if(t>=0&&t<.7)fxStar(x,y,7*Math.sin(t/.7*Math.PI),light,decay);}break;
  }
  case 'grinding':{
   fxGlow(160,86,88,color,decay*.47);fxRing(160,86,20+age*76,.52,light,decay);fxBurst(f,160,86,age,'sparks');
   for(let i=0;i<5;i++){const t=age-i*.10;if(t>=0&&t<.8)fxStar(78+i*41,74,6*Math.sin(t/.8*Math.PI),light,decay);}break;
  }
  case 'quenching':{
   const {x,y}=s.pos||{x:85,y:86};fxGlow(x,y,44,light,decay*.42);fxRing(223,87,15+age*62,.72,color,decay);fxRing(223,87,8+age*42,.85,light,decay*.9);fxBurst(f,223,87,age,'water');fxStar(x,y-35,5+5*pulse,light,decay);break;
  }
  case 'gemcutting':{
   fxGlow(160,84,65,color,decay*.55);fxRing(160,84,15+age*65,1,light,decay*.8);fxBurst(f,160,84,age,'stars');
   for(let i=0;i<6;i++){const a=i*Math.PI/3+age*.3;fxStar(160+Math.cos(a)*35,84+Math.sin(a)*35,5+5*pulse,light,decay);}break;
  }
  case 'sharpening':{
   const {x,y}=s.pos;fxGlow(x,y,70,color,decay*.5);fxRing(x,y,17+age*52,.58,light,decay*.7);fxBurst(f,x,y,age,'stars');
   ctx.save();ctx.beginPath();[[-50,-3],[-34,-3],[-32,-10],[29,-10],[48,0],[29,10],[-32,10],[-34,3],[-50,3]].forEach(([u,v],i)=>i?ctx.lineTo(x+u,y+v):ctx.moveTo(x+u,y+v));ctx.closePath();ctx.clip();
   const sweep=x-66+age*115;ctx.globalAlpha=decay;poly([[sweep-13,y-16],[sweep-3,y-16],[sweep+16,y+16],[sweep+6,y+16]],light);ctx.restore();fxStar(x+34,y-5,5+6*pulse,light,decay);break;
  }
 }
 if(f.perfect&&age<1.3){for(let i=0;i<6;i++){const a=i*Math.PI/3+age*.7;fxStar(160+Math.cos(a)*(70+age*12),80+Math.sin(a)*(41+age*7),3+2*pulse,'#fff2b9',decay);}}
}
function drawSuccessFx(now,s){const f=successFx;if(!f)return;const age=Math.max(0,(now-f.start)/1000);if(age*1000>=SUCCESS_DURATION){resetSuccessFx();return;}if(f.reduced)return;ctx.save();effectForProcess(f,s,age);ctx.restore();}
