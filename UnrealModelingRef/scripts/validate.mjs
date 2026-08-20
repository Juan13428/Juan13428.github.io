// 데이터 무결성 검사: id 중복, categoryId 참조 무결성, 필수 필드 누락, 이미지 파일 존재 여부.
// 사용법: node scripts/validate.mjs
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, '..');
const dataDir = join(projectRoot, 'data');

const categories = JSON.parse(readFileSync(join(dataDir, 'categories.json'), 'utf-8'));
const features = JSON.parse(readFileSync(join(dataDir, 'features.json'), 'utf-8'));

let errors = 0;
const warn = (msg) => { console.error('⛔', msg); errors++; };

const catIds = new Set();
for (const c of categories) {
  if (!c.id || !c.name) warn(`카테고리 필드 누락: ${JSON.stringify(c)}`);
  if (catIds.has(c.id)) warn(`카테고리 id 중복: ${c.id}`);
  catIds.add(c.id);
}

const featIds = new Set();
for (const f of features) {
  if (!f.id || !f.name || !f.categoryId) warn(`기능 필드 누락: ${JSON.stringify(f)}`);
  if (featIds.has(f.id)) warn(`기능 id 중복: ${f.id}`);
  featIds.add(f.id);
  if (!catIds.has(f.categoryId)) warn(`기능 "${f.id}" 이 존재하지 않는 categoryId 참조: ${f.categoryId}`);
  for (const img of f.images || []) {
    if (!img.file) { warn(`기능 "${f.id}" 의 이미지 항목에 file 필드 누락: ${JSON.stringify(img)}`); continue; }
    if (!existsSync(join(projectRoot, img.file))) {
      warn(`기능 "${f.id}" 이 존재하지 않는 이미지 파일 참조: ${img.file}`);
    }
  }
}

const unverified = features.filter(f => f.verified === false).length;
const totalImages = features.reduce((sum, f) => sum + (f.images ? f.images.length : 0), 0);
console.log(`카테고리 ${categories.length}개, 기능 ${features.length}개 (미검증 ${unverified}개), 이미지 ${totalImages}장`);

if (errors > 0) {
  console.error(`\n검증 실패: 오류 ${errors}건`);
  process.exit(1);
} else {
  console.log('검증 통과.');
}
