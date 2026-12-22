// node publish.mjs — 게임과 미니게임 실험실을 빌드해서 웹에 공개되는 자리(mythic-forge/, mythic-forge/lab/)에 복사한다.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const here=import.meta.dirname, site=path.resolve(here,'..');
const run=(...p)=>execFileSync(process.execPath,[path.join(here,...p)],{stdio:'inherit'});
run('game','build.mjs');
run('minigames','src','build.mjs');
fs.cpSync(path.join(here,'game','dist'),site,{recursive:true});
fs.cpSync(path.join(here,'game','dist-single'),path.join(site,'releases'),{recursive:true});
fs.cpSync(path.join(here,'minigames','dist'),path.join(site,'lab'),{recursive:true});
console.log('공개 폴더에 복사 완료');
