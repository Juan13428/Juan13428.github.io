/* 큰 화면 전환: title(메인 화면) · play(프로토타입) · lab(개발자 실험실).
 * 새 화면은 index.html에 data-view 영역을 하나 만들고 Screens.add로 등록한다. 주소 끝에 #play, #lab을 붙이면 바로 열린다. */
const Screens=(()=>{
  'use strict';
  const root=document.getElementById('game'),views={};
  let current='';
  function show(name){
    if(!views[name])name='title';
    const from=current;current=name;root.dataset.screen=name;
    document.querySelectorAll('[data-view]').forEach(v=>v.hidden=v.dataset.view!==name);
    if(self===top)try{history.replaceState(null,'',name==='title'?location.pathname+location.search:'#'+name)}catch{}
    views[name].enter?.(from);
  }
  return {add:(name,view={})=>{views[name]=view},show,start:()=>show(location.hash.slice(1)),get current(){return current}};
})();
