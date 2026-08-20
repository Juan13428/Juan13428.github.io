// upload.js v1.0.0 — 이미지 반자동 첨부: 파일명 규칙 · JSON 생성 · 다운로드 트리거 (순수 로직 + DOM 트리거)

function slugify(str) {
  const s = (str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return s || 'image';
}

function padNum(n) {
  return String(n).padStart(2, '0');
}

function extOf(filename) {
  const m = /\.([a-zA-Z0-9]+)$/.exec(filename || '');
  return (m ? m[1] : 'png').toLowerCase();
}

function uploadFileName(item, position) {
  return `${padNum(position)}-${slugify(item.slug)}.${extOf(item.file.name)}`;
}

function uploadFilePath(featureId, item, position) {
  return `assets/images/${featureId}/${uploadFileName(item, position)}`;
}

function buildUploadJson(featureId, items, existingCount) {
  const arr = items.map((item, i) => ({
    file: uploadFilePath(featureId, item, existingCount + i + 1),
    caption: item.caption || '',
  }));
  return JSON.stringify(arr, null, 2);
}

function triggerFileDownload(file, filename) {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
