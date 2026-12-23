/* 동굴 지도 만들기. 층마다 갱도와 사다리가 하나씩 있어 위아래로 반드시 이어진다. 화면을 모르는 순수 코드. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.CaveMap=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const AIR=0,ROCK=1,PLANK=2;
  const random=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  function build(X,seed){
    const rng=random(seed),int=(a,b)=>a+Math.floor(rng()*(b-a+1)),pick=l=>l[int(0,l.length-1)];
    const W=X.map.width,N=X.map.floors,zoneOf=[];
    X.zones.forEach((z,i)=>{for(let k=0;k<z.floors;k++)zoneOf.push(i)});
    const base=[11];
    for(let i=1;i<N;i++)base.push(base[i-1]+int(X.map.minHeight,X.map.maxHeight));
    const H=base[N-1]+8,grid=new Uint8Array(W*H).fill(ROCK),ladder=new Uint8Array(W*H);
    const at=(x,y)=>x<0||x>=W||y>=H?ROCK:y<0?AIR:grid[y*W+x],set=(x,y,v)=>{if(x>=0&&x<W&&y>=0&&y<H)grid[y*W+x]=v};
    // 갱도: 이전 갱도와 멀리 떨어뜨려 옆으로도 걷게 한다.
    const start=int(8,14),shafts=[];
    for(let i=0,prev=start;i<N-1;i++){let x;do x=int(7,W-8);while(Math.abs(x-prev)<20);shafts.push(x);prev=x}
    const walk=(from,lo,hi,chance)=>{let v=from;return Array.from({length:W},()=>{if(rng()<chance)v=Math.min(hi,Math.max(lo,v+(rng()<.5?-1:1)));return v})};
    const surface=[],ceiling=[];
    for(let i=0;i<N;i++){
      const bump=walk(0,-1,1,.22),flat=[i?shafts[i-1]:start,i<N-1?shafts[i]:null].filter(x=>x!==null);
      surface[i]=bump.map((b,x)=>base[i]+(flat.some(f=>Math.abs(f-x)<=2)?0:b));
      const top=i?base[i-1]+2:3,room=base[i]-top;
      ceiling[i]=walk(1,0,Math.max(1,Math.min(4,room-7)),.4).map(b=>top+b);
      const left=walk(3,2,5,.5),right=walk(3,2,5,.5);
      for(let x=0;x<W;x++)for(let y=ceiling[i][x];y<surface[i][x];y++)if(x>=left[y%W]&&x<W-right[y%W])set(x,y,AIR);
    }
    // 입구: 바깥 빛이 들어오는 구멍
    for(let y=0;y<surface[0][start];y++)for(let x=start-2;x<=start+2;x++)set(x,y,AIR);
    shafts.forEach((s,i)=>{
      for(let y=base[i];y<base[i+1];y++)for(let x=s-1;x<=s+1;x++)set(x,y,y===base[i]?PLANK:AIR);
      for(let y=base[i];y<base[i+1];y++)ladder[y*W+s]=1;
    });
    // 발판: 뛰어서 올라가는 자리. 사다리 길은 막지 않는다.
    const ledges=[];
    for(let i=0;i<N;i++){
      const want=int(2,4);
      for(let tries=0,made=0;tries<40&&made<want;tries++){
        const len=int(4,7),x=int(6,W-7-len),y=base[i]-(base[i]-(i?base[i-1]:0)>=13&&rng()<.45?7:4);
        const cols=Array.from({length:len},(_,k)=>x+k),up=i?shafts[i-1]:start;
        if(cols.some(c=>Math.abs(c-up)<=2))continue;
        if([-1,...cols.keys(),len].some(k=>[-3,-2,-1,0,1,2].some(d=>at(x+k,y+d)!==AIR)))continue;
        if(base[i]-y===7&&!ledges.some(l=>l.floor===i&&base[i]-l.y===4&&l.x<x+len&&l.x+l.len>x))continue;
        if(base[i]-y===4&&!cols.some(c=>surface[i][c]-y<=4&&at(c,surface[i][c]-1)===AIR))continue;
        cols.forEach(c=>set(c,y,PLANK));ledges.push({floor:i,x,y,len});made++;
      }
    }
    // 채집물과 슬라임
    const objects=[],slimes=[],used=Array.from({length:N},()=>[]);
    const cycles={},next=(key,list)=>{if(!cycles[key]?.length)cycles[key]=[...list].sort(()=>rng()-.5);return cycles[key].pop()};
    const shaftNear=(i,x,d)=>[i?shafts[i-1]:start,shafts[i]].some(s=>s!==undefined&&Math.abs(s-x)<d);
    function spot(i,gap,clear=2){
      for(let t=0;t<80;t++){
        const x=int(6,W-7),y=surface[i][x];
        if(shaftNear(i,x,4)||used[i].some(u=>Math.abs(u-x)<gap)||surface[i][x-1]!==y||surface[i][x+1]!==y)continue;
        let ok=true;for(let k=1;k<=clear&&ok;k++)for(let dx=-1;dx<=1;dx++)if(at(x+dx,y-k)!==AIR)ok=false;
        if(ok){used[i].push(x);return {x,y}}
      }
      return null;
    }
    const put=(type,i,p,more)=>{if(p)objects.push({type,floor:i,zone:zoneOf[i],x:p.x,y:p.y,...more})};
    put('exit',0,{x:start,y:base[0]},{gate:'rope',label:'밖으로 나가기'});
    let end=null;for(let t=0;t<200&&!end;t++){const x=int(9,W-10);if(Math.abs(x-shafts[N-2])>=24&&surface[N-1][x-1]===surface[N-1][x]&&surface[N-1][x+1]===surface[N-1][x])end={x,y:surface[N-1][x]}}
    end=end||{x:shafts[N-2]>W/2?10:W-11,y:0};end.y=surface[N-1][end.x];used[N-1].push(end.x);
    put('exit',N-1,end,{gate:'door',label:'바람길로 나가기'});
    for(let i=0;i<N;i++){
      const zone=zoneOf[i],Z=X.zones[zone];
      if(i%2===1||i===N-1||i===0){
        const own=ledges.filter(l=>l.floor===i&&i>0).sort((a,b)=>a.y-b.y)[0];
        put('chest',i,own?{x:own.x+(own.len>>1),y:own.y}:spot(i,4),{});
      }
      for(let k=int(2,3);k--;)put('ore',i,spot(i,4),{drop:next('o'+zone,Z.ores)});
      for(let k=int(1,2);k--;)put('tree',i,spot(i,4,4),{drop:next('t'+zone,Z.trees)});
      for(let k=i?int(2,3):1;k--;){const p=spot(i,3);if(p){const kind=next('s'+zone,Z.slimes);const size=next('z'+zone,Object.entries(Z.sizes).flatMap(([id,n])=>Array(n).fill(id))),S=X.sizes[size];slimes.push({kind,size,temper:next('m'+size,S.tempers),drop:next('d'+kind,X.slimes[kind].drops),hp:Z.slimeHp+S.hp,floor:i,x:p.x,y:p.y})}}
    }
    // 장식: 버섯, 수정, 종유석, 덩굴
    const decor=[];
    for(let i=0;i<N;i++)for(let x=4;x<W-4;x++){
      if(at(x,surface[i][x]-1)===AIR&&at(x,surface[i][x])===ROCK&&rng()<.16)decor.push({kind:pick(['mushroom','rock','grass','crystal']),x,y:surface[i][x],zone:zoneOf[i],v:rng()});
      let y=surface[i][x]-1;while(y>0&&at(x,y)===AIR)y--;
      if(y>1&&at(x,y)===ROCK&&at(x,y+1)===AIR&&rng()<.24)decor.push({kind:pick(['spike','vine','spike']),x,y:y+1,zone:zoneOf[i],v:rng()});
    }
    const floorAt=y=>{let f=0;while(f<N-1&&y>base[f])f++;return f};
    return {W,H,N,seed,grid,ladder,at,base,surface,shafts,start,ledges,objects,slimes,decor,zoneOf,floorAt,isLadder:(x,y)=>x>=0&&x<W&&y>=0&&y<H&&!!ladder[y*W+x],depth:y=>Math.min(1,Math.max(0,(y-base[0])/(base[N-1]-base[0])))};
  }
  return {AIR,ROCK,PLANK,random,build};
});
