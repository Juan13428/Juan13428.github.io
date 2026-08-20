// app.js v1.1.0 — 진입점: 렌더 오케스트레이션 · 이벤트 바인딩 · 라이트박스

function render() {
  renderCategoryList();
  renderFeatureGrid();
  renderDetail();
  renderLightbox();
}

const App = {
  setQuery(q) {
    U.query = q;
    render();
  },
  toggleCategory(id) {
    if (U.activeCategoryIds.has(id)) U.activeCategoryIds.delete(id);
    else U.activeCategoryIds.add(id);
    render();
  },
  clearCategories() {
    U.activeCategoryIds.clear();
    render();
  },
  selectFeature(id) {
    U.selectedFeatureId = id;
    U.lightboxIndex = null;
    render();
  },
  closeDetail() {
    U.selectedFeatureId = null;
    U.lightboxIndex = null;
    render();
  },
  openLightbox(index) {
    U.lightboxIndex = Number(index);
    render();
  },
  closeLightbox() {
    U.lightboxIndex = null;
    render();
  },
  lightboxStep(delta) {
    const f = featureById(U.selectedFeatureId);
    const count = f ? (f.images || []).length : 0;
    if (!count) return;
    U.lightboxIndex = (U.lightboxIndex + delta + count) % count;
    render();
  },
};

function bindEvents() {
  document.getElementById('search-input').addEventListener('input', (e) => {
    App.setQuery(e.target.value);
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    if (action === 'cat-toggle') App.toggleCategory(id);
    else if (action === 'cat-all') App.clearCategories();
    else if (action === 'select-feature') App.selectFeature(id);
    else if (action === 'close-detail') App.closeDetail();
    else if (action === 'open-lightbox') App.openLightbox(btn.dataset.index);
    else if (action === 'close-lightbox') App.closeLightbox();
    else if (action === 'lightbox-prev') App.lightboxStep(-1);
    else if (action === 'lightbox-next') App.lightboxStep(1);
  });

  document.addEventListener('keydown', (e) => {
    if (U.lightboxIndex !== null && U.lightboxIndex !== undefined) {
      if (e.key === 'Escape') App.closeLightbox();
      else if (e.key === 'ArrowLeft') App.lightboxStep(-1);
      else if (e.key === 'ArrowRight') App.lightboxStep(1);
      return;
    }
    if (e.key === 'Escape') App.closeDetail();
  });
}

async function init() {
  document.getElementById('app-version').textContent = `v${APP_VERSION}`;
  await loadData();
  bindEvents();
  render();
}

init();
