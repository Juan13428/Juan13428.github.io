// state.js v1.2.0 — 전역 상태 · 데이터 로드
const APP_VERSION = '1.2.0';

// S: 로드된 데이터, U: UI 상태(검색어, 활성 카테고리, 선택 기능, 라이트박스 인덱스, 대기 중인 업로드)
const S = { categories: [], features: [] };
const U = {
  query: '',
  activeCategoryIds: new Set(),
  selectedFeatureId: null,
  lightboxIndex: null,
  pendingUploads: [], // [{ uid, file, objectUrl, caption, slug }] — 현재 선택된 기능에만 유효
};

async function loadData() {
  try {
    const [catRes, featRes] = await Promise.all([
      fetch('data/categories.json'),
      fetch('data/features.json'),
    ]);
    if (!catRes.ok || !featRes.ok) throw new Error('fetch failed');
    S.categories = await catRes.json();
    S.features = await featRes.json();
  } catch (e) {
    // file:// 로 열었거나 fetch가 막힌 경우 폴백 데이터 사용
    if (window.__DATA_FALLBACK__) {
      S.categories = window.__DATA_FALLBACK__.categories;
      S.features = window.__DATA_FALLBACK__.features;
    } else {
      console.error('데이터 로드 실패:', e);
    }
  }
}

function categoryById(id) {
  return S.categories.find((c) => c.id === id);
}

function featureById(id) {
  return S.features.find((f) => f.id === id);
}

function featureCountByCategory(categoryId) {
  return S.features.filter((f) => f.categoryId === categoryId).length;
}

function esc(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}
