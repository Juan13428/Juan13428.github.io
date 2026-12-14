class FacilitySystem {
 constructor(game,defs){this.g=game;this.defs=defs;game.save.facilities??=[];}
 has(id){return this.g.save.facilities.includes(id)}
 buy(id){const d=this.defs.find(x=>x.id===id),s=this.g.save;if(!d||this.has(id)||s.gold<d.cost||s.xp<d.xp||this.g.stage>=0||this.g.result)return false;s.gold-=d.cost;s.facilities.push(id);this.g.log(d.name+' 설치 완료');return true;}
}
const facilities=new FacilitySystem(g,FACILITIES);
const advancedParts={guard:{refined:{name:'정제 철 코등이',cost:4,stock:'iron',stats:{hard:12},facility:'bench',tech:'iron'}},grip:{enchanted:{name:'마력 목재 손잡이',cost:4,stock:'wood',stats:{magic:10,tough:6},facility:'bench',tech:'wood'}},core:{frost:{name:'안정화 서리 결정',cost:5,stock:'frost',stats:{magic:18,tough:4},facility:'crystal',tech:'frost'},ember:{name:'열 저장 화염석',cost:5,stock:'ember',stats:{magic:14,hard:8},facility:'crystal',tech:'ember'}}};
for(const [key,p] of Object.entries(ASSEMBLY.parts.core))if(p.facility)advancedParts.core[key]=p;
for(const [slot,parts] of Object.entries(advancedParts))Object.assign(ASSEMBLY.parts[slot],parts);
function partAvailable(p){return !p.facility||(facilities.has(p.facility)&&g.save.lab[p.tech]?.unlocked)}
const facilityQuote=assembly.quote;assembly.quote=function(i,s){for(const [slot,key] of Object.entries(s)){const p=this.data.parts[slot]?.[key];if(p&&!partAvailable(p))return {error:'설비 설치 및 소재 연구가 필요합니다.'};}return facilityQuote.call(this,i,s)};
function facilityRender(){ $('facilityCards').replaceChildren(...FACILITIES.map(d=>{const a=document.createElement('article'),h=document.createElement('h3'),p=document.createElement('p'),b=document.createElement('button');h.textContent=d.name;p.textContent=d.description+' · '+d.cost+' G · 숙련 '+d.xp;b.textContent=facilities.has(d.id)?'설치 완료':'설치';b.disabled=facilities.has(d.id)||g.save.gold<d.cost||g.save.xp<d.xp||g.stage>=0||!!g.result;b.onclick=()=>{if(facilities.buy(d.id))render()};a.append(h,p,b);return a}));for(const [slot,parts] of Object.entries(advancedParts)){const sel=$('part_'+slot);for(const [key,p] of Object.entries(parts)){let o=[...sel.options].find(x=>x.value===key);if(!o){o=new Option(p.name,key);sel.add(o)}o.disabled=!partAvailable(p);o.textContent=p.name+(o.disabled?' (설비·연구 필요)':'');}}$('measure').disabled=!facilities.has('lab')||g.stage>=0||!!g.result;}
$('measure').onclick=()=>{if(!facilities.has('lab'))return;const d=lab.methods(selectedResearch)[selectedMethod];const i=d.target.findIndex((v,i)=>Math.abs(+$('labValue'+i).value-v)>d.tolerance[i]);$('labFeedback').textContent=i<0?'측정: 모든 조건이 적정 범위입니다.':'측정: '+d.labels[i]+' '+(+$('labValue'+i).value<d.target[i]?'높여 보세요.':'낮춰 보세요.');};
const facilityPreviousRender=render;render=function(){facilityPreviousRender();facilityRender()};render();
