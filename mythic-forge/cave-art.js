/* 동굴 그림. 모든 도트를 코드로 그리고, 같은 그림은 한 번만 만든다. 이미지 파일을 쓰지 않는다. */
const CaveArt=(()=>{
  'use strict';
  const INK='#1b1118',T=16,cache=new Map();
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const once=(key,make)=>{if(!cache.has(key))cache.set(key,make());return cache.get(key)};
  const px=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0)};
  const hash=(x,y,k=0)=>{let n=Math.imul(x*374761393+y*668265263+k*1274126177|0,1103515245);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
  // 그림 바깥에 어두운 테두리를 한 칸 두른다.
  function outline(c,color=INK){
    const g=c.getContext('2d'),{width:w,height:h}=c,d=g.getImageData(0,0,w,h).data,solid=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>90;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!solid(x,y)&&(solid(x-1,y)||solid(x+1,y)||solid(x,y-1)||solid(x,y+1)))px(g,color,x,y);
    return c;
  }
  const flip=c=>{const o=canvas(c.width,c.height),g=o.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return o};
  const rows=(g,list,pal,ox,oy)=>list.forEach((r,y)=>[...r].forEach((k,x)=>pal[k]&&px(g,pal[k],ox+x,oy+y)));

  /* 주인공: 공방의 대장장이. 32x36, 발끝이 (16,34). */
  const HERO={h:'#4b2b2e',H:'#7a4a45',s:'#f7cba6',d:'#e2a081',e:'#2a1720',c:'#f0957f',p:'#f7a0bb',P:'#ffd9e4',r:'#ecd6aa',w:'#fbf0df',W:'#d8bfa6',a:'#96323d',A:'#6d2230',b:'#7c4f2f',g:'#6b4028',k:'#46291f'};
  const HEAD=['.......hhhh......','......hHHhhh.....','.....rhHhhhhr....','....hhrrrrrhhh...','...hhHHHHhhhhpP..','..hhHHhhhhhhhPp..','..hhHhhhhhhhhhhh.','..hhhhhhhhhhhhhh.','..hhhhhhsshhshhh.','..hhhhsssssssssh.','..hhhhssseessees.','.rhhhdssseessees.','.rhhhdsscssssscs.','r.hhh.sssssssss..','r..hh..dssssss...'];
  function hero(pose,left){return once('hero'+pose+left,()=>{
    const c=canvas(32,36),g=c.getContext('2d'),P=HERO;
    const run={run0:[-3,3],run1:[-1,1],run2:[3,-3],run3:[1,-1]}[pose],bob=pose==='run1'||pose==='run3'||pose==='idle1'?1:0,y=17+bob;
    if(run){for(const [i,o] of run.entries()){const x=13+i*4+o;px(g,i?P.A:'#592032',x,26,4,4);px(g,i?P.k:'#38201a',x,30,o>0?5:4,4-(o<-1?1:0))}}
    else if(pose==='jump'){px(g,P.A,11,25,4,4);px(g,P.k,10,28,4,3);px(g,P.A,17,26,4,4);px(g,P.k,18,30,4,3)}
    else if(pose==='climb0'||pose==='climb1'){const o=pose==='climb0'?0:2;px(g,P.A,12,26,3,3+o);px(g,P.k,12,29+o,3,3);px(g,P.A,17,26,3,5-o);px(g,P.k,17,31-o,3,3)}
    else{px(g,P.A,12,26,4,4);px(g,P.A,17,26,4,4);px(g,P.k,12,30,4,4);px(g,P.k,17,30,5,4)}
    px(g,P.w,11,y,10,5);px(g,P.a,11,y+3,11,7);px(g,P.A,11,y+8,11,2);px(g,P.b,11,y+4,11,2);px(g,'#e2ad45',16,y+4,2,2);px(g,P.a,14,y,4,3);px(g,P.b,12,y,2,4);
    if(pose.startsWith('climb')){const o=pose==='climb0'?0:3;px(g,P.w,8,y-3+o,4,6);px(g,P.g,8,y-6+o,4,3);px(g,P.w,20,y-o,4,6);px(g,P.g,20,y-3-o,4,3)}
    else{const o=run?run[0]>0?1:-1:0;px(g,P.W,8-o,y+1,4,5);px(g,P.g,8-o,y+6,4,3);px(g,P.w,19+o,y+1,4,5);px(g,P.W,19+o,y+5,4,1);px(g,P.g,19+o,y+6,4,3)}
    rows(g,pose.startsWith('climb')?HEAD.map((r,i)=>i>7?r.replace(/[sdec]/g,'h'):r):HEAD,P,7,2+bob);
    outline(c);return left?flip(c):c})}
  const pick=()=>once('pick',()=>{const c=canvas(30,30),g=c.getContext('2d');px(g,'#8a5a35',14,8,3,19);px(g,'#b57c4a',14,8,1,19);for(const [x,y,w] of [[8,4,15],[5,5,21],[3,7,7],[21,7,7],[2,9,4],[25,9,4]])px(g,'#8d98a8',x,y,w,2);px(g,'#dfe7ef',9,4,12,1);px(g,'#c9d3dd',5,6,4,1);px(g,'#6a4028',13,3,5,6);return outline(c)});
  function lamp(on){return once('lamp'+on,()=>{const c=canvas(11,14),g=c.getContext('2d');px(g,'#8a5a35',4,1,3,1);px(g,'#b98a45',2,3,7,2);px(g,on?'#fff3b0':'#5f6470',2,5,7,5);px(g,on?'#ffffff':'#7c8290',4,6,3,3);px(g,'#b98a45',2,10,7,2);px(g,'#6a4028',5,3,1,9);return outline(c)})}

  /* 슬라임. 삼킨 것의 특징이 몸에 남는다 (S-01). */
  const SLIME={moss:['#4f9d54','#86d36c','#d3f5a2','#2f6644'],fur:['#a86d43','#d79a62','#f6d2a0','#6d4230'],frost:['#4b9ec9','#8ad6ee','#e4fbff','#2d6391'],ember:['#d8512f','#f78f3f','#ffe08a','#8c2a2a'],dragon:['#7a2f59','#b5487a','#f5a3b5','#47203f']};
  const DROP={dragonleather:'#c46a3e',fang:'#fff2d2',core:'#ff6a4d'};
  const SIZE={small:[14,9],medium:[21,14],large:[34,24]};
  function slime(kind,frame=1,look='free',drop='',size='medium',mad=false){return once(['slime',kind,frame,look,drop,size,mad].join(),()=>{
    const [w,h0]=SIZE[size],K=w/21,r=v=>Math.round(v*K),big=size==='large',h=h0+(frame-1)*(big?3:size==='small'?1:2),W=w+(w%2)+12,H=h0+r(9)+7,c=canvas(W,H),g=c.getContext('2d'),[m,l,hi,dk]=look==='solid'?['#8d9bb0','#bccadb','#f4fbff','#5a6680']:SLIME[kind],cx=W/2,by=H-2;
    const ww=w-(frame-1)*2;
    if(kind==='dragon'){for(const s of[-1,1]){const q=ww/2-1;px(g,dk,cx+s*q-(s<0?r(4):0),by-h+r(4),r(4),r(6));px(g,m,cx+s*q-(s<0?r(3):0),by-h+r(5),r(3),r(2))}}
    for(let y=0;y<h;y++){const t=y/(h-1),half=Math.round(ww/2*Math.sqrt(1-Math.pow(1-Math.min(1,t*1.15+.05),2.3))),yy=by-h+y;px(g,t>.8?dk:t>.55?m:l,cx-half,yy,half*2,1);if(t>.3&&t<.82){px(g,m,cx-half,yy,2,1);px(g,m,cx+half-3,yy,3,1)}}
    px(g,hi,cx-w/4-1,by-h+3,4,2);px(g,hi,cx-w/4-2,by-h+5,2,2);
    const top=by-h;
    if(kind==='moss'){px(g,'#3f7a3c',cx-1,top-r(4),Math.max(1,r(2)),r(5));px(g,'#7cc65a',cx+1,top-r(6),r(5),r(3));px(g,'#a8e07c',cx-r(5),top-r(4),r(4),r(2))}
    if(kind==='fur')for(let i=-3;i<=3;i++)px(g,i%2?hi:m,cx+r(i*3)-1,top-2+r(Math.abs(i)),r(2),r(4));
    if(kind==='frost')for(const [x,n] of [[-6,5],[-1,8],[5,5]]){px(g,'#c8f3ff',cx+r(x),top+2-r(n),r(3),r(n));px(g,'#ffffff',cx+r(x),top+2-r(n),1,r(n))}
    if(kind==='ember'){px(g,'#ffb13d',cx-r(3),top-r(5),r(7),r(7));px(g,'#ffef9c',cx-1,top-r(3),r(3),r(5));px(g,'#ffb13d',cx,top-r(8),r(2),r(4))}
    if(kind==='dragon'){for(const s of[-1,1]){px(g,'#f3dcae',cx+r(s*5)-1,top-r(3),r(3),r(5));px(g,'#d3ad77',cx+r(s*6)-1,top-r(5),r(2),r(3))}px(g,DROP[drop]||hi,cx-r(2),top+1,r(4),r(3))}
    const ey=by-Math.round(h*.52),shut=look!=='free'&&look!=='flee';
    const ew=big?3:2,eh=big?5:size==='small'?2:3,ex=r(4.5);for(const x of [cx-ex-1,cx+ex-1]){if(shut)px(g,INK,x-1,ey+1,ew+2,1);else{px(g,INK,x,ey,ew,eh);px(g,mad?'#ff5a4a':'#fff',x,ey,big?2:1,big?2:1)}}
    // 달려드는 슬라임은 눈썹이 치켜 올라간다
    if(mad&&!shut)for(const s of[-1,1])for(let i=0;i<ew+2;i++)px(g,INK,cx+s*(ex-1+i-1)-(s<0?1:0),ey-2-(i>>1),1,big?2:1);
    if(look==='flee'){px(g,INK,cx-1,ey+3,3,2);px(g,'#cfe6ff',cx+w/2-4,ey-3,2,3)}else px(g,dk,cx-1,ey+3,3,1);
    if(look==='solid'){for(const [x,y,n] of [[-7,4,4],[-3,7,3],[3,3,5],[6,8,3]])px(g,'#ffffff',cx+x,top+y,1,n)}
    outline(c);
    if(look==='net'){for(let i=-w;i<w*2;i+=8)for(let y=0;y<h+3;y++){const a=i+y;for(const x of[a,w-a])if(x>=-2&&x<=w+1)px(g,'#f1e2bd',cx-w/2+x,top-2+y)}}
    return c})}
  const slimeURL=(kind,drop,size='medium')=>once('url'+kind+drop+size,()=>slime(kind,1,'free',drop,size).toDataURL());
  function trap(shut){return once('trap'+shut,()=>{const c=canvas(26,14),g=c.getContext('2d');px(g,'#6a4028',3,10,20,3);px(g,'#a56a40',3,10,20,1);for(let i=0;i<6;i++)px(g,'#cfd8e0',4+i*3,shut?3:7,2,shut?7:3);if(shut)px(g,'#8d98a8',3,2,20,2);return outline(c)})}

  /* 채집물 */
  const ORE={iron:['#8b8f9c','#d9dee6'],bronze:['#b06a35','#f3b56b'],steel:['#4b7694','#a5d6ea'],mithril:['#7b86d6','#dfe6ff'],meteor:['#6a3a86','#e08cf5'],jade:['#2f9e76','#a4f5c9']};
  function ore(id,left){return once('ore'+id+left,()=>{const c=canvas(32,26),g=c.getContext('2d'),[a,b]=ORE[id];
    for(const [x,y,w,h] of [[4,14,24,10],[7,9,18,15],[11,6,11,18]]){px(g,'#5b4d55',x,y,w,h);px(g,'#786873',x,y,w,2)}px(g,'#41353f',4,21,24,3);
    if(left)for(const [x,y,s] of [[7,12,6],[14,7,6],[20,12,6],[14,16,5]]){px(g,a,x,y,s,s);px(g,a,x+1,y-1,s-2,s+2);px(g,b,x+1,y,2,3);px(g,'#ffffff',x+1,y,1,1)}
    return outline(c)})}
  const TREE={wood:['#7d5233','#a9744a','#6f9c4a','#a3cc66'],bamboo:['#5f9a47','#a7d36a','#4e8a45','#9bd26f'],spiritwood:['#6a6fa8','#a9b4e8','#7fd6d0','#d9fff4']};
  function tree(id,left){return once('tree'+id+left,()=>{const c=canvas(52,64),g=c.getContext('2d'),[d,l,f,F]=TREE[id];
    if(!left){px(g,d,20,54,12,9);px(g,'#e2bd85',20,53,12,3);px(g,'#b98d5b',23,54,6,1);return outline(c)}
    if(id==='bamboo'){for(const [x,t] of [[14,14],[23,6],[32,18]]){px(g,d,x,t,6,62-t);px(g,l,x+1,t,2,62-t);for(let y=t+8;y<62;y+=10){px(g,'#3d6b34',x,y,6,1);px(g,'#d4f09a',x,y+1,6,1)}for(const [dx,dy] of [[-7,2],[5,5],[-6,13]]){px(g,f,x+dx,t+dy,8,2);px(g,F,x+dx+1,t+dy-1,5,1)}}return outline(c)}
    px(g,d,21,24,9,39);px(g,l,22,24,3,39);px(g,d,16,58,18,5);px(g,d,14,34,8,3);px(g,d,29,30,8,3);
    for(const [x,y,w,h] of [[9,10,33,16],[14,4,22,24],[4,20,16,13],[31,17,16,13]]){px(g,f,x+1,y,w-2,h);px(g,f,x,y+2,w,h-4)}
    for(let i=0;i<46;i++){const x=5+hash(i,1)*41|0,y=5+hash(i,2)*24|0;if(g.getImageData(x,y,1,1).data[3])px(g,hash(i,3)<.7?F:d,x,y,3,2)}
    return outline(c)})}
  function chest(open){return once('chest'+open,()=>{const c=canvas(28,26),g=c.getContext('2d');px(g,'#8c4f2c',4,13,20,11);px(g,'#a9663a',4,13,20,3);px(g,'#5f3420',4,21,20,3);
    if(open){px(g,'#2d1920',5,9,18,5);px(g,'#ffe07a',7,11,14,3);px(g,'#8c4f2c',4,2,20,6);px(g,'#a9663a',4,2,20,2)}else{px(g,'#8c4f2c',4,7,20,6);px(g,'#b8713f',5,5,18,3)}
    for(const x of [6,20])px(g,'#e2ad45',x,open?2:5,2,open?6:19),px(g,'#e2ad45',x,13,2,11);px(g,'#ffe08a',12,12,4,5);px(g,INK,13,14,2,2);return outline(c)})}
  const rope=()=>once('rope',()=>{const c=canvas(9,T*12),g=c.getContext('2d');for(let y=0;y<c.height;y++){px(g,'#b98a55',3,y,3,1);px(g,y%4<2?'#e6c58d':'#8a5d35',3+(y>>1)%3,y)}for(let y=10;y<c.height;y+=18){px(g,'#8a5d35',1,y,7,4);px(g,'#e6c58d',2,y,5,1)}return c});
  const door=()=>once('door',()=>{const c=canvas(44,52),g=c.getContext('2d');for(const x of [7,31]){px(g,'#8a4a34',x,12,6,39);px(g,'#b56a48',x,12,2,39);px(g,'#6b6470',x-1,46,8,5)}px(g,'#3f7f6c',4,12,36,5);px(g,'#6fb79a',4,12,36,1);for(let x=6;x<38;x+=6)px(g,'#efc05c',x,14,3,2);px(g,'#4a4a5c',5,4,34,4);px(g,'#4a4a5c',2,7,40,4);px(g,'#77778d',5,4,34,1);for(let x=4;x<42;x+=4)px(g,'#2f2f40',x,7,1,4);px(g,'#ffffff',14,20,16,31);px(g,'#bff3f5',16,22,12,29);px(g,'#8fdbe8',13,20,2,31);px(g,'#8fdbe8',29,20,2,31);return outline(c)});

  /* 바위 */
  const ZONE=[{rock:'#5a4a4d',hi:'#7c6865',lo:'#3d3138',deep:'#241c24',top:'#6f9c4a',top2:'#a8cf66',back:['#2f2a35','#383240','#26222c'],mist:'#5e7f6a'},{rock:'#43506d',hi:'#6a7da0',lo:'#2d3650',deep:'#1a2034',top:'#5fb7c9',top2:'#b9f0f2',back:['#1f2840','#27324e','#182035'],mist:'#6f8fd0'},{rock:'#583548',hi:'#855066',lo:'#3a2233',deep:'#211321',top:'#b8465a',top2:'#ff9a7a',back:['#2c1729','#381e33','#221120'],mist:'#a34fa0'}];
  function terrain(M){
    const c=canvas(M.W*T,M.H*T),g=c.getContext('2d'),R=(x,y)=>M.at(x,y)===1;
    for(let y=0;y<M.H;y++){const Z=ZONE[M.zoneOf[M.floorAt(y-2)]];for(let x=0;x<M.W;x++){
      const X=x*T,Y=y*T;
      if(R(x,y)){
        let near=false;for(let dy=-3;dy<=3&&!near;dy++)for(let dx=-3;dx<=3;dx++)if(!R(x+dx,y+dy)){near=true;break}
        px(g,near?Z.rock:Z.deep,X,Y,T,T);
        if(near){for(let i=0;i<5;i++){const a=hash(x,y,i)*13|0,b=hash(x,y,i+9)*13|0;px(g,hash(x,y,i+20)<.5?Z.lo:Z.hi,X+a,Y+b,2+hash(x,y,i+30)*4,1+(i&1))}
          if((x+y*2)%3===0){px(g,Z.lo,X,Y+T-1,T,1);px(g,Z.lo,X+(y%2?4:11),Y+2,1,T-3)}}
        else if(hash(x,y)<.3)px(g,Z.lo,X+4,Y+6,5,1);
        const u=!R(x,y-1),d=!R(x,y+1),l=!R(x-1,y),r=!R(x+1,y);
        if(l){px(g,Z.hi,X,Y,2,T);px(g,INK,X,Y,1,T)}if(r){px(g,Z.lo,X+T-3,Y,2,T);px(g,INK,X+T-1,Y,1,T)}
        if(d){px(g,Z.lo,X,Y+T-4,T,3);px(g,INK,X,Y+T-1,T,1);for(let i=0;i<T;i+=4)if(hash(x,y,i)<.5)px(g,Z.lo,X+i,Y+T-1,3,2)}
        if(u){px(g,Z.top,X,Y,T,4);px(g,Z.top2,X,Y,T,1);px(g,INK,X,Y-1,T,1);for(let i=0;i<T;i+=2)px(g,hash(x,y,i)<.35?Z.top2:Z.top,X+i,Y+3,2,1+hash(x,y,i+40)*4)}
        if(u&&l)g.clearRect(X,Y-1,2,2);if(u&&r)g.clearRect(X+T-2,Y-1,2,2);if(d&&l)g.clearRect(X,Y+T-2,2,3);if(d&&r)g.clearRect(X+T-2,Y+T-2,2,3);
      }
      if(M.isLadder(x,y)){px(g,INK,X+1,Y,4,T);px(g,INK,X+11,Y,4,T);px(g,'#9a6a40',X+2,Y,2,T);px(g,'#9a6a40',X+12,Y,2,T);for(const k of [3,11]){px(g,INK,X+3,Y+k-1,10,4);px(g,'#c9925a',X+3,Y+k,10,2)}}
      if(M.at(x,y)===2){px(g,INK,X,Y-1,T,8);px(g,'#9a6a40',X,Y,T,6);px(g,'#d09a60',X,Y,T,2);px(g,'#6a4028',X,Y+5,T,1);px(g,'#6a4028',X+(x%2?5:11),Y+1,1,5);if(M.at(x-1,y)===0)px(g,INK,X,Y-1,1,8);if(M.at(x+1,y)===0)px(g,INK,X+T-1,Y-1,1,8)}
    }}
    for(const d of M.decor){
      const X=d.x*T,Y=d.y*T,Z=ZONE[d.zone],n=d.v;
      if(d.kind==='spike'){const h=7+n*13|0;for(let i=0;i<h;i++){const w=Math.max(1,Math.round(9*(1-i/h)));px(g,Z.lo,X+8-(w>>1),Y+i,w,1);px(g,Z.hi,X+8-(w>>1),Y+i,1,1)}}
      if(d.kind==='vine'){for(let i=0;i<10+n*22;i++){px(g,Z.top,X+7+Math.round(Math.sin(i/4+n*9)),Y+i,1,1);if(i%5===2)px(g,Z.top2,X+(i%2?5:8),Y+i,3,2)}}
      if(d.kind==='grass')for(let i=0;i<5;i++)px(g,i%2?Z.top:Z.top2,X+2+i*3,Y-3-hash(d.x,i)*4,1,8);
      if(d.kind==='rock'){px(g,INK,X+2,Y-6,11,6);px(g,Z.rock,X+3,Y-5,9,5);px(g,Z.hi,X+4,Y-5,5,1)}
      if(d.kind==='mushroom'){const h=n>.5?9:6;px(g,INK,X+4,Y-h-5,9,6);px(g,'#f4e7d0',X+7,Y-h,3,h);px(g,Z.top2,X+5,Y-h-4,7,4);px(g,'#ffffff',X+6,Y-h-3,2,1)}
      if(d.kind==='crystal'){for(const [x,h] of [[4,8],[7,12],[10,7]]){px(g,INK,X+x-1,Y-h-1,5,h+1);px(g,Z.mist,X+x,Y-h,3,h);px(g,'#ffffff',X+x,Y-h+1,1,h-3)}}
    }
    return c;
  }
  // 뒤쪽 벽: 옆과 위아래로 이어지는 바위 무늬
  function back(zone){return once('back'+zone,()=>{const S=256,c=canvas(S,S),g=c.getContext('2d'),[a,b,d]=ZONE[zone].back;px(g,a,0,0,S,S);
    for(let i=0;i<34;i++){const x=hash(i,zone,1)*S|0,y=hash(i,zone,2)*S|0,w=26+hash(i,zone,3)*46|0,h=16+hash(i,zone,4)*24|0;
      for(const ox of [0,-S])for(const oy of [0,-S]){for(let k=0;k<h;k++){const cut=Math.max(0,5-Math.min(k,h-1-k));px(g,k<3?b:k>h-4?d:i%3?a:b,x+ox+cut,y+oy+k,w-cut*2,1)}px(g,d,x+ox+4,y+oy+h,w-8,1)}}
    return c})}
  return {T,INK,ZONE,canvas,hash,px,hero,pick,lamp,slime,slimeURL,slimeColor:SLIME,trap,ore,oreColor:ORE,tree,treeColor:TREE,chest,rope,door,terrain,back};
})();
