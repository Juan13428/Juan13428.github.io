// view-list.js v1.0.0 — 카테고리 사이드바 · 기능 카드 그리드

function renderCategoryList() {
  const el = document.getElementById('category-list');
  const allActive = U.activeCategoryIds.size === 0;

  const allChip = `
    <button class="cat-chip ${allActive ? 'active' : ''}" data-action="cat-all">
      전체 <span class="cat-count">${S.features.length}</span>
    </button>`;

  const chips = S.categories
    .map((c) => {
      const active = U.activeCategoryIds.has(c.id);
      const count = featureCountByCategory(c.id);
      return `
        <button class="cat-chip ${active ? 'active' : ''}" data-action="cat-toggle" data-id="${esc(c.id)}" title="${esc(c.desc)}">
          ${esc(c.name)} <span class="cat-count">${count}</span>
        </button>`;
    })
    .join('');

  el.innerHTML = allChip + chips;
}

function renderFeatureGrid() {
  const el = document.getElementById('feature-grid');
  const list = getFilteredFeatures();

  document.getElementById('result-count').textContent = `${list.length}개 기능`;

  if (list.length === 0) {
    el.innerHTML = `<div class="empty-state">일치하는 기능이 없습니다. 검색어나 카테고리 필터를 확인하세요.</div>`;
    return;
  }

  el.innerHTML = list
    .map((f) => {
      const cat = categoryById(f.categoryId);
      const selected = U.selectedFeatureId === f.id;
      return `
        <button class="feature-card ${selected ? 'selected' : ''}" data-action="select-feature" data-id="${esc(f.id)}">
          <div class="feature-card-head">
            <span class="feature-name">${esc(f.name)}</span>
            ${f.verified === false ? '<span class="badge-unverified">미검증</span>' : ''}
          </div>
          <div class="feature-cat">${esc(cat ? cat.name : f.categoryId)}</div>
          <div class="feature-desc">${esc(f.description)}</div>
          <div class="feature-tags">${(f.tags || []).map((t) => `<span class="tag">#${esc(t)}</span>`).join('')}</div>
        </button>`;
    })
    .join('');
}
