// view-detail.js v1.2.0 — 선택한 기능의 상세 패널 · 이미지 갤러리 · 라이트박스 · 반자동 업로드

function renderDetail() {
  const el = document.getElementById('detail-panel');
  const f = U.selectedFeatureId ? featureById(U.selectedFeatureId) : null;

  if (!f) {
    el.classList.remove('open');
    el.innerHTML = '';
    return;
  }

  const cat = categoryById(f.categoryId);
  const images = f.images || [];

  el.classList.add('open');
  el.innerHTML = `
    <button class="detail-close" data-action="close-detail" aria-label="닫기">✕</button>
    <div class="detail-cat">${esc(cat ? cat.name : f.categoryId)}</div>
    <h2 class="detail-title">${esc(f.name)}</h2>
    ${f.verified === false ? '<div class="badge-unverified detail-badge">⚠ 일반 지식 기반 초안 — 실제 엔진에서 검증 필요</div>' : '<div class="badge-verified detail-badge">✓ 검증됨</div>'}
    <p class="detail-desc">${esc(f.description)}</p>
    <div class="detail-meta">
      <div><span class="meta-label">엔진 버전</span> ${esc(f.ueVersion || '미상')}</div>
      <div><span class="meta-label">ID</span> <code>${esc(f.id)}</code></div>
    </div>
    <div class="detail-tags">${(f.tags || []).map((t) => `<span class="tag">#${esc(t)}</span>`).join('')}</div>
    ${renderGallerySection(images)}
    ${renderUploadSection(f)}
  `;
}

function renderGallerySection(images) {
  if (!images.length) return '';
  return `
    <div class="detail-gallery-head">이미지 (${images.length})</div>
    <div class="detail-gallery">
      ${images
        .map(
          (img, i) => `
        <button class="gallery-thumb" data-action="open-lightbox" data-index="${i}">
          <img src="${esc(img.file)}" alt="${esc(img.caption || '')}" loading="lazy">
        </button>`
        )
        .join('')}
    </div>
  `;
}

function renderUploadSection(f) {
  const existingCount = (f.images || []).length;
  const items = U.pendingUploads;

  const rows = items
    .map((item, i) => {
      const position = existingCount + i + 1;
      const filePath = uploadFilePath(f.id, item, position);
      return `
        <div class="upload-item">
          <img class="upload-thumb" src="${item.objectUrl}" alt="">
          <div class="upload-fields">
            <input type="text" class="upload-caption" data-uid="${item.uid}" placeholder="설명 (예: 베벨 적용 전/후)" value="${esc(item.caption)}">
            <input type="text" class="upload-slug" data-uid="${item.uid}" placeholder="파일명 키워드 (영문, 예: before-after)" value="${esc(item.slug)}">
            <div class="upload-filename-preview"><code>${esc(filePath)}</code></div>
          </div>
          <div class="upload-item-actions">
            <button data-action="upload-download-one" data-uid="${item.uid}">↓ 다운로드</button>
            <button class="upload-remove-btn" data-action="upload-remove" data-uid="${item.uid}" aria-label="삭제">✕</button>
          </div>
        </div>`;
    })
    .join('');

  const jsonBlock = items.length
    ? `
    <div class="upload-json-head">features.json 의 "images" 배열에 붙여넣을 JSON</div>
    <textarea class="upload-json-output" readonly rows="${Math.min(items.length * 3 + 1, 12)}">${esc(buildUploadJson(f.id, items, existingCount))}</textarea>
    <div class="upload-actions-row">
      <button class="btn-primary" data-action="upload-download-all">전체 다운로드</button>
      <button data-action="upload-copy-json">JSON 복사</button>
    </div>
    <div class="upload-hint">
      1) 다운로드된 파일을 <code>assets/images/${esc(f.id)}/</code> 폴더에 넣기
      → 2) 위 JSON을 복사해 <code>data/features.json</code>의 "${esc(f.id)}" 기능 <code>images</code> 배열에 붙여넣기
      → 3) <code>node scripts/validate.mjs</code> 실행
    </div>`
    : '';

  return `
    <div class="detail-gallery-head">이미지 추가 (반자동)</div>
    <label class="upload-dropzone" id="upload-dropzone">
      이미지를 여기로 끌어놓거나 클릭해서 선택하세요
      <input type="file" id="upload-input" accept="image/*" multiple hidden>
    </label>
    ${rows}
    ${jsonBlock}
  `;
}

function renderLightbox() {
  const el = document.getElementById('lightbox');
  const f = U.selectedFeatureId ? featureById(U.selectedFeatureId) : null;
  const images = f ? f.images || [] : [];
  const idx = U.lightboxIndex;

  if (idx === null || idx === undefined || !images[idx]) {
    el.classList.remove('open');
    el.innerHTML = '';
    return;
  }

  const img = images[idx];
  el.classList.add('open');
  el.innerHTML = `
    <button class="lightbox-close" data-action="close-lightbox" aria-label="닫기">✕</button>
    ${images.length > 1 ? '<button class="lightbox-nav prev" data-action="lightbox-prev" aria-label="이전">‹</button>' : ''}
    <img class="lightbox-img" src="${esc(img.file)}" alt="${esc(img.caption || '')}">
    ${images.length > 1 ? '<button class="lightbox-nav next" data-action="lightbox-next" aria-label="다음">›</button>' : ''}
    <div class="lightbox-caption">${esc(img.caption || '')} ${images.length > 1 ? `<span class="lightbox-count">(${idx + 1}/${images.length})</span>` : ''}</div>
  `;
}
