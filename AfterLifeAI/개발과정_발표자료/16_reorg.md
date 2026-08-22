# 폴더 구조 재정비
### 2026-08-22 · 통합 리팩터

**🎯 평가 포인트** · 완성도(8개 산출물을 저화질·미완 상태로 흩어두지 않고, 공통 규칙과 배포 구조로 수렴시켜 "완성된 제출물" 형태를 갖춤)

프로토타입이 8개로 늘어나며 흩어져 있던 결과물을 한 저장소·구조로 통합.

- `TteokbokkiSNS`, `InstoryPlanner`를 별도 위치에서 `AfterLifeAI/` 하위로 이동
- 루트에 있던 최초 프로토타입(`index.html`)을 `AfterLifeAI/reply-synthesis/`로 분리 — 프로젝트 진입점과 개별 프로토타입을 명확히 구분
- 모든 프로토타입이 `CLAUDE.md` 규칙(HTML/CSS/JS 파일 분리, 버전 주석, `archive/`에 원본 보존)을 공통 적용받는 구조로 정리
- README를 카테고리별(기획 문서 / AfterLifeAI / 에디터·제작 툴 / 레퍼런스)로 재편해 8개 프로토타입을 시간 순으로 링크

## 최종 구조
```
AfterLifeAI/
├── reply-synthesis/        (06-28)
├── TteokbokkiSNS/           (07-22)
├── InstoryPlanner/          (07-26)
├── tutorial/                (08-03)
├── mom-dialogue/            (08-04)
├── three-weeks-reply/       (08-04)
├── sister-mediation/        (08-04)
└── random-feed-simulator/   (08-17)
```

---

> 발표 노트
> - 이 재정비는 새 기능 추가가 아니라 **8주간 쌓인 프로토타입을 하나의 일관된 프로젝트로 수렴**시키는 작업이었다는 점을 강조 — "발산(프로토타이핑) → 수렴(구조화)"의 전형적인 개발 곡선.
