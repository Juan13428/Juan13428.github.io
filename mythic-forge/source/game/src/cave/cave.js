/* 수직 동굴 탐험 진행. 이동, 채집, 슬라임, 등불을 돌리고 결과만 돌려준다. 재고와 도면 반영은 game.js가 처리한다. */
const CaveGame=(()=>{
  'use strict';
  const VW=480,VH=270,T=16,STEP=1/60,A=CaveArt,el=id=>document.getElementById(id);
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sign=v=>v<0?-1:1;
  let X=null,R=null,run=null,raf=0,last=0,acc=0;
  const keys=new Set(),mouse={x:VW/2,y:VH/2,aim:false};
  const TOOLS=[{id:'coagulant',name:'응고제',key:'1'},{id:'net',name:'그물망',key:'2'},{id:'trap',name:'덫',key:'E'}];

  /* 소리: 짧은 합성음만 쓴다. */
  let audio=null,muted=false;
  function beep(from,to,time=.1,type='square',vol=.04){if(muted)return;try{audio=audio||new AudioContext();const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+time);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+time);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+time)}catch{}}
  const sfx={hit:()=>beep(300,120,.08),pop:()=>{beep(260,720,.12,'sine',.09)},shoot:()=>beep(700,260,.12,'triangle',.07),dig:()=>beep(210,150,.05,'square',.03),get:()=>{beep(620,930,.09,'triangle',.07)},chest:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,f,.16,'triangle',.07),i*90)),hurt:()=>beep(180,60,.22,'sawtooth',.06),jump:()=>beep(260,420,.08,'sine',.04)};

  /* 충돌: 바위는 막고, 나무 발판은 위에서만 밟는다. */
  const rock=(x,y)=>run.map.at(Math.floor(x/T),Math.floor(y/T))===1;
  const plank=(x,y)=>run.map.at(Math.floor(x/T),Math.floor(y/T))===2;
  function move(b,dt,drop=false){
    b.wall=0;let nx=b.x+b.vx*dt;const hw=b.w/2,side=nx+sign(b.vx)*hw;
    if(b.vx){let blocked=false;for(let y=b.y-1;y>b.y-b.h;y-=6)if(rock(side,y))blocked=true;if(rock(side,b.y-b.h+1))blocked=true;
      if(blocked){
        // 한 칸 높이는 그냥 올라선다.
        const lift=Math.ceil((b.y-1)/T)*T-T,free=b.ground&&!rock(side,lift-1)&&!rock(side,lift-b.h)&&!rock(b.x-hw+1,lift-b.h)&&!rock(b.x+hw-1,lift-b.h)&&b.y-lift<=T;
        if(free&&b.steps){b.y=lift;b.x=nx}else{b.x=b.vx>0?Math.floor(side/T)*T-hw-.01:Math.floor(side/T)*T+T+hw+.01;b.wall=sign(b.vx);b.vx=0}
      }else b.x=nx}
    const ny=b.y+b.vy*dt,was=b.ground;b.ground=false;
    if(b.vy>=0){for(const x of [b.x-hw+1,b.x,b.x+hw-1]){const row=Math.floor(ny/T);if(rock(x,ny)||(!drop&&plank(x,ny)&&b.y<=row*T+.01)){b.y=row*T;b.vy=0;b.ground=true;return}}b.y=ny;
      // 내리막에서 떠 보이지 않게 붙인다.
      if(was&&b.steps&&!drop)for(let k=1;k<=T;k++)if(rock(b.x,b.y+k)){b.y+=k;b.vy=0;b.ground=true;break}
    }else{for(const x of [b.x-hw+1,b.x+hw-1])if(rock(x,ny-b.h)){b.y=(Math.floor((ny-b.h)/T)+1)*T+b.h;b.vy=0;return}b.y=ny}
  }

  const depth=()=>run.map.depth(run.p.y/T),floor=()=>run.map.floorAt(run.p.y/T-1),zone=()=>run.map.zoneOf[floor()];
  function burst(x,y,colors,n=10,speed=90){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=speed*(.3+Math.random()*.7);run.fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,life:.35+Math.random()*.4,c:colors[i%colors.length],r:1+(i%3)})}}
  function say(text,x,y,icon=''){const d=document.createElement('div');d.className='cave-float';d.innerHTML=icon+'<span></span>';d.lastChild.textContent=text;el('caveFloats').append(d);run.floats.push({d,x,y,t:0})}
  function give(id,n,x,y){CaveRules.add(run.bag,id,n);say('+'+n+' '+run.names[id],x,y,run.icon(id,.3));sfx.get();hud()}

  /* 슬라임 */
  function spawn(s){const [w,h]={small:[11,8],medium:[17,12],large:[29,20]}[s.size];return {home:s.x*T+8,rest:0,...s,x:s.x*T+8,y:s.y*T,vx:0,vy:0,w,h,state:'free',t:0,hop:Math.random()*1.5,dir:Math.random()<.5?-1:1,flash:0,ground:false}}
  const gone=s=>{s.state='gone';run.actions++;hud()};
  function pop(s){burst(s.x,s.y-7,A.slimeColor[s.kind],18,130);sfx.pop();give(s.drop,X.gather.kill.amount,s.x,s.y-18);gone(s)}
  /* 대형의 돌진: 웅크리기 → 돌진 → 지쳐서 쉬기. 쉬는 동안이 곡괭이로 때릴 틈이다. */
  function charge(s,dt,hunt){
    const C=X.charge;s.rest-=dt;
    if(!s.charge){if(hunt&&s.ground&&s.rest<=0){s.charge='windup';s.ct=C.windup;s.dir=sign(run.p.x-s.x);s.vx=0;beep(120,200,.3,'sawtooth',.05)}return}
    s.ct-=dt;
    if(s.charge==='windup'){s.vx=0;if(s.ct<=0){s.charge='dash';s.ct=C.seconds;s.steps=true;sfx.jump()}}
    else{s.vx=s.dir*C.speed;if(Math.random()<dt*24)run.fx.push({x:s.x-s.dir*12,y:s.y-2,vx:0,vy:-20,life:.4,c:'#b9a28e',r:2});
      if(s.hitWall||s.ct<=0){if(s.hitWall){burst(s.x+s.dir*14,s.y-8,['#d9c7b0','#8a7568'],12);sfx.hit()}s.charge=null;s.steps=s.hitWall=false;s.vx=0;s.rest=C.rest;s.hop=C.rest}}}
  function slimeStep(s,dt){
    s.flash=Math.max(0,s.flash-dt);const p=run.p,far=Math.abs(s.x-p.x)>420||Math.abs(s.y-p.y)>300;
    if(far&&s.state==='free')return;
    if(s.state==='net'){s.t-=dt;if(s.t<=0){s.state='free';say(s.tear?'그물을 찢고 나왔어!':'그물을 빠져나갔어!',s.x,s.y-s.h-8);s.tear=false}}
    if(s.state==='solid'){s.t-=dt;if(s.t<=0){s.state='free';say('굳은 게 풀렸어!',s.x,s.y-20)}}
    if(s.state==='flee'){
      s.t-=dt;if(Math.random()<dt*14)run.fx.push({x:s.x,y:s.y-2,vx:0,vy:0,life:2.5,c:'#c9dcf0',r:2,still:true});
      if(s.t<=0&&s.ground){s.state='solid';s.t=X.coagulant.solid;s.vx=0;burst(s.x,s.y-8,['#fff','#bccadb'],12,70);say('굳었어! F로 해체',s.x,s.y-20);beep(900,1400,.1,'triangle',.06)}
    }
    if(s.state==='free'||s.state==='flee'){
      const flee=s.state==='flee',left=flee?clamp(s.t/X.coagulant.flee,0,1):1,Z=X.sizes[s.size],near=!flee&&Math.abs(p.x-s.x)<Z.sight&&Math.abs(p.y-s.y)<44;
      const scared=near&&s.temper==='flee',hunt=near&&s.temper==='attack';
      if(near&&!s.near&&s.temper!=='patrol')say(scared?'!?':'!!',s.x,s.y-s.h-8);s.near=near;
      if(!flee&&s.size==='large'&&s.temper==='attack')charge(s,dt,hunt);
      if(s.charge)s.hop=.3;
      if(s.ground&&!s.charge){s.vx*=Math.pow(.0005,dt);s.hop-=dt;
        if(s.hop<=0&&!(flee&&s.t<=0)){
          if(flee||scared){s.dir=s.turn>0?s.dir:sign(s.x-p.x);s.turn=(s.turn||0)-1}else if(hunt)s.dir=sign(p.x-s.x);else if(s.temper==='patrol'){if(Math.abs(s.x-s.home)>X.patrol)s.dir=sign(s.home-s.x)}else if(Math.random()<.3)s.dir*=-1;
          // 돌아다닐 때는 갱도로 떨어지지 않는다. 도망칠 때는 갱도로도 뛰어든다.
          if(!flee&&!hunt&&!scared){const ax=s.x+s.dir*34;if(!rock(ax,s.y+4)&&!rock(ax,s.y+20))s.dir*=-1}
          const quick=s.size==='small'?1:.8,pace=s.temper==='patrol';s.vx=s.dir*(flee?60+90*left:scared?122*quick:hunt?84:pace?52:42);s.vy=-(flee?90+75*left:scared||hunt?150:110);s.ground=false;s.hop=flee?.08+.7*(1-left):scared?.18:hunt?.6:pace?.35:1+Math.random()*1.4}
      }
      const vx=s.vx;move(s,(s.vy+=520*dt,dt),flee&&plank(s.x,s.y+2)&&Math.random()<.4);if(s.wall&&s.charge)s.hitWall=true;else if(s.wall){/* 뛰어오르는 동안에는 턱을 넘으려고 계속 민다 */if(s.vy<0)s.vx=vx;else{s.dir=-s.wall;s.turn=2;s.vx=-vx*.4}}
      if(!flee&&Z.touch&&p.safe<=0&&Math.abs(p.x-s.x)<(p.w+s.w)/2-1&&p.y>s.y-s.h&&p.y-p.h<s.y){
        const c=R.touchCurse(depth())*Z.touch;run.curse+=c;p.safe=1.2;p.stun=.18;p.vx=sign(p.x-s.x)*130;p.vy=-130;p.climb=false;run.hold=0;burst(p.x,p.y-14,['#b77be0','#6f3fa3'],12);say('저주 +'+Math.round(c),p.x,p.y-34);sfx.hurt()}
      for(const t of run.traps)if(!t.slime&&s.state!=='gone'&&Math.abs(t.x-s.x)<12&&Math.abs(t.y-s.y)<8){t.slime=s;s.state='trap';s.charge=null;s.x=t.x;s.y=t.y;s.vx=s.vy=0;say('덫에 걸렸어!',s.x,s.y-22);sfx.hit()}
    }else if(!s.ground){s.vx=0;s.vy+=520*dt;move(s,dt)}
  }

  /* 도구 */
  const muzzle=()=>({x:run.p.x+sign(world().x-run.p.x)*6,y:run.p.y-15});
  const world=()=>({x:mouse.x+run.cam.x,y:mouse.y+run.cam.y});
  function velocity(){const m=muzzle(),w=world(),a=Math.atan2(w.y-m.y,w.x-m.x),v=run.tool==='net'?270:330;return {vx:Math.cos(a)*v,vy:Math.sin(a)*v}}
  function shoot(){
    if(run.ammo[run.tool]<=0){say(TOOLS.find(t=>t.id===run.tool).name+'이 없어',run.p.x,run.p.y-34);return}
    run.ammo[run.tool]--;run.shots.push({...muzzle(),...velocity(),kind:run.tool,life:2});sfx.shoot();hud()}
  function setTrap(){const p=run.p;if(!p.ground||run.over)return;if(run.ammo.trap<=0){say('덫이 없어',p.x,p.y-34);return}run.ammo.trap--;run.traps.push({x:p.x+p.face*12,y:p.y,slime:null});
    const t=run.traps.at(-1);if(rock(t.x,t.y-4)||!(rock(t.x,t.y+2)||plank(t.x,t.y+2)))t.x=p.x;sfx.hit();hud()}
  function refill(){const id=X.lamp.refillMaterial;if(run.oil>=X.lamp.oil-1)return;if(!run.bag[id]){say(run.names[id]+'이 있어야 기름을 채워',run.p.x,run.p.y-34);return}run.bag[id]--;run.oil=Math.min(X.lamp.oil,run.oil+X.lamp.refill);say('기름 +'+X.lamp.refill,run.p.x,run.p.y-34);sfx.get();hud()}
  function attack(){const p=run.p;if(p.swing>0||p.climb||run.hold)return;p.face=sign(world().x-p.x);p.swing=.3;p.struck=false}
  function strike(){
    const p=run.p,cx=p.x+p.face*16;let hit=false;
    for(const s of run.slimes)if((s.state==='free'||s.state==='flee')&&Math.abs(s.x-cx)<15+s.w/2&&s.y>p.y-34&&s.y-s.h<p.y+8){hit=true;s.hp--;s.flash=.12;if(s.size!=='large'){s.vx=p.face*110;s.vy=-90;s.ground=false}burst(s.x,s.y-6,A.slimeColor[s.kind],6);if(s.hp<=0)pop(s);else sfx.hit()}
    if(!hit)beep(150,90,.05,'triangle',.03)}
  function shotStep(b,dt){
    b.life-=dt;b.vy+=300*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
    const r=b.kind==='net'?11:5;
    for(const s of run.slimes)if((s.state==='free'||(b.kind==='net'&&(s.state==='flee'||s.state==='solid')))&&Math.abs(s.x-b.x)<s.w/2+r&&b.y>s.y-s.h-r&&b.y<s.y+r){b.life=0;
      if(b.kind==='net'){const got=R.netResult(s.size,s.state!=='free'),top=s.y-s.h-8;
        if(got==='none'){burst(b.x,b.y,['#f1e2bd'],12);say('너무 커서 그물이 안 통해! 덫을 써 봐',s.x,top);sfx.hit();return}
        s.state='net';s.charge=null;s.vx=0;s.tear=got==='tear';s.t=s.tear?X.netTear:X.netHold;say(s.tear?'그물을 찢고 있어! 응고제를 먼저 맞혀야 해':'그물로 잡았어! F로 담기',s.x,top);sfx.pop()}
      else{s.state='flee';s.charge=null;s.steps=false;s.t=X.coagulant.flee;s.hop=0;s.turn=0;burst(b.x,b.y,['#fff','#bccadb','#8d9bb0'],14);say('도망간다! 쫓아가!',s.x,s.y-22);sfx.hit()}return}
    if(rock(b.x,b.y)){b.life=0;burst(b.x,b.y,b.kind==='net'?['#f1e2bd']:['#fff','#bccadb'],7,60)}}

  /* F키: 가장 가까운 것 하나에만 반응한다. */
  function target(){
    const p=run.p,near=(x,y,r=20)=>Math.abs(x-p.x)<r&&Math.abs(y-p.y)<22,list=[],G=X.gather;
    for(const o of run.objects){if(!near(o.px,o.py,o.type==='exit'?18:22))continue;
      if(o.type==='exit')list.push({o,hold:G.exit.seconds,label:o.label});
      else if(o.type==='chest'&&!o.done)list.push({o,label:'상자 열기'});
      else if(!o.done&&(o.type==='ore'||o.type==='tree'))list.push({o,hold:G[o.type].seconds,label:run.names[o.drop]+(o.type==='ore'?' 캐기':' 베기')})}
    for(const s of run.slimes)if(near(s.x,s.y,26)){if(s.state==='solid')list.push({o:s,slime:true,hold:G.dismantle.seconds,label:'굳은 슬라임 해체'});if((s.state==='net'&&!s.tear)||s.state==='trap')list.push({o:s,slime:true,label:X.sizes[s.size].name+' '+X.slimes[s.kind].name+' 담기'})}
    for(const t of run.traps)if(!t.slime&&near(t.x,t.y,12))list.push({o:t,trap:true,label:'덫 거두기'});
    const pos=q=>Math.abs((q.o.px??q.o.x)-p.x)+(q.trap?14:0)-(q.slime?8:0);
    return list.sort((a,b)=>pos(a)-pos(b))[0]||null}
  function use(q){
    const o=q.o,p=run.p,G=X.gather;run.hold=0;run.needRelease=true;
    if(q.trap){run.traps.splice(run.traps.indexOf(o),1);run.ammo.trap++;hud();return}
    if(q.slime){
      if(o.state==='solid'){burst(o.x,o.y-8,['#fff','#bccadb',...A.slimeColor[o.kind]],20,120);sfx.pop();give(o.drop,G.dismantle.amount,o.x,o.y-18);gone(o);return}
      run.traps=run.traps.filter(t=>t.slime!==o);run.caught.push({kind:o.kind,size:o.size,drop:o.drop});say(X.slimes[o.kind].name+' 생포!',o.x,o.y-22);sfx.chest();gone(o);return}
    if(o.type==='exit'){finish(true);return}
    o.done=true;run.actions++;
    if(o.type==='chest'){
      const got=R.openChest({zone:o.zone,candidates:run.candidates.filter(c=>!run.blueprints.includes(c.id)),opened:run.chests++,rng:run.rng});sfx.chest();burst(o.px,o.py-12,['#ffe07a','#fff6de','#e2ad45'],22,130);
      run.coins+=got.coins;say('+'+got.coins+'전',o.px,o.py-44);Object.entries(got.materials).forEach(([id,n],i)=>{CaveRules.add(run.bag,id,n);say('+'+n+' '+run.names[id],o.px,o.py-30+i*13,run.icon(id,.3))});
      if(got.blueprint){run.blueprints.push(got.blueprint.id);say(got.blueprint.n+' 도면!',o.px,o.py-28,'📜 ')}hud();return}
    burst(o.px,o.py-10,A[o.type==='ore'?'oreColor':'treeColor'][o.drop],16);give(o.drop,G[o.type].amount,p.x,p.y-34)}

  function step(dt){
    const p=run.p,M=run.map,held=(...k)=>k.some(c=>keys.has(c));run.time+=dt;
    p.safe-=dt;p.stun-=dt;p.coyote=p.ground?.09:p.coyote-dt;p.buffer-=dt;
    const dir=(held('KeyD','ArrowRight')?1:0)-(held('KeyA','ArrowLeft')?1:0),up=held('KeyW','ArrowUp'),down=held('KeyS','ArrowDown');
    // 채집은 서 있을 때만 이어진다.
    run.target=p.climb?null:target();
    if(run.target?.hold&&held('KeyF')&&!run.needRelease&&p.ground&&p.stun<=0){if(run.holding!==run.target.o){run.hold=0;run.holding=run.target.o}const before=run.hold;run.hold+=dt;p.vx=0;p.face=sign((run.holding.px??run.holding.x)-p.x||p.face);
      if(run.target.o.type!=='exit'&&Math.floor(before/.3)!==Math.floor(run.hold/.3)){sfx.dig();const o=run.holding;burst((o.px??o.x),(o.py??o.y)-9,['#d9c7b0','#8a7568'],4,60)}
      if(run.hold>=run.target.hold){use(run.target);if(run.over)return}}
    else{run.hold=0;run.holding=null}
    const cx=Math.floor(p.x/T),onLadder=M.isLadder(cx,Math.floor((p.y-6)/T))||M.isLadder(cx,Math.floor((p.y-1)/T)),below=M.isLadder(cx,Math.floor((p.y+2)/T));
    if(!p.climb&&p.stun<=0&&!run.hold&&((up&&onLadder)||(down&&below&&(onLadder||p.ground)))){p.climb=true;p.vx=p.vy=0;p.x=cx*T+8;if(down&&!onLadder)p.y+=3}
    if(p.climb){
      if(p.buffer>0){p.climb=false;p.buffer=0;p.vy=dir||!down?-190:0;p.vx=dir*95;sfx.jump()}
      else if(dir&&!up&&!down&&!rock(p.x+dir*14,p.y-4)){p.climb=false;p.vx=dir*80}
      else{const v=(down?1:0)*105-(up?1:0)*88,ny=p.y+v*dt,row=Math.floor((ny-1)/T);p.phase+=Math.abs(v)*dt;
        if(v<0&&!M.isLadder(cx,row)){p.y=(row+1)*T;p.climb=false;p.ground=true;p.vy=0}
        else if(v>0&&rock(p.x,ny)){p.y=Math.floor(ny/T)*T;p.climb=false;p.ground=true}else p.y=ny;p.ground=false}
    }
    if(!p.climb){
      if(p.stun<=0&&!run.hold){const want=dir*98,k=p.ground?14:8;p.vx+=(want-p.vx)*Math.min(1,k*dt);if(Math.abs(p.vx)<2)p.vx=0;if(dir&&p.swing<=0&&!mouse.aim)p.face=dir;if(mouse.aim)p.face=sign(world().x-p.x);
        if(p.buffer>0&&p.coyote>0){p.vy=-300;p.buffer=p.coyote=0;p.ground=false;sfx.jump()}}
      p.vy=Math.min(360,p.vy+(p.vy<0&&!held('Space')&&p.stun<=0?1100:640)*dt);p.phase+=Math.abs(p.vx)*dt;move(p,dt,down);
    }
    if(p.swing>0){p.swing-=dt;if(!p.struck&&p.swing<.18){p.struck=true;strike()}}
    run.slimes.forEach(s=>slimeStep(s,dt));run.slimes=run.slimes.filter(s=>s.state!=='gone');
    run.shots.forEach(b=>shotStep(b,dt));run.shots=run.shots.filter(b=>b.life>0);
    for(const f of run.fx){f.life-=dt;if(!f.still){f.vy+=260*dt;f.x+=f.vx*dt;f.y+=f.vy*dt}}run.fx=run.fx.filter(f=>f.life>0);
    // 저주와 등불
    const L=R.lamp(run.lampLevel);if(run.lampOn){run.oil=Math.max(0,run.oil-X.lamp.burn*dt);if(!run.oil){run.lampOn=false;say('등불이 꺼졌어! R로 기름 채우기',p.x,p.y-40)}}
    run.rate=R.curseRate(depth(),run.lampOn?L.purify:0);run.curse=clamp(run.curse+run.rate*dt,0,X.curse.max);
    if(run.curse>=X.curse.max){finish(false);return}
    const f=floor();if(f!==run.floor){run.floor=f;run.deepest=Math.max(run.deepest,f);const z=zone();if(z!==run.zone){run.zone=z;banner(X.zones[z].name,z?'슬라임의 저주가 더 짙어졌어':'')}}
    const c=run.cam,tx=clamp(p.x-VW/2+p.face*24+(mouse.aim?(mouse.x-VW/2)*.3:0),0,M.W*T-VW),ty=clamp(p.y-VH*.6+(down&&p.ground&&!p.climb?50:0),0,M.H*T-VH);c.x+=(tx-c.x)*Math.min(1,6*dt);c.y+=(ty-c.y)*Math.min(1,7*dt);
  }

  /* 그리기 */
  let ctx,shade,sg;
  const put=(c,x,y)=>ctx.drawImage(c,Math.round(x-run.vx-c.width/2),Math.round(y-run.vy-c.height+1));
  function draw(){
    const p=run.p,M=run.map,t=run.time,vx=run.vx=Math.round(run.cam.x),vy=run.vy=Math.round(run.cam.y),d=depth();
    const zi=M.zoneOf[M.floorAt((vy+VH/2)/T)],bg=A.back(zi);
    for(let x=-((vx*.5|0)%256);x<VW;x+=256)for(let y=-((vy*.6|0)%256);y<VH;y+=256)ctx.drawImage(bg,x,y);
    const sx=M.start*T+8-vx;if(vy<250){ctx.fillStyle='#fff0c225';ctx.beginPath();ctx.moveTo(sx-30,-vy);ctx.lineTo(sx+30,-vy);ctx.lineTo(sx+62,M.base[0]*T-vy);ctx.lineTo(sx-62,M.base[0]*T-vy);ctx.fill();ctx.drawImage(A.rope(),sx-4,-vy-20)}
    ctx.drawImage(run.terrain,vx,vy,VW,VH,0,0,VW,VH);
    const seen=(x,y)=>x>vx-50&&x<vx+VW+50&&y>vy-20&&y<vy+VH+70;
    for(const o of run.objects)if(seen(o.px,o.py)){const jig=run.holding===o&&o.type!=='exit'?Math.round(Math.sin(t*50)):0;
      if(o.type==='ore')put(A.ore(o.drop,!o.done),o.px+jig,o.py+1);if(o.type==='tree')put(A.tree(o.drop,!o.done),o.px+jig,o.py+1);if(o.type==='chest')put(A.chest(!!o.done),o.px,o.py+1);if(o.gate==='door')put(A.door(),o.px,o.py+1)}
    for(const k of run.traps)if(!k.slime)put(A.trap(false),k.x,k.y+1);
    for(const s of run.slimes)if(seen(s.x,s.y)){
      const fr=s.state==='solid'?1:!s.ground?2:Math.sin(t*4+s.x)>.5?0:1,look=s.state==='trap'?'shut':s.state,z=M.depth(s.y/T);
      if(z>.2&&s.state==='free'){ctx.fillStyle='rgba(158,86,214,'+(.1+z*.22)+')';const r=s.w*.75+Math.sin(t*3+s.x)*2;for(const k of [1,.72]){ctx.beginPath();ctx.ellipse(s.x-vx,s.y-vy-s.h/2-1,r*k+3,r*k,0,0,7);ctx.fill()}}
      if(s.flash>0)ctx.filter='brightness(2.2)';put(A.slime(s.kind,s.charge==='windup'?0:fr,look,s.drop,s.size,s.temper==='attack'),s.x+(s.state==='net'||s.charge==='windup'?Math.sin(t*30):0),s.y+2);ctx.filter='none';if(s.state==='trap')put(A.trap(true),s.x,s.y+2)}
    // 주인공
    const left=p.face<0,pose=p.climb?'climb'+((p.phase/9|0)%2):!p.ground?'jump':Math.abs(p.vx)>12?'run'+((p.phase/11|0)%4):'idle'+((t*1.6|0)%2);
    if(p.safe<=0||Math.floor(t*14)%2){
      const tool=()=>{let a=null;if(p.swing>0){const k=1-p.swing/.3;a=k<.4?-1.5+k*.8:-1.2+(k-.4)*4.4}else if(run.hold&&run.holding?.type!=='exit')a=-.7+Math.abs(Math.sin(run.hold*10.5))*1.5;
        if(a!==null){ctx.save();ctx.translate(Math.round(p.x-vx+p.face*5),Math.round(p.y-vy-10));ctx.scale(p.face,1);ctx.rotate(a);ctx.drawImage(A.pick(),-15,-27);ctx.restore()}};
      if(!p.climb)put(A.lamp(run.lampOn),p.x-p.face*11,p.y-3+(pose==='run1'?1:0));put(A.hero(pose,left),p.x,p.y+1);tool()}
    for(const b of run.shots){if(b.kind==='net'){const r=8+Math.sin(b.life*20)*2;ctx.strokeStyle='#f1e2bd';ctx.beginPath();for(const k of [-1,0,1]){ctx.moveTo(b.x-vx-r,b.y-vy+k*5);ctx.lineTo(b.x-vx+r,b.y-vy+k*5);ctx.moveTo(b.x-vx+k*5,b.y-vy-r);ctx.lineTo(b.x-vx+k*5,b.y-vy+r)}ctx.stroke()}else{A.px(ctx,A.INK,b.x-vx-4,b.y-vy-4,8,8);A.px(ctx,'#bccadb',b.x-vx-3,b.y-vy-3,6,6);A.px(ctx,'#fff',b.x-vx-2,b.y-vy-2,2,2)}}
    for(const f of run.fx)A.px(ctx,f.c,f.x-vx,f.y-vy,f.r,f.r);
    // 저주 안개 알갱이
    const n=8+d*46|0;for(let i=0;i<n;i++){const x=(A.hash(i,1)*VW+Math.sin(t*.7+i)*14-vx*.8)%VW,y=(A.hash(i,2)*VH-t*(6+i%7)-vy*.8)%VH;A.px(ctx,d<.33?'#d9e8a866':d<.66?'#b9d8ff66':'#c97be088',(x+VW)%VW,(y+VH)%VH,1+(i%5===0),1+(i%5===0))}
    // 어둠과 불빛
    const S=2,L=R.lamp(run.lampLevel);sg.globalCompositeOperation='source-over';sg.clearRect(0,0,VW/S,VH/S);sg.fillStyle='rgba('+(d<.4?'14,10,22':'20,7,32')+','+(.32+d*.48)+')';sg.fillRect(0,0,VW/S,VH/S);sg.globalCompositeOperation='destination-out';
    const light=(x,y,r,k=1)=>{x=(x-vx)/S;y=(y-vy)/S;r/=S;for(const [q,a] of [[1,.3],[.78,.4],[.55,.55],[.34,.7]]){sg.fillStyle='rgba(0,0,0,'+a*k+')';sg.beginPath();sg.arc(x,y,r*q,0,7);sg.fill()}};
    const flick=Math.sin(t*9)*1.5;light(p.x,p.y-14,run.lampOn?L.radius*(.75+.25*Math.min(1,run.oil/25))+flick:34,run.lampOn?1:.6);
    light(sx+vx,60,150,1);for(const o of run.objects)if(seen(o.px,o.py)){if(o.gate==='door')light(o.px,o.py-22,70);if(o.type==='ore'&&!o.done)light(o.px,o.py-10,26,.6);if(o.type==='tree'&&o.drop==='spiritwood'&&!o.done)light(o.px,o.py-40,44,.7);if(o.type==='chest'&&!o.done)light(o.px,o.py-10,30,.7)}
    for(const k of M.decor)if((k.kind==='mushroom'||k.kind==='crystal')&&seen(k.x*T,k.y*T))light(k.x*T+8,k.y*T-6,24,.5);for(const s of run.slimes)if(s.kind==='ember'&&seen(s.x,s.y))light(s.x,s.y-8,40,.8);
    ctx.drawImage(shade,0,0,VW,VH);
    if(run.lampOn){ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,176,80,.07)';for(const q of [1,.65,.35]){ctx.beginPath();ctx.arc(p.x-vx,p.y-vy-14,L.radius*q+flick,0,7);ctx.fill()}ctx.globalCompositeOperation='source-over'}
    const cv=run.curse/X.curse.max;if(cv>.35){const a=(cv-.35)*1.1*(.85+.15*Math.sin(t*(3+cv*6))),g=ctx.createRadialGradient(VW/2,VH/2,90,VW/2,VH/2,290);g.addColorStop(0,'rgba(110,30,160,0)');g.addColorStop(1,'rgba(110,30,160,'+a+')');ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH)}
    // 조준선
    if(mouse.aim&&!run.over){const b={...muzzle(),...velocity()};ctx.fillStyle=run.ammo[run.tool]?'#fff6d2':'#e06a5a';for(let i=0;i<46&&!rock(b.x,b.y);i++){for(let k=0;k<3;k++){const h=STEP/2;b.vy+=300*h;b.x+=b.vx*h;b.y+=b.vy*h}ctx.fillRect(Math.round(b.x-vx),Math.round(b.y-vy),2,2)}}
    // 쫓는 슬라임이 화면 밖이면 방향을 알려 준다
    for(const s of run.slimes)if(s.state==='flee'||s.state==='solid'){const x=s.x-vx,y=s.y-vy-8;if(x<0||x>VW||y<0||y>VH){const ax=clamp(x,12,VW-12),ay=clamp(y,42,VH-42),a=Math.atan2(y-ay,x-ax);ctx.save();ctx.translate(ax,ay);ctx.rotate(a);ctx.fillStyle=A.INK;ctx.fillRect(-8,-6,14,12);ctx.fillStyle='#e4f2ff';for(let i=0;i<5;i++)ctx.fillRect(4-i*2,-i,2,i*2+1);ctx.restore()}}
    overlay();
  }
  function overlay(){
    const pct=(x,y)=>({left:(x-run.vx)/VW*100+'%',top:(y-run.vy)/VH*100+'%'}),pr=el('cavePrompt'),q=run.over||run.paused?null:run.target;
    pr.hidden=!q;if(q){Object.assign(pr.style,pct(q.o.px??q.o.x,(q.o.py??q.o.y)-(q.slime?q.o.h+20:q.o.type==='tree'?62:q.o.gate==='door'?54:34)));const text=(q.hold?'꾹 눌러 ':'')+q.label;if(pr.dataset.t!==text){pr.dataset.t=text;el('cavePromptText').textContent=text}el('cavePromptBar').style.width=(q.hold?clamp(run.hold/q.hold,0,1)*100:0)+'%'}
    run.floats=run.floats.filter(f=>{f.t+=1/60;if(f.t>1.7){f.d.remove();return false}Object.assign(f.d.style,pct(f.x,f.y-f.t*12),{opacity:Math.min(1,(1.7-f.t)*3)});return true});
    el('caveCurse').style.width=run.curse/X.curse.max*100+'%';el('caveOil').style.width=run.oil/X.lamp.oil*100+'%';
    const trend=run.rate>.02?(run.rate>1?'▲▲':'▲'):run.rate<-.02?'▼':'';if(el('caveTrend').textContent!==trend)el('caveTrend').textContent=trend;
    el('caveGauges').classList.toggle('danger',run.curse>70);el('caveLampState').textContent=run.lampOn?'등불 켜짐':'등불 꺼짐';
    const f=run.map.N,place=X.zones[zone()].name+' · 지하 '+(floor()+1)+'층';if(el('cavePlace').textContent!==place)el('cavePlace').textContent=place;
    el('caveDepthDot').style.top=depth()*100+'%';
  }
  function hud(){
    el('caveTools').innerHTML=TOOLS.map(t=>'<li class="'+(run.tool===t.id?'on ':'')+(run.ammo[t.id]?'':'none')+'"><kbd>'+t.key+'</kbd>'+t.name+'<b>'+run.ammo[t.id]+'</b></li>').join('');
    el('caveBag').innerHTML=Object.entries(run.bag).filter(([,n])=>n).map(([id,n])=>'<li>'+run.icon(id,.42)+'<b>'+n+'</b></li>').join('')+run.caught.map(s=>'<li class="live"><img src="'+A.slimeURL(s.kind,s.drop,s.size)+'" alt="'+X.slimes[s.kind].name+'"></li>').join('')+(run.blueprints.length?'<li class="paper">📜<b>'+run.blueprints.length+'</b></li>':'')}
  function banner(title,sub){const b=el('caveBanner');b.innerHTML='<strong></strong><span></span>';b.firstChild.textContent=title;b.lastChild.textContent=sub;b.classList.remove('show');void b.offsetWidth;b.classList.add('show')}
  function pause(on){if(!run||run.over)return;run.paused=on;keys.clear();mouse.aim=false;el('cavePause').hidden=!on;if(on)el('caveResume').focus();else el('caveCanvas').focus()}
  function finish(escaped){
    if(run.over)return;run.over=true;keys.clear();mouse.aim=false;const r=run;el('cavePause').hidden=true;
    banner(escaped?'탈출 성공!':'저주에 쓰러졌어…',escaped?'공방으로 돌아가는 중':'이웃 광부가 공방까지 데려다줬어');escaped?sfx.chest():sfx.hurt();
    const result={escaped,bag:r.bag,coins:r.coins,blueprints:r.blueprints,slimes:r.caught,actions:r.actions,deepest:r.deepest+1};
    setTimeout(()=>{if(run!==r)return;close();r.onEnd(result)},1500)}
  function close(){cancelAnimationFrame(raf);run=null;el('cave').hidden=true;el('caveFloats').replaceChildren();el('game').classList.remove('exploring')}
  function loop(now){if(!run)return;raf=requestAnimationFrame(loop);acc+=Math.min(.1,(now-last)/1000);last=now;while(acc>=STEP){acc-=STEP;if(!run.over&&!run.paused)step(STEP)}draw()}

  const active=()=>run&&!run.over;
  addEventListener('keydown',e=>{
    if(!run)return;if(e.code==='Escape'){e.preventDefault();if(!e.repeat)pause(!run.paused);return}
    if(run.paused||run.over)return;
    if(/^(Key[WASDFEQRM]|Arrow|Space|Digit[12]|Tab)/.test(e.code))e.preventDefault();if(e.repeat)return;keys.add(e.code);const p=run.p;
    if(e.code==='Space')p.buffer=.12;
    if(e.code==='KeyF'){run.needRelease=false;if(run.target&&!run.target.hold)use(run.target)}
    if(e.code==='Digit1'||e.code==='Digit2'){run.tool=TOOLS[+e.code.slice(-1)-1].id;hud()}
    if(e.code==='KeyE')setTrap();if(e.code==='KeyR')refill();if(e.code==='KeyM')muted=!muted;
    if(e.code==='KeyQ'){if(run.oil>0){run.lampOn=!run.lampOn;beep(run.lampOn?300:500,run.lampOn?500:300,.08,'sine',.05)}else say('기름이 없어. R로 채우기',p.x,p.y-40)}});
  addEventListener('keyup',e=>{keys.delete(e.code);if(run&&e.code==='KeyF')run.needRelease=false});
  addEventListener('blur',()=>{if(active())pause(true)});
  function point(e){const r=el('caveCanvas').getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*VW;mouse.y=(e.clientY-r.top)/r.height*VH}
  function setup(){
    const c=el('caveCanvas');c.width=VW;c.height=VH;ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;shade=A.canvas(VW/2,VH/2);sg=shade.getContext('2d');
    c.addEventListener('mousemove',point);c.addEventListener('contextmenu',e=>e.preventDefault());
    c.addEventListener('mousedown',e=>{e.preventDefault();c.focus();if(!active()||run.paused)return;point(e);if(e.button===2){mouse.aim=true}else if(e.button===0){if(mouse.aim)shoot();else attack()}});
    addEventListener('mouseup',e=>{if(e.button===2)mouse.aim=false});
    c.addEventListener('wheel',e=>{e.preventDefault();if(active()){run.tool=run.tool==='net'?'coagulant':'net';hud()}},{passive:false});
    el('caveResume').onclick=()=>pause(false);el('caveMenu').onclick=()=>pause(true);el('caveGiveUp').onclick=()=>finish(false)}
  /* names: 재료 이름, icon(id,크기): 재료 그림, candidates: 상자에서 나올 수 있는 도면 */
  function start({data,rules,lampLevel,names,icon,candidates,onEnd,seed=(Math.random()*2**31)|0}){
    X=data;R=rules;if(!ctx)setup();const map=CaveMap.build(X,seed);
    const p={x:map.start*T+8,y:map.base[0]*T,vx:0,vy:0,w:10,h:24,face:1,ground:true,steps:true,climb:false,swing:0,safe:0,stun:0,coyote:0,buffer:0,phase:0};
    run={map,p,terrain:A.terrain(map),rng:CaveMap.random(seed^0x5bd1e995),names,icon,candidates,onEnd,lampLevel,lampOn:true,oil:X.lamp.oil,curse:0,rate:0,tool:'coagulant',ammo:{...X.tools},bag:{},coins:0,blueprints:[],caught:[],actions:0,chests:0,floor:0,deepest:0,zone:0,time:0,hold:0,holding:null,target:null,
      objects:map.objects.map(o=>({...o,px:o.x*T+8,py:o.y*T})),slimes:map.slimes.map(spawn),shots:[],traps:[],fx:[],floats:[],cam:{x:0,y:0},vx:0,vy:0,over:false,paused:false};
    run.cam.x=clamp(p.x-VW/2,0,map.W*T-VW);keys.clear();mouse.aim=false;el('cave').hidden=false;el('cavePause').hidden=true;el('game').classList.add('exploring');hud();banner(X.zones[0].name,'아래로 갈수록 슬라임의 저주가 강해져');el('caveCanvas').focus();last=performance.now();acc=0;raf=requestAnimationFrame(loop)}
  return {start,get run(){return run},get active(){return !!run}};
})();
