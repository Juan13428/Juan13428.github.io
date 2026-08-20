// view-detail.js v1.1.0 — 선택한 기능의 상세 패널 · 이미지 갤러리 · 라이트박스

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
