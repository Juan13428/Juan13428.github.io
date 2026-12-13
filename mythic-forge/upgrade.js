// V0.2 process extensions. Core economy and persistence remain in engine.js.
class ControlledHeat extends Heat {
 enter(){super.enter();this.g.hold=0;this.g.note='풀무질로 목표 온도 ±45° 구간을 2초간 유지하세요.'}
 tick(dt){super.tick(dt);let g=this.g;g.hold=Math.abs(g.temp-g.mat.heat)<=45?Math.min(2,g.hold+dt):Math.max(0,g.hold-dt);}
 action(a){if(a==='next'&&this.g.hold<1.99)return;super.action(a)}
}
class ZonedShape extends Shape {
 enter(){super.enter();this.g.zone=0;this.g.note='표시된 부위를 선택한 뒤 녹색 타이밍에 타격하세요.';this.g.selected=-1;}
 action(a){let g=this.g;if(a.startsWith('zone')){g.selected=Number(a.slice(4));return}if(a==='hit'&&g.selected===g.zone){g.zone=(g.zone+1)%3;g.selected=-1;super.action(a)}}
}
class ResonanceShape extends Shape {
 enter(){super.enter();this.g.note='공명 파동이 중앙에 도달할 때 타격하세요. 연속 성공으로 공명을 축적합니다.';this.g.combo=0;this.g.best=0;}
 action(a){let g=this.g;if(a==='hit'){g.combo=Math.abs(g.marker-50)<12?g.combo+1:0;g.best=Math.max(g.best,g.combo)}super.action(a)}
}
class LeatherCut extends Process {
 enter(){let g=this.g;g.note='첫 점에서 시작해 마우스를 누른 채 비늘 결을 따라 마지막 점까지 이동하세요.';g.cut=0;g.errors=0;g.drag=false;}
 action(a){let g=this.g;if(a==='begin'){g.cut=0;g.errors=0;g.drag=true}if(a==='miss'&&g.drag)g.errors++;if(a==='point'&&g.drag){g.cut++;if(g.cut>=7){g.drag=false;g.scores.push(Math.max(0,100-g.errors*3));g.advance()}}if(a==='end')g.drag=false;}
}
class SlimeCool extends Cool {
 enter(){super.enter();this.g.concentration=50;this.g.note='점액 농도를 선택하세요. 농도가 높을수록 냉각이 느리고 인성이 증가합니다.';}
 tick(dt){let g=this.g;if(g.cooling)g.temp=Math.max(20,g.temp-dt*g.cool.rate*(1.5-g.concentration/100));}
 action(a){let g=this.g;if(a.startsWith('mix')&&!g.cooling){g.concentration=Number(a.slice(3));return}if(a==='next'&&g.cooling){g.cool={...g.cool,tough:g.cool.tough+(g.concentration-50)*.4,hard:g.cool.hard-(g.concentration-50)*.2}}super.action(a)}
}
const oldStart=Forge.prototype.start;Forge.prototype.start=function(...args){if(this.result)return false;let ok=oldStart.apply(this,args);if(ok){this.process=new ControlledHeat(this);this.process.enter()}return ok};
Forge.prototype.advance=function(){this.stage++;if(this.stage===1)this.process=new ({iron:ZonedShape,mithril:ResonanceShape,dragon:LeatherCut}[this.material]||Shape)(this);else if(this.stage===2)this.process=new (this.coolant==='slime'?SlimeCool:Cool)(this);else{this.finish();return}this.process.enter()};
const oldFinish=Forge.prototype.finish;Forge.prototype.finish=function(){oldFinish.call(this);this.result.scores=[...this.scores];if(this.material==='mithril'){this.result.stats.magic=Math.min(100,this.result.stats.magic+this.best*2);let o=this.data.orders[this.orderAtStart];this.result.fulfilled=!!o&&o.item===this.result.item&&this.result.stats[o.stat]>=o.target;this.result.pay=this.result.fulfilled?o.pay:Math.round(24+this.result.q*.35+this.result.stats.magic*.2)}};
