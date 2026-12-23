// node build.mjs → dist/ (폴더형, 웹 업로드용)와 dist-single/ (파일 하나짜리)를 만든다. 외부 라이브러리 없음.
import fs from 'node:fs';
import path from 'node:path';
const root=import.meta.dirname, at=(...p)=>path.join(root,...p);
const read=(...p)=>fs.readFileSync(at('src',...p),'utf8');
const write=(p,s)=>{fs.mkdirSync(path.dirname(at(p)),{recursive:true});fs.writeFileSync(at(p),s)};
const VERSION='0.9.1';

const routes=JSON.parse(read('data','craft-routes.json')), catalog=JSON.parse(read('minigames','catalog.json'));
// 공방 재료와 형태를 미니게임 데이터 뒤에 붙인다. 미니게임 폴더는 실험실과 같은 내용으로 둔다.
const extra=JSON.parse(read('data','process-materials.json')), balance=JSON.parse(read('data','balance.json')), exploration=JSON.parse(read('data','exploration.json'));
for(const k of ['materials','shapes'])for(const x of extra[k]){if(catalog[k].some(y=>y.id===x.id))throw new Error('겹치는 ID: '+x.id);catalog[k].push(x)}
for(const id of Object.keys(balance.weaponGrades))if(!routes.routes[id]?.steps.length)throw new Error('제작 공정이 없는 무구: '+id);
const find=(list,id,what)=>list.find(x=>x.id===id)||(()=>{throw new Error(what+' 없음: '+id)})();
const names={};
for(const [id,route] of Object.entries(routes.routes))for(const s of route.steps){
  const p=catalog.processes[s.processId];
  if(!p)throw new Error('공정 없음: '+s.processId);
  const m=find(catalog.materials,s.materialId,'재료'), shape=find(catalog.shapes,s.shapeId,'형태');
  if(m.group!==p.group||shape.process!==s.processId)throw new Error(`무구 ${id}: ${s.processId}에 맞지 않는 재료나 형태`);
  if(!(s.weight>0))throw new Error('가중치는 0보다 커야 함: '+s.processId);
  for(const [k,v] of Object.entries(s.params)){const f=p.fields.find(f=>f.key===k);if(!f||v<f.min||v>f.max)throw new Error(`${s.processId}.${k} 값 확인`)}
  names[s.processId]=p.name;
}

// 1) 공정별 독립 페이지
const theme=read('theme.css'), css=theme+read('process','play.css');
const pages=Object.fromEntries(Object.entries(names).map(([file,name])=>[file,read('process','shell.html')
  .replaceAll('__TITLE__',name).replaceAll('__FILE__',file).replace('__STYLE__',()=>css)
  .replace('__CORE__',()=>read('minigames','core.js')).replace('__CATALOG__',()=>JSON.stringify(catalog))
  .replace('__DATA__',()=>read('minigames','data.js')).replace('__BRIDGE__',()=>read('process','bridge.js'))
  .replace('__SCENE45__',()=>read('minigames','scene45.js')).replace('__CELEBRATION__',()=>read('minigames','celebration.js'))
  .replace('__TUNING__',()=>read('minigames','tuning.js')).replace('__GAME__',()=>read('minigames','games',file+'.js'))]));

// 2) 폴더형
const index=read('workshop','index.html').replaceAll('__VERSION__',VERSION),gameCss=theme+['workshop/style.css','cave/cave.css','title/title.css','lab/lab.css'].map(f=>read(f)).join('\n');
fs.rmSync(at('dist'),{recursive:true,force:true});
const scripts={'balance.js':'window.MF_BALANCE='+JSON.stringify(balance)+';\n','craft-routes.js':'window.MF_CRAFT_ROUTES='+JSON.stringify(routes)+';\n'};
const weapons=JSON.parse(read('data','weapons.json')).weapons,materials=JSON.parse(read('data','materials.json')).materials;
scripts['game-data.js']='window.MF_WEAPONS='+JSON.stringify(weapons)+';\nwindow.MF_MATERIALS='+JSON.stringify(materials)+';\n';
scripts['process-data.js']='window.FORGE_CATALOG='+JSON.stringify(catalog)+';\n'+read('minigames','data.js');
scripts['exploration.js']='window.MF_EXPLORATION='+JSON.stringify(exploration)+';\n';
for(const [f,s] of [['cave-rules.js','rules.js'],['cave-map.js','map.js'],['cave-art.js','art.js'],['cave.js','cave.js']])scripts[f]=read('cave',s);
for(const f of ['mastery.js','craft-level.js','craft-flow.js','game.js'])scripts[f]=read('workshop',f);
for(const [f,s] of [['lab-fields.js','lab/fields.js'],['lab-store.js','lab/store.js'],['lab-setup.js','lab/setup.js'],['screens.js','screens.js'],['title.js','title/title.js'],['lab-bench.js','lab/bench.js'],['lab.js','lab/lab.js']])scripts[f]=read(s);
for(const [f,s] of Object.entries(scripts))write('dist/'+f,s);
for(const [f,s] of Object.entries(pages))write(`dist/process/${f}.html`,s);
write('dist/style.css',gameCss);write('dist/index.html',index);
fs.mkdirSync(at('dist/assets'),{recursive:true});
const images=['atlas','workshop'];
for(const f of images)fs.copyFileSync(at('src/assets',f+'.webp'),at('dist/assets',f+'.webp'));

// 3) 파일 하나짜리: 그림과 공정 페이지를 모두 안에 넣는다.
const inline=s=>s.replaceAll('</script','<\\/script');
let style=gameCss;
for(const f of images)style=style.replaceAll(`assets/${f}.webp`,'data:image/webp;base64,'+fs.readFileSync(at('src/assets',f+'.webp')).toString('base64'));
let html=index.replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+style+'</style>');
for(const [f,s] of Object.entries(scripts))html=html.replace(`<script src="${f}"></script>`,()=>(f==='craft-flow.js'?'<script>window.MF_PROCESS_PAGES='+inline(JSON.stringify(pages))+'</script>\n':'')+'<script>'+inline(s)+'</script>');
if(/(src|href)="(?!data:)[^"]+\.(js|css)"/.test(html.replace(/<script>[\s\S]*?<\/script>/g,'')))throw new Error('안에 넣지 못한 파일이 남음');
write(`dist-single/Mythic_Forge_Workshop_V${VERSION}.html`,html);
console.log('완료: 공정 '+Object.keys(pages).join(', '));
