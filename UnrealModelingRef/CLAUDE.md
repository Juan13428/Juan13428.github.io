# Unreal Modeling Reference — Claude 규칙

언리얼 엔진 모델링 관련 기능(Modeling Mode, Geometry Script, 스태틱 메시 에디터 등)을
카테고리별로 정리하고 검색으로 빠르게 찾아보는 레퍼런스 카탈로그.

배포 URL: https://juan13428.github.io/UnrealModelingRef/index.html

## 폴더 구조

```
UnrealModelingRef/
├── CLAUDE.md                  ← Claude 규칙 파일 (이 파일)
├── index.html                 ← 진입점 HTML (마크업 전용)
├── assets/
│   ├── css/
│   │   └── style.css          ← 스타일 전용
│   └── js/
│       ├── state.js           ← 전역 상태 · 데이터 로드 · esc()
│       ├── search.js          ← 검색/필터 순수 함수
│       ├── view-list.js       ← 카테고리 사이드바 · 기능 카드 그리드
│       ├── upload.js          ← 이미지 반자동 첨부: 파일명 규칙 · JSON 생성 · 다운로드 트리거
│       ├── view-detail.js     ← 기능 상세 패널 · 이미지 갤러리 · 라이트박스 · 업로드 UI
│       └── app.js             ← 진입점: App 액션 객체 · render() · 초기화
├── data/
│   ├── categories.json        ← 카테고리 목록 (여기를 수정한다)
│   ├── features.json          ← 기능 원본 데이터 (여기를 수정한다)
│   └── data-fallback.js       ← ⚠ 자동 생성. file:// 실행용 폴백
├── assets/images/
│   └── <featureId>/           ← 기능별 이미지 폴더 (아래 "이미지 첨부" 참고)
└── scripts/
    ├── sync-fallback.mjs      ← categories.json/features.json → data-fallback.js 재생성
    └── validate.mjs           ← 데이터 무결성 검사 (id 중복, categoryId 참조, 이미지 파일 존재)
```

## 데이터 출처에 대한 중요 참고

`data/features.json`의 초기 콘텐츠는 **Claude의 일반 지식을 기반으로 작성한 초안**이며,
실제 언리얼 엔진 화면을 보고 검증한 것이 아니다. 각 기능 레코드에는 `"verified": false`가
붙어 있고, UI에도 "미검증" 배지가 표시된다. 실제 엔진에서 확인 후 맞으면 `verified: true`로
바꾸고, 틀렸거나 버전이 다르면 `description`/`ueVersion`을 수정할 것.
**이 데이터를 정답으로 취급해 다른 작업에 인용하지 말 것.**

## 코딩 규칙

### 0. 데이터 변경 후 반드시 실행할 것
```bash
node scripts/validate.mjs         # 항상 (id 중복·참조 무결성 검사)
node scripts/sync-fallback.mjs    # categories.json / features.json을 고쳤다면
```

### 1. 파일 분리
- HTML, CSS, JavaScript는 반드시 별도 파일로 유지한다. 인라인 `<style>`/`<script>` 금지.
- 기본 데이터는 `data/categories.json`, `data/features.json`만 수정하고,
  `node scripts/sync-fallback.mjs`를 실행한다. `data/data-fallback.js`는 자동 생성물이므로
  직접 편집하지 말 것 (`file://` 실행용 폴백).
- **로드 순서를 지킨다**: `data-fallback.js → state.js → search.js → upload.js → view-*.js → app.js`.

### 2. 데이터 스키마

`data/categories.json`:
```json
{ "id": "polyedit", "name": "폴리곤 편집 (PolyEdit)", "desc": "카테고리 설명" }
```

`data/features.json`:
```json
{
  "id": "poly_bevel",
  "categoryId": "polyedit",
  "name": "Bevel",
  "description": "기능 설명",
  "tags": ["bevel", "챔퍼"],
  "ueVersion": "5.0+",
  "verified": false,
  "images": [
    { "file": "assets/images/poly_bevel/01-before-after.png", "caption": "베벨 적용 전/후 비교" }
  ]
}
```
- `id`는 카테고리·기능 각각 전역에서 유일해야 한다 (`scripts/validate.mjs`가 검사).
- `categoryId`는 `categories.json`에 존재하는 id를 참조해야 한다.
- 새 카테고리를 추가하면 `categories.json`에 먼저 추가한 뒤 `features.json`에서 참조한다.
- `images`는 없으면 빈 배열 `[]`로 둔다 (상세 패널에서 갤러리 섹션 자체가 생략된다).

### 2-1. 이미지 첨부 (사용법 · 결과 예시 스크린샷)
- 폴더: 기능 하나당 `assets/images/<featureId>/`에 모은다. 예: `assets/images/poly_bevel/`.
- 파일명: `NN-짧은설명.확장자` 형식 (두 자리 순번 + 하이픈 + 설명, 공백 없이).
  예) `01-before.png`, `02-after.png`, `03-toolbar-location.png`
  설명은 "무엇을 보여주는 이미지인지"를 짧게 담는다 (사용법/결과/전후비교/툴바 위치 등).
- `features.json`의 해당 기능 `images` 배열에 `{ "file": "assets/images/<featureId>/<파일명>", "caption": "짧은 설명" }`을
  이미지 개수만큼 추가한다. `caption`은 상세 패널과 라이트박스에 그대로 표시된다.
- 이미지를 추가/삭제한 뒤에는 `node scripts/validate.mjs`를 실행해 참조가 실제 파일과
  일치하는지 확인한다 (존재하지 않는 파일을 참조하면 ⛔ 오류로 잡힌다).
- UI: 상세 패널에 썸네일 그리드로 표시되고, 클릭하면 라이트박스(전체화면 확대 보기)가 열린다.
  이미지가 여러 장이면 라이트박스에서 ‹ › 버튼 또는 방향키(←/→)로 넘기고, Esc로 닫는다.

### 2-2. 웹페이지에서 이미지 준비 (반자동 업로드 UI)
정적 사이트라 브라우저에서 올린 파일이 서버에 자동 저장되지는 않는다. 대신 상세 패널
하단 "이미지 추가 (반자동)" 영역이 **파일명 정리 + JSON 생성까지만** 대신해주고,
폴더에 넣는 것과 `features.json`에 붙여넣는 것은 사용자가 마지막으로 손으로 한다.

1. 상세 패널을 열고 이미지를 드롭존에 끌어놓거나 클릭해서 선택한다 (`assets/js/upload.js`,
   `renderUploadSection()` in `view-detail.js`).
2. 각 이미지마다 "설명(캡션)"과 "파일명 키워드(영문)"를 입력한다. 파일명은
   `NN-<키워드>.<확장자>`로 자동 계산되어 미리보기에 표시된다 (`uploadFileName()`).
   순번(`NN`)은 그 기능에 이미 등록된 `images.length` 다음부터 이어진다.
3. "전체 다운로드"를 누르면 각 파일이 계산된 파일명 그대로 다운로드된다
   (`triggerFileDownload()` — 실제 파일을 서버에 올리는 게 아니라 브라우저 다운로드일 뿐이다).
4. "JSON 복사"로 `features.json`의 `images` 배열에 붙여넣을 JSON을 클립보드에 복사한다
   (`buildUploadJson()`).
5. 사용자가 다운로드된 파일을 `assets/images/<featureId>/`에 옮기고, JSON을
   `data/features.json`의 해당 기능에 붙여넣은 뒤 `node scripts/validate.mjs`로 확인한다.

- `U.pendingUploads`는 순전히 브라우저 메모리 상태(새로고침하면 사라짐)이며, 기능을
  바꾸거나 상세 패널을 닫으면 `clearPendingUploads()`가 정리한다(`URL.revokeObjectURL` 포함).
  이 상태를 `S`(저장 데이터)에 섞지 말 것 — 아직 커밋되지 않은 준비 중 항목이다.
- File System Access API(`showDirectoryPicker` 등)로 폴더에 직접 쓰는 방식은 Chrome/Edge
  전용이라 채택하지 않았다. 지금 방식은 모든 브라우저에서 동작한다.

### 3. 출력 이스케이프
- 템플릿 문자열로 HTML을 만들기 때문에 데이터를 삽입할 때는 항상 `esc()`(state.js)를 거친다.
- 사용자 입력(검색창)은 `value` 바인딩으로만 다루고 HTML로 삽입하지 않는다.

### 4. 렌더링 구조
- `render()`(app.js)가 카테고리 목록·기능 그리드·상세 패널을 전부 다시 그린다.
- 상태(`U`)를 바꾸는 `App.*` 액션은 끝에서 항상 `render()`를 호출한다.
- 검색은 `input` 이벤트로 즉시 반영 (별도 디바운스 없음, 데이터가 적어 불필요).

### 5. 저장소 제약
- localStorage/sessionStorage 사용 금지 (정적 카탈로그이므로 저장 상태 자체가 없음).
- 외부 의존성 없음 (CDN 라이브러리 미사용). 데이터 규모가 커져 검색 성능이 문제되면
  그때 Fuse.js 등 도입을 검토한다.

### 6. 네이밍
- CSS 클래스: `kebab-case`
- JS 변수·함수: `camelCase`
- 전역 상태 객체: `S`(로드된 데이터) / `U`(UI 상태: 검색어, 활성 카테고리, 선택 기능)

### 7. 버전 관리
- 파일 상단 버전 주석 (`MAJOR.MINOR.PATCH`). 기능 추가/변경 시 `state.js`의 `APP_VERSION`과
  수정한 파일의 버전 주석을 함께 갱신한다.

## 로컬 실행

`data/*.json`을 `fetch`로 읽으므로 HTTP 서버로 여는 것을 권장한다. (다른 프로젝트의
`scripts/server.ps1`을 재사용하거나 `npx serve` 등을 사용) `file://`로 직접 열면
`data/data-fallback.js` 폴백이 자동으로 쓰인다.
