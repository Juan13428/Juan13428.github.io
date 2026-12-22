// Shared live balancing panel. Sliders apply immediately; precise input commits on change/Enter.
// Defaults are captured at first mount; "next run" fields are documented per game.
function setupTuning(g,fields,note='수치는 테스트용이며 실행 중에도 조절할 수 있어.'){
 const p=$('#gameSettings');p.hidden=false;p.className='tune-panel';
 const defaults=typeof ForgeData!=='undefined'?ForgeData.defaults(g.id):Object.fromEntries(fields.map(f=>[f.key,g[f.key]]));
 if(typeof ForgeData!=='undefined')fields=fields.map(f=>({...f,...ForgeData.spec(g.id).fields.find(x=>x.key===f.key)}));
 const format=(f,v)=>f.format?f.format(v):String(v)+(f.unit||'');
 const ids=f=>['tune-'+f.key,'tune-'+f.key+'-num','tune-'+f.key+'-value'];
 p.innerHTML='<div class="tune-head"><span>공정 밸런스</span><button type="button" class="gain-reset">기본값 복원</button></div><div class="tune-grid-v4">'+fields.map(f=>{const [range,num,out]=ids(f);return '<div class="tune-item"><label for="'+range+'">'+f.label+(f.next?' <small>다음 시도</small>':'')+'</label><output id="'+out+'" for="'+range+'">'+format(f,g[f.key])+'</output><div class="tune-row"><input type="range" id="'+range+'" min="'+f.min+'" max="'+f.max+'" step="'+f.step+'" value="'+g[f.key]+'" aria-label="'+f.label+'"><input type="number" id="'+num+'" min="'+f.min+'" max="'+f.max+'" step="'+f.step+'" value="'+g[f.key]+'" aria-label="'+f.label+' 수치"></div></div>';}).join('')+'</div><p class="tune-note-v4" id="tuneNote">'+note+'</p>';
 const sync=()=>{for(const f of fields){const [range,num,out]=ids(f);$('#'+range).value=g[f.key];$('#'+num).value=g[f.key];$('#'+out).value=format(f,g[f.key]);}const n=$('#tuneNote');n.textContent=g.tuneNote?.()||note;if(!finished)g.ui();};
 const apply=(f,value)=>{if(!Number.isFinite(value)){sync();return;}const before=Object.fromEntries(fields.map(f=>[f.key,g[f.key]]));g[f.key]=clamp(Number((Math.round(value/f.step)*f.step).toFixed(4)),f.min,f.max);g.onTune?.(f.key,before);sync();if(typeof ForgeProfiles!=='undefined')ForgeProfiles.changed(f.key);};
 for(const f of fields){const [range,num]=ids(f),slider=$('#'+range),input=$('#'+num);slider.addEventListener('input',()=>apply(f,Number(slider.value)));input.addEventListener('change',()=>apply(f,input.valueAsNumber));input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();input.blur();}});}
 p.querySelector('.gain-reset').onclick=()=>{const before=Object.fromEntries(fields.map(f=>[f.key,g[f.key]]));Object.assign(g,typeof ForgeProfiles!=='undefined'&&ForgeProfiles.current?ForgeProfiles.current.base:defaults);g.onTune?.('reset',before);sync();if(typeof ForgeProfiles!=='undefined')ForgeProfiles.changed('reset');};
 g.tuneSync=sync;sync();
}
const tune=(key,label,min,max,step=1,unit='',next=false)=>({key,label,min,max,step,unit,next});
const limitTune=()=>tune('limit','제한 시간',5,120,1,'초');
function pairTune(g,key,lo,hi,gap=1){if(g[lo]+gap>g[hi]){if(key===lo)g[hi]=Number((g[lo]+gap).toFixed(4));else g[lo]=Number((g[hi]-gap).toFixed(4));}}
function tunedRangeQuality(value,lo,hi,defaultWidth,tolerance){return quality(value,(lo+hi)/2,Math.max(1,tolerance*(hi-lo)/defaultWidth));}
