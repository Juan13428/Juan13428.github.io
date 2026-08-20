// app.js v1.2.0 — 진입점: 렌더 오케스트레이션 · 이벤트 바인딩 · 라이트박스 · 반자동 업로드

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
    clearPendingUploads();
    render();
  },
  closeDetail() {
    U.selectedFeatureId = null;
    U.lightboxIndex = null;
    clearPendingUploads();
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

  addUploadFiles(fileList) {
    Array.from(fileList || [])
      .filter((file) => file.type.startsWith('image/'))
      .forEach((file) => {
        const base = file.name.replace(/\.[^.]+$/, '');
        U.pendingUploads.push({
          uid: `u${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          objectUrl: URL.createObjectURL(file),
          caption: '',
          slug: slugify(base),
        });
      });
    render();
  },
  removeUpload(uid) {
    const item = U.pendingUploads.find((u) => u.uid === uid);
    if (item) URL.revokeObjectURL(item.objectUrl);
    U.pendingUploads = U.pendingUploads.filter((u) => u.uid !== uid);
    render();
  },
  updateUploadField(uid, field, value) {
    const item = U.pendingUploads.find((u) => u.uid === uid);
    if (item) item[field] = value;
    render();
  },
  downloadUpload(uid) {
    const f = featureById(U.selectedFeatureId);
    const i = U.pendingUploads.findIndex((u) => u.uid === uid);
    if (!f || i === -1) return;
    const item = U.pendingUploads[i];
    const position = (f.images || []).length + i + 1;
    triggerFileDownload(item.file, uploadFileName(item, position));
  },
  downloadAllUploads() {
    const f = featureById(U.selectedFeatureId);
    if (!f) return;
    const existingCount = (f.images || []).length;
    U.pendingUploads.forEach((item, i) => {
      setTimeout(() => triggerFileDownload(item.file, uploadFileName(item, existingCount + i + 1)), i * 200);
    });
  },
  copyUploadJson(btn) {
    const f = featureById(U.selectedFeatureId);
    if (!f || !U.pendingUploads.length) return;
    const json = buildUploadJson(f.id, U.pendingUploads, (f.images || []).length);
    navigator.clipboard.writeText(json).then(() => {
      if (!btn) return;
      const original = btn.textContent;
      btn.textContent = '복사됨!';
      setTimeout(() => { btn.textContent = original; }, 1500);
    });
  },
};

function clearPendingUploads() {
  U.pendingUploads.forEach((item) => URL.revokeObjectURL(item.objectUrl));
  U.pendingUploads = [];
}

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
    else if (action === 'upload-remove') App.removeUpload(btn.dataset.uid);
    else if (action === 'upload-download-one') App.downloadUpload(btn.dataset.uid);
    else if (action === 'upload-download-all') App.downloadAllUploads();
    else if (action === 'upload-copy-json') App.copyUploadJson(btn);
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'upload-input') {
      App.addUploadFiles(e.target.files);
      return;
    }
    if (e.target.classList.contains('upload-caption')) {
      App.updateUploadField(e.target.dataset.uid, 'caption', e.target.value);
    } else if (e.target.classList.contains('upload-slug')) {
      App.updateUploadField(e.target.dataset.uid, 'slug', e.target.value);
    }
  });

  document.addEventListener('dragover', (e) => {
    if (e.target.closest('#upload-dropzone')) e.preventDefault();
  });

  document.addEventListener('drop', (e) => {
    if (!e.target.closest('#upload-dropzone')) return;
    e.preventDefault();
    App.addUploadFiles(e.dataTransfer.files);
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
