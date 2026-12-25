/* 개발자 실험실의 표 목록. 무엇을 고칠 수 있는지는 전부 여기서 정한다.
 * 새 항목은 해당 표에 칸을 하나 더하고, 새 분류는 sections에 하나 더하면 화면·검사·내보내기에 함께 나온다.
 * 칸: num(경로, 최소, 최대, 단위폭, 단위), text(경로, 최대 글자), pick(경로, 선택지). 글자만 넣으면 보기 전용 칸이다. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.LabFields=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const num=(path,min,max,step=1,unit='')=>({path,type:'number',min,max,step,unit});
  const text=(path,max=20)=>({path,type:'text',max});
  const pick=(path,options)=>({path,type:'pick',options});
  const table=(title,cols,rows,more={})=>({title,cols,rows,...more});
  const row=(name,...cells)=>({name,cells});

  /* D: 지금 적용된 데이터, M·C: 별과 제작 레벨 규칙, weapon: 공정 표에서 고른 무구 */
  const sections=[
    {id:'weapons',name:'무구',note:'열 이름을 누르면 그 순서로 정렬돼. 이름과 설명을 고치면 게임 글자도 바뀌어.',tables:({D,M,C})=>{
      const mats=Object.fromEntries(D.materials.map(m=>[m.id,m.name])),rarity=['','진귀한 재료','희귀한 재료','일반 재료'];
      const grades=Object.entries(D.balance.grades).map(([id,g])=>[id,g.name]),cats=D.balance.categories.map((n,i)=>[i,n]);
      return [table('무구 목록',['무구','이름','등급','분류','열리는 레벨','최대 별','판매가','필요 재료'],D.weapons.map(w=>{const g=M.grade(w.id);return row({weapon:w.id},
        text('weapons.'+w.id+'.n',12),pick('balance.weaponGrades.'+w.id,grades),pick('weapons.'+w.id+'.cat',cats),
        'Lv.'+C.unlockLevel(w),g.golden?'골든 1':String(g.maxStars),M.sale(w,g.cuts[0]>0?0:1).price+'~'+M.sale(w,g.maxStars).price+'전',w.slots.map(s=>s.id?mats[s.id]:s.sub||rarity[s.grade]).join(', '))}),{sort:true}),
      table('무구 설명',['무구','설명'],D.weapons.map(w=>row({weapon:w.id},text('weapons.'+w.id+'.desc',60))))]}},
    /* 제작 공정은 표 대신 작업대 화면(bench.js)으로 보여 준다. 여기 있는 표는 고칠 수 있는 칸의 목록이다. */
    {id:'process',name:'제작 공정',perWeapon:true,view:'bench',note:'',tables:({D,forge,weapon,fit})=>[
      table('공정 순서',['항목','값'],[row('공정 순서',{path:'flow.'+weapon,type:'flow',weapon})]),
      ...Object.entries(fit[weapon]).map(([p,materials])=>{const at='params.'+weapon+'.'+p+'.',step='steps.'+weapon+'.'+p+'.';return table(forge.spec(p).name,['조절할 것','값'],[
        row('재료',pick(step+'materialId',materials.map(id=>[id,forge.find('materials',id).name]))),
        row('작업물 형태',pick(step+'shapeId',forge.list('shapes').filter(s=>s.process===p).map(s=>[s.id,s.name]))),
        row('점수 비중',num(step+'weight',.5,5,.5,'배')),
        ...forge.spec(p).fields.map(f=>row(f.label,num(at+f.key,f.min,f.max,f.step,f.unit)))])})]},
    {id:'stars',name:'등급과 별',note:'별 칸은 그 별을 얻는 최소 점수야. 최대 별 수는 정해진 규칙이라 여기서는 바꾸지 않아.',tables:({D})=>[
      table('등급',['등급','열리는 레벨',...[1,2,3,4,5].map(n=>'별 '+n)],Object.entries(D.balance.grades).map(([id,g])=>row({grade:id},num('unlock.grades.'+id,1,D.balance.levels.length),
        ...[0,1,2,3,4].map(i=>g.golden?(i?'':'모든 공정 100점'):i<g.maxStars?num('balance.grades.'+id+'.cuts.'+i,0,100,1,'점'):'')))),
      table('무구 분류',['분류','열리는 레벨'],D.balance.categories.map((n,i)=>row(n,num('unlock.categories.'+i,1,D.balance.levels.length))),{half:true})]},
    {id:'levels',name:'제작 레벨',note:'등급과 분류가 열리는 레벨은 "등급과 별"에서 바꿔.',tables:({D,C})=>[
      table('레벨마다 필요한 경험치',['레벨','누적 경험치','열리는 것'],D.balance.levels.map((l,i)=>row('Lv.'+(i+1),i?num('balance.levels.'+i+'.xp',1,9999):'0',C.unlocks(i+1).join(', ')||'없음')),{half:true}),
      table('경험치를 얻는 방법',['행동','경험치'],[['blueprint','새 도면 찾기'],['craft','제작 한 번'],['firstCraft','처음 만든 무구'],['newStar','새로 딴 별 하나']].map(([k,n])=>row(n,num('balance.levelXp.'+k,0,100))),{half:true})]},
    {id:'economy',name:'가격과 일괄 제작',note:'판매 가격 = (모든 재료 판매 비용 + 등급 추가 비용) × 별 보너스 배율. 이미 만들어 둔 무구의 가격은 바뀌지 않고, 새로 만드는 것부터 적용돼.',tables:({D,M})=>[
      table('등급 추가 비용',['등급','추가 비용'],Object.keys(D.balance.grades).map(id=>row({grade:id},num('balance.price.grade.'+id,0,99999,1,'전'))),{half:true}),
      table('별 보너스 배율',['별','보너스 배율'],[...D.balance.price.star.map((_,n)=>row(n?'별 '+n+'개':'별 없음',num('balance.price.star.'+n,0,100,.05,'배'))),row('골든 별',num('balance.price.golden',0,100,.05,'배'))],{half:true}),
      table('재료 판매 비용',['재료','판매 비용'],D.materials.map((m,i)=>row({material:m.id},num('materials.'+i+'.price',0,99999,1,'전'))),{half:true}),
      table('일괄 제작',['내 최고 별','한 번에 만드는 수'],[1,2,3,4,5].map(n=>row('별 '+n+'개',num('balance.batch.max.'+n,1,10,1,'개'))),{half:true}),
      table('무구별 판매가 미리 보기',['무구','재료 합','등급 추가',...[0,1,2,3,4,5].map(n=>n?'별 '+n:'별 없음')],D.weapons.map(w=>{const g=M.grade(w.id),{cost,bonus}=M.sale(w,0);return row({weapon:w.id},cost+'전',bonus+'전',...[0,1,2,3,4,5].map(n=>n<=g.maxStars&&(n||g.cuts[0]>0)?M.sale(w,n).price+'전':''))}),{sort:true})]},
    {id:'materials',name:'재료',note:'처음 주는 개수는 "처음부터 하기"로 새로 시작할 때 적용돼. 판매 비용은 "가격과 일괄 제작"에서 바꿔.',tables:({D})=>{
      const groups={metal:'금속류',wood:'목재류',bio:'생물 소재',crystal:'결정·코어'},rarity=['','진귀','희귀','일반'];
      return [table('재료 목록',['재료','이름','분류','희귀도','판매 비용','처음 주는 개수','쓰는 무구'],D.materials.map((m,i)=>row({material:m.id},text('materials.'+i+'.name',12),groups[m.group]+' · '+m.sub,rarity[m.grade],m.price+'전',num('materials.'+i+'.qty',0,999,1,'개'),
        D.weapons.filter(w=>w.slots.some(s=>s.id?s.id===m.id:s.group===m.group&&s.grade===m.grade&&(!s.sub||s.sub===m.sub))).length+'종')),{sort:true})]}},
    {id:'cave',name:'동굴 탐험',actions:[1,2,3].map(n=>({label:'등불 '+n+'단계로 탐험해 보기',run:'cave',arg:n})),note:'시간은 초야. 저주가 100이 되면 쓰러져.',tables:({D})=>{const X='exploration.',E=D.exploration,name=Object.fromEntries(D.materials.map(m=>[m.id,m.name]));return [
      table('지역',['지역','이름','슬라임 기본 체력','소형 비율','중형 비율','대형 비율'],E.zones.map((z,i)=>row((i+1)+'번째 지역',text(X+'zones.'+i+'.name',12),num(X+'zones.'+i+'.slimeHp',1,20),...['small','medium','large'].map(s=>num(X+'zones.'+i+'.sizes.'+s,0,20))))),
      table('슬라임의 저주',['항목','값'],[row('입구에서 1초에 쌓이는 양',num(X+'curse.top',0,20,.05)),row('맨 아래에서 1초에 쌓이는 양',num(X+'curse.bottom',0,20,.05)),row('입구에서 부딪혔을 때',num(X+'curse.touchTop',0,100)),row('맨 아래에서 부딪혔을 때',num(X+'curse.touchBottom',0,100)),row('1초에 가장 많이 줄어드는 양',num(X+'curse.recover',0,20,.1)),row('쓰러졌을 때 지키는 재료',num(X+'collapseKeep',0,1,.05,'배'))],{half:true}),
      table('정화 등불 기름',['항목','값'],[row('가득 찬 기름',num(X+'lamp.oil',10,999)),row('1초에 쓰는 기름',num(X+'lamp.burn',0,20,.05)),row(name[E.lamp.refillMaterial]+' 1개로 채우는 양',num(X+'lamp.refill',1,999))],{half:true}),
      table('정화 등불 단계',['단계','1초에 줄이는 저주','밝은 범위','강화 재료 1','강화 재료 2','강화 재료 3'],E.lamp.levels.map((l,i)=>row((i+1)+'단계',num(X+'lamp.levels.'+i+'.purify',0,20,.1),num(X+'lamp.levels.'+i+'.radius',30,300),...[0,1,2].map(k=>{const id=Object.keys(l.cost)[k];return id?num(X+'lamp.levels.'+i+'.cost.'+id,1,999,1,name[id]):''})))),
      table('채집',['행동','걸리는 시간','얻는 개수'],[row('광석 캐기',num(X+'gather.ore.seconds',.1,10,.1,'초'),num(X+'gather.ore.amount',1,50,1,'개')),row('나무 베기',num(X+'gather.tree.seconds',.1,10,.1,'초'),num(X+'gather.tree.amount',1,50,1,'개')),row('굳은 슬라임 해체',num(X+'gather.dismantle.seconds',.1,10,.1,'초'),num(X+'gather.dismantle.amount',1,50,1,'개'))],{half:true}),
      table('들고 가는 도구와 상자',['항목','값'],[row('응고제',num(X+'tools.coagulant',0,99,1,'개')),row('그물망',num(X+'tools.net',0,99,1,'개')),row('덫',num(X+'tools.trap',0,99,1,'개')),row('두 번째 상자부터 도면이 나올 확률',num(X+'chest.blueprint',0,1,.05,'(1=항상)')),row('상자의 재료',num(X+'chest.materials',1,50,1,'개')),row('상자의 돈, 최소',num(X+'chest.coins.0',0,9999,1,'전')),row('상자의 돈, 최대',num(X+'chest.coins.1',0,9999,1,'전'))],{half:true})]}},
    {id:'slimes',name:'슬라임과 우리',note:'체력은 지역의 기본 체력에 더해져.',actions:[{label:'등불 1단계로 탐험해 보기',run:'cave',arg:1}],tables:({D})=>{const X='exploration.',E=D.exploration;return [
      table('크기별 성질',['크기','더해지는 체력','우리에서 하루에 만드는 재료','부딪혔을 때 저주','알아채는 거리'],Object.entries(E.sizes).map(([id,z])=>row(z.name,num(X+'sizes.'+id+'.hp',0,50),num(X+'sizes.'+id+'.perDay',0,50,1,'개'),num(X+'sizes.'+id+'.touch',0,10,.1,'배'),num(X+'sizes.'+id+'.sight',10,400)))),
      table('덤비는 슬라임',['항목','값'],[row('돌진 전에 멈추는 시간',num(X+'charge.windup',0,10,.1,'초')),row('돌진 빠르기',num(X+'charge.speed',20,500)),row('돌진하는 시간',num(X+'charge.seconds',.1,10,.1,'초')),row('돌진한 뒤 쉬는 시간',num(X+'charge.rest',0,10,.1,'초')),row('대형이 오가는 거리',num(X+'patrol',10,400))],{half:true}),
      table('응고제와 그물',['항목','값'],[row('응고제를 맞고 도망가는 시간',num(X+'coagulant.flee',0,30,.5,'초')),row('굳어 있는 시간',num(X+'coagulant.solid',1,120,1,'초')),row('그물에 잡혀 있는 시간',num(X+'netHold',1,120,1,'초')),row('중형이 그물을 찢는 시간',num(X+'netTear',.1,10,.1,'초'))],{half:true}),
      table('슬라임 우리',['항목','값'],[row('배치할 수 있는 자리',num(X+'farm.slots',1,8,1,'자리')),row('품고 있는 재료',num(X+'farm.holdDays',1,30,1,'일치')),row('하루가 지나는 채집·처치 횟수',num(X+'farm.dayNeeds',0,50,1,'번'))],{half:true})]}}
  ];
  return {sections};
});
