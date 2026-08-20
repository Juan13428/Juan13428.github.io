// data/*.json → data/data-fallback.js 재생성. file:// 로 열었을 때(fetch 불가) 쓰는 폴백.
// 사용법: node scripts/sync-fallback.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, '..', 'data');

const categories = JSON.parse(readFileSync(join(dataDir, 'categories.json'), 'utf-8'));
const features = JSON.parse(readFileSync(join(dataDir, 'features.json'), 'utf-8'));

const out = `// ⚠ 자동 생성 파일. 직접 편집하지 말 것.
// data/categories.json, data/features.json 을 수정한 뒤 node scripts/sync-fallback.mjs 로 재생성한다.
window.__DATA_FALLBACK__ = {
  categories: ${JSON.stringify(categories, null, 2)},
  features: ${JSON.stringify(features, null, 2)}
};
`;

writeFileSync(join(dataDir, 'data-fallback.js'), out, 'utf-8');
console.log('data/data-fallback.js 갱신 완료 (categories:', categories.length, ', features:', features.length, ')');
