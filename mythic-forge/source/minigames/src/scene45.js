// Vertical orthographic top view, equal scale on both axes. Height never moves an object on screen.
const CAMERA45={elevation:Math.PI/2,azimuth:0,originX:160,originY:80,scale:1.15};
const P=(x,y,z=0)=>[CAMERA45.originX+x*CAMERA45.scale,CAMERA45.originY+y*CAMERA45.scale];
function area45(x,y,w,d,zLow=0,zHigh=zLow,pad=1){const a=P(x,y),b=P(x+w,y+d);const l=Math.max(0,a[0]-pad),t=Math.max(0,a[1]-pad),r=Math.min(320,b[0]+pad),bottom=Math.min(180,b[1]+pad);return{x:l,y:t,w:r-l,h:bottom-t};}
function pointArea45(x,y,z,r=10){const p=P(x,y);return{x:p[0]-r,y:p[1]-r,w:r*2,h:r*2};}
const face=(pts,color)=>poly(pts.map(p=>P(...p)),color);
const surface=(x,y,w,d,z,c)=>face([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],c);
function line45(a,b,c,w=1){const p=P(...a),q=P(...b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(Math.round(p[0]),Math.round(p[1]));ctx.lineTo(Math.round(q[0]),Math.round(q[1]));ctx.stroke();}
function box45(x,y,z,w,d,h,colors){const a=P(x,y),b=P(x+w,y+d);rect(a[0]+2,a[1]+2,b[0]-a[0],b[1]-a[1],'#1e191957');rect(a[0],a[1],b[0]-a[0],b[1]-a[1],colors[2]);rect(a[0]+1,a[1]+1,b[0]-a[0]-2,b[1]-a[1]-2,colors[0]);rect(a[0]+1,a[1]+1,b[0]-a[0]-2,1,colors[1]);}
const WOOD=['#ad7b4e','#d2a46d','#5c3b2a'],DARKWOOD=['#72513a','#987148','#453126'],IRON=['#788783','#b2bdb3','#303a3c'],STEEL=['#b7c8c5','#e0e7dc','#536365'],STONE=['#79766c','#a09b8c','#42433c'];
function shadow45(x,y,w,d,z=0){surface(x+2,y+2,w+3,d+3,0,'#241b194d');}
function round45(x,y,z,rx,ry,c,n=20){const pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;pts.push([x+Math.cos(a)*rx,y+Math.sin(a)*ry,z]);}face(pts,c);}
function circleScreen(x,y,r,c,stroke=null,width=1){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(c){ctx.fillStyle=c;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
function table45(){
 box45(-94,-58,0,188,113,0,DARKWOOD);box45(-91,-55,0,182,107,0,WOOD);
 for(let y=-46;y<=47;y+=15){line45([-89,y,0],[89,y,0],'#86603b');for(let x=-86+(y%2)*10;x<77;x+=41)line45([x,y+2,0],[x+12,y+2,0],'#bd8956');}
 for(const p of [[-87,-51],[87,-51],[-87,48],[87,48]]){const q=P(...p);rect(q[0]-1,q[1]-1,3,3,'#554032');}
}
function room45(t,theme='metal'){
 rect(0,0,320,180,'#342820');
 for(let x=0;x<320;x+=32){rect(x+1,0,30,180,x%64?'#4a372b':'#483429');for(let y=(x%64?18:0);y<180;y+=43){rect(x+1,y,30,1,'#30251f');rect(x+2,y+1,29,1,'#5d4230');}}
 rect(0,0,320,8,'#32231c');rect(0,7,320,2,'#785236');
 rect(5,11,30,29,'#281e1a');rect(7,12,26,25,'#6a482e');rect(8,13,24,23,'#96673f');rect(10,15,20,2,'#be8a50');rect(19,16,2,20,'#65432d');
 if(theme==='metal'){circleScreen(296,26,12,'#6c523a','#34271e',2);circleScreen(296,26,9,'#282421');for(let i=0;i<8;i++){const a=i*2.4;circleScreen(296+Math.sin(a)*6,26+Math.cos(a)*6,2.4,'#5b5147');}}else{rect(276,13,33,26,'#694b30');rect(278,15,29,22,'#986b42');rect(283,18,16,2,'#c99b62');}
 table45();
}
function float45(x,y,z,t,text,color='#ffdb8b'){const q=P(x,y,z);castText(q[0],q[1],text,color,10);}
function sparks45(x,y,z,t,n=10){const p=P(x,y,z);for(let i=0;i<n;i++){const a=i*2.4+t*3,r=(i*5+t*42)%19;rect(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,2,1,i%2?'#ffe9a6':'#f3a553');}}
function materialTone(c,v){const n=parseInt(c.slice(1),16);return '#'+[16,8,0].map(k=>{const x=(n>>k)&255;return Math.round(v>=0?x+(255-x)*v:x*(1+v)).toString(16).padStart(2,'0')}).join('')}
function heatPalette(h){const c=typeof game!=='undefined'?game?.profileMaterial?.color:null;if(h<=35&&c&&c!=='#a2aaa3')return [c,materialTone(c,-.28),materialTone(c,-.48)];return h>82?['#fff1b0','#ef9a48','#b6532f']:h>60?['#ffbd68','#cf6735','#913b2a']:h>35?['#c97750','#a0543a','#644237']:['#a2aaa3','#687474','#485054'];}
function castText(x,y,text,color='#ead7b5',size=8){ctx.save();ctx.font='bold '+size+'px sans-serif';ctx.textAlign='center';ctx.lineWidth=2;ctx.strokeStyle='#271c16';ctx.strokeText(text,Math.round(x),Math.round(y));ctx.fillStyle=color;ctx.fillText(text,Math.round(x),Math.round(y));ctx.restore();}
function castPath(points,z=0){ctx.beginPath();points.forEach((p,i)=>{const q=P(p[0],p[1],z);if(i===0)ctx.moveTo(Math.round(q[0]),Math.round(q[1]));else ctx.lineTo(Math.round(q[0]),Math.round(q[1]));});ctx.closePath();}
function castFace(points,z,color){castPath(points,z);ctx.fillStyle=color;ctx.fill();}
const HEAT_PEDAL={x:234,y:83,w:65,h:52};
function furnace45(t,s){
 room45(t,'metal');
 // Heavy heating plate, charcoal viewed from directly above.
 box45(-71,-43,0,117,87,0,STONE);box45(-65,-37,0,105,75,0,['#3d2b22','#7d5c42','#29221c']);
 for(let i=0;i<27;i++){const x=-59+(i*23)%93,y=-31+(i*13)%64;box45(x,y,0,7+(i%3)*2,6+i%3,0,[s.temp>40&&i%3===0?'#af582c':'#4d3930','#69402c','#2d211b']);if(s.temp>45&&i%3===0)surface(x+2,y+1,3,3,0,s.temp>68?'#ffc45e':'#d9883d');}
 // Round glow and solid metal billet.
 const q=P(-14,0);circleScreen(q[0],q[1],34,s.temp>62?'#e78a332f':'#ac58301a');
 const bw=game?.profileGeometry?.width||62,bh=game?.profileGeometry?.height||22;box45(-14-bw/2,-bh/2,0,bw,bh,0,heatPalette(s.temp));surface(-14-bw/2+3,-bh/2+3,bw-6,3,0,s.temp>55?'#ffe8aa':'#d3dbd0');
 castText(q[0],q[1]+5,Math.round(s.temp)+'°','#fff0c0',11);
 // Air pipe connects the bellows on the right to the plate.
 const press=active&&elapsed-s.lastHeat<.18,bx=213,by=62;
 ctx.strokeStyle='#272521';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(208,80);ctx.lineTo(224,80);ctx.lineTo(224,62);ctx.lineTo(245,62);ctx.stroke();ctx.strokeStyle='#a18561';ctx.lineWidth=3;ctx.stroke();
 rect(245,42,47,32,'#3c2920');rect(247,44,43,28,'#9a633d');rect(250,46,39,24,'#5d4031');for(let i=0;i<6;i++)rect(253+i*6,47,2,22,'#c88f55');
 const d=HEAT_PEDAL;rect(d.x+2,d.y+2,d.w-4,d.h-4,'#29221c');rect(d.x+5,d.y+5,d.w-10,d.h-10,'#885f3d');
 rect(d.x+9,d.y+9,d.w-18,d.h-20,press?'#986b48':'#bd8d57');for(let i=0;i<5;i++)rect(d.x+12,d.y+12+i*5,d.w-24,1,'#704c31');
 rect(d.x+12,d.y+6,d.w-24,4,'#4c5b61');rect(d.x+15,d.y+7,d.w-30,1,'#a2a99e');
 // Foot silhouette depresses the hinged pedal briefly; movement remains top-down.
 if(press){poly([[d.x+30,d.y+49],[d.x+20,d.y+37],[d.x+22,d.y+19],[d.x+28,d.y+13],[d.x+42,d.y+15],[d.x+46,d.y+23],[d.x+42,d.y+39],[d.x+40,d.y+49]],'#302b29');poly([[d.x+25,d.y+20],[d.x+30,d.y+16],[d.x+41,d.y+19],[d.x+43,d.y+23],[d.x+40,d.y+34],[d.x+25,d.y+34]],'#9c8a70');rect(d.x+24,d.y+35,18,3,'#ccb18a');}
 if(active&&elapsed-s.lastHeat<.38){for(let i=0;i<5;i++){const x=213-(elapsed-s.lastHeat)*45-i*3;circleScreen(x,80,1.4,'#ffdd91');}sparks45(-14,0,0,t,10);castText(q[0],q[1]-20,'+'+s.lastGain,'#ffdd91',10);}
 castText(269,151,'공기 주입 발판','#f2d4a5',9);
}
function topHammer(x,y,angle=0,press=false){ctx.save();ctx.translate(x,y);ctx.rotate(angle);rect(-3,0,7,31,'#513529');rect(-1,2,3,27,'#b27845');rect(-12,-8,24,13,'#30363b');rect(-10,-6,20,9,press?'#c4cbc5':'#909996');rect(-9,-5,18,2,'#dce0d1');rect(-12,-7,4,10,'#515b60');ctx.restore();}
function castMold45(t,m,s){
 const x=m.cx-m.w/2,y=m.y,w=m.w,d=m.d,band=castBand(game,m),p=castPct(m),good=castInBand(game,m),over=p>band.high,r=clamp(p/100,0,1);
 box45(x,y,0,w,d,0,good?['#78866c','#bec99f','#424f3e']:over?['#94725e','#dba586','#624c3e']:STONE);
 const half=Math.min(w*.36,27),points=m.path.map(([u,v])=>[m.cx+u*half,v*32]);
 castFace(points,0,'#25221e');if(p>0){
  // True top view: the entire cavity surface is present; depth is conveyed by brightness and side UI.
  castFace(points,0,game?.profileMaterial?.id!=='bronze'&&game?.profileMaterial?.color?materialTone(game.profileMaterial.color,-.25):'#b0642b');ctx.save();castPath(points);ctx.clip();
  const q=P(m.cx,0);rect(q[0]-half*2,q[1]-37,half*4,74,'rgba(255,184,78,'+(.25+r*.65)+')');for(let j=0;j<5;j++)rect(q[0]-half*2,q[1]-28+j*14+Math.sin(t*2+j),half*4,1,'#ffe4a2');ctx.restore();}
 if(m.hole){round45(m.cx,0,0,Math.min(half*.30,7),8,'#302e29');round45(m.cx,0,0,Math.min(half*.24,6),6,'#7f7a69');}
 const gp=P(x+w-4,y+7),gx=gp[0],gy=gp[1],gh=70;
 rect(gx-1,gy-1,4,gh+2,'#2d261f');rect(gx,gy,2,gh,'#3b332a');rect(gx,gy+gh*(1-band.high/100),2,gh*(band.high-band.low)/100,'#94ca91');if(p>0)rect(gx,gy+gh*(1-r),2,gh*r,over?'#f39165':'#ffc269');
 if(p>100){const q=P(m.cx,31);for(let i=0;i<4;i++)circleScreen(q[0]+(i-2)*4,q[1]+6+i%2*3,2,'#f7aa46');}
 const q=P(m.cx,y),bottom=P(m.cx,y+d);castText(q[0],q[1]-5,m.name,'#f4dfbf',9);castText(q[0],bottom[1]+10,p+'%',good?'#c1e5af':over?'#fbb08d':'#ffdb9b',9);
 castText(q[0],bottom[1]+19,band.low+'–'+band.high+'%','#dcc4a0',7);
}
function crucibleCursor45(s,t){
 if(!active||!s.pointer){
  const parked=P(-109,51,0);drawCrucible2D(parked[0]+7,parked[1]-13,0,false,t);return;
 }
 const p=s.pointer,dir=p.x>286?-1:1,bx=clamp(p.x+dir*15,15,305),by=clamp(p.y-14,12,167),pour=s.holding>=0;
 drawCrucible2D(bx,by,dir,pour,t,p);
}
function drawCrucible2D(x,y,dir=1,pour=false,t=0,p=null){
 const bowl=[[-13,-3],[-9,-10],[6,-11],[13,-6],[14,6],[8,12],[-7,12],[-13,5]];
 const map=pts=>pts.map(([u,v])=>[x+u,y+v]);
 rect(x+9,y-3,13,5,'#493127');rect(x+11,y-2,9,2,'#ac7e4d');
 poly(map(bowl),'#312a25');poly(map([[-11,-2],[-7,-8],[6,-9],[11,-5],[11,6],[7,10],[-6,10],[-11,5]]),'#7f7b70');
 poly(map([[-9,-4],[-5,-8],[6,-8],[10,-4],[6,2],[-6,2]]),'#3b3026');
 poly(map([[-7,-4],[-4,-6],[5,-6],[8,-3],[5,1],[-5,1]]),'#f1ab48');rect(x-3,y-5,7,1,'#ffe19a');
 if(p){
   const tipX=p.x,tipY=p.y-5,side=dir>0?-1:1;poly([[x+side*8,y+1],[x+side*12,y+6],[tipX,tipY],[tipX+side*3,tipY-3]],'#817666');
   if(pour){ctx.strokeStyle='#ffba56';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(Math.round(tipX),Math.round(tipY));ctx.lineTo(Math.round(p.x),Math.round(p.y+3));ctx.stroke();rect(p.x-1,p.y+3,3,1,'#fff0b0');if(Math.sin(t*15)>.15)rect(p.x+3,p.y+1,1,2,'#ffd88a');}
 }
}
// Dedicated side-elevation cross section of the hovered mold. Actual liquid height is proportional.
function castSideView45(t,m){
 const b=castBand(game,m),p=castPct(m),r=clamp(p/100,0,1),good=castInBand(game,m),over=p>b.high;
 rect(3,13,53,128,'#211b17');rect(4,14,51,126,'#49372a');rect(6,16,47,122,'#302720');
 castText(29,25,m.name,'#ffe4b8',8);castText(29,35,'측면 액면','#bfa88a',7);
 const x=12,y=46,w=29,h=67,fy=y+h*(1-r);
 // Side wall and transparent cutaway: full flat liquid surface goes up, independent of mold outline.
 rect(x-3,y-3,w+6,h+6,'#716b5d');rect(x-2,y-2,w+4,h+4,'#231f1d');rect(x,y,w,h,'#322c25');
 const by=y+h*(1-b.high/100),bh=h*(b.high-b.low)/100;
 rect(x,by,w,bh,'#63815d');
 if(p>0){rect(x,fy,w,y+h-fy,over?'#dc8840':'#e9a44d');rect(x,fy,w,2,'#ffdb87');}
 // Mark the actual surface and both edges of the target range over the fill.
 ctx.save();ctx.strokeStyle='#d0e8ab';ctx.lineWidth=1;ctx.setLineDash([2,2]);for(const yy of [by,by+bh]){ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x+w,yy);ctx.stroke();}ctx.restore();
 rect(x-2,fy-1,2,3,'#fff0ae');rect(x+w,fy-1,3,3,'#fff0ae');
 if(p>100){rect(x-3,y-4,w+6,2,'#ffb35c');rect(x+w+2,y,2,5,'#ef8d39');}
 castText(28,125,p+'%',good?'#c7eca7':over?'#ffb095':'#ffd68a',10);
 castText(29,135,b.low+'–'+b.high+'%','#c9e2ae',7);
}
function casting45(t,s){room45(t,'metal');s.molds.forEach(m=>castMold45(t,m,s));crucibleCursor45(s,t);const idx=s.holding>=0?s.holding:s.overIndex;if(active&&idx>=0&&s.molds[idx])castSideView45(t,s.molds[idx]);}
function sawing45(t,s){drawSawScene(t,s)}
function tanning45(t,s){drawTanningScene(t,s)}
function sharpening45(t,s){
 room45(t,'wood');
 const z=POLISH_ZONE;
 // Stationary stone; the entire blade stays inside the working rectangle.
 rect(z.x-4,z.y-4,z.w+8,z.h+8,'#463b31');rect(z.x-2,z.y-2,z.w+4,z.h+4,'#9b9e88');
 rect(z.x,z.y,z.w,z.h,'#637b72');rect(z.x+2,z.y+2,z.w-4,z.h-4,'#7e9487');
 for(let x=z.x+5;x<z.x+z.w-4;x+=12){rect(x,z.y+5,1,z.h-10,'#5d786c');for(let y=z.y+8+(x%3)*5;y<z.y+z.h-16;y+=28)rect(x+2,y,1,13,'#8ca295');}
 castText(160,25,'숫돌 · 위아래로 문지르기','#e4cfac',9);
 const x=s.pos.x,y=s.pos.y,flip=s.side==='right',sign=flip?1:-1,work=s.held&&active,tick=t-s.lastRub<.17;
 const shape=[[-52,-5],[-36,-5],[-34,-12],[30,-12],[51,0],[30,12],[-34,12],[-36,5],[-52,5]];
 const gx=game?.profileGeometry?.scaleX||1,gy=game?.profileGeometry?.scaleY||1;const points=ps=>ps.map(([u,v])=>[x+u*gx,y+v*gy]);
 poly(shape.map(([u,v])=>[x+u*gx+2,y+v*gy+3]),'#2e403d');
 poly(points(shape),'#2d3a3d');
 poly(points([[-50,-3],[-34,-3],[-32,-10],[29,-10],[48,0],[29,10],[-32,10],[-34,3],[-50,3]]),game?.profileMaterial?.color||'#78909a');
 poly(points([[-32,0],[48,0],[29,sign*10],[-32,sign*10]]),'#dce7df');
 poly(points([[-32,0],[48,0],[29,-sign*10],[-32,-sign*10]]),'#91a4a9');
 poly(points([[-32,sign*8],[29,sign*8],[48,0],[29,sign*10],[-32,sign*10]]),tick?'#fff4cc':'#e4eede');
 rect(x-49,y-2,12,4,'#52616a');rect(x-47,y-2,8,1,'#a1b1b1');
 if(work&&tick){for(let i=0;i<11;i++){const f=(i*7+t*65)%70,dy=3+(i*3+t*29)%8;rect(x-29+f,y+sign*(11+dy),i%3===0?2:1,1,i%2?'#e7dcc0':'#fff1ad');}}
 castText(x,y-19,flip?'우측면':'좌측면',work?'#fff1be':'#e0eddf',9);
 castText(114,155,active?'좌클릭 + 위아래 이동':'양면 연마','#edd5ad',9);
}
