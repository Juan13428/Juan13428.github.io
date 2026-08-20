// search.js v1.0.0 — 검색·필터 로직 (순수 함수, DOM 접근 없음)

function normalize(str) {
  return (str || '').toLowerCase().trim();
}

function matchesQuery(feature, query) {
  const q = normalize(query);
  if (!q) return true;
  if (normalize(feature.name).includes(q)) return true;
  if (normalize(feature.description).includes(q)) return true;
  if ((feature.tags || []).some((t) => normalize(t).includes(q))) return true;
  return false;
}

function matchesActiveCategories(feature, activeCategoryIds) {
  if (!activeCategoryIds || activeCategoryIds.size === 0) return true;
  return activeCategoryIds.has(feature.categoryId);
}

function getFilteredFeatures() {
  return S.features.filter(
    (f) => matchesQuery(f, U.query) && matchesActiveCategories(f, U.activeCategoryIds)
  );
}
