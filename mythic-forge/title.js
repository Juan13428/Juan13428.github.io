/* 메인 화면: 프로토타입과 개발자 실험실로 들어가는 곳 */
(()=>{
  'use strict';
  const labText=()=>LabStore.count?'바꾼 값 '+LabStore.count+'개 적용 중':'무구, 공정, 동굴 수치 조정';
  function draw(){
    $('#titlePlay b').textContent=hasSave?'이어서 하기':'프로토타입 시작';
    $('#titlePlay small').textContent=hasSave?state.day+'일째 · 제작 레벨 '+C.progress(state.craftLevelXp).level+' · 도면 '+state.known.length+'/'+recipes.length:'무구를 만들고 동굴을 탐험해';
    $('#titleNew').hidden=!hasSave;$('#titleLab small').textContent=labText();
    $('#labBadge').textContent='실험실 값 '+LabStore.count+'개 적용 중';$('#labBadge').classList.toggle('on',LabStore.count>0);
  }
  $('#titlePlay').onclick=()=>{if(!hasSave)newGame();Screens.show('play')};
  $('#titleLab').onclick=$('#labBadge').onclick=()=>Screens.show('lab');
  $('#titleNew').onclick=()=>{
    open('reset','<h2>처음부터 하기</h2><p>지금까지 모은 재료, 도면, 별, 돈이 모두 사라져. 실험실에서 바꾼 값은 그대로 남아.</p><div class="button-row"><button class="secondary-btn" id="cancelReset">취소</button><button class="gold-btn" id="confirmReset">처음부터 하기</button></div>');
    $('#cancelReset').onclick=closeModal;$('#confirmReset').onclick=()=>{newGame();closeModal();Screens.show('play')};
  };
  LabStore.onChange(()=>{draw();if(Screens.current==='play'){draft=null;render()}});
  Screens.add('title',{enter(){draw();$('#titlePlay').focus({preventScroll:true})}});
  Screens.add('play',{enter(){if(!hasSave)newGame();draft=null;draw();render()}});
})();
