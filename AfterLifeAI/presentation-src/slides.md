---
theme: default
title: 사후관리 AI
info: |
  ## 사후관리 AI
  프로토타입으로 보는 개발 과정 · 2026 청강 AI 크리에이티브 부스트
drawings:
  persist: false
transition: fade
category: GAME CONTENT PLANNING
subtitle: 프로토타입으로 보는 개발 과정
org: 2026 청강 AI 크리에이티브 부스트 · 노주안
---

죽은 사람을 대신해,<br>AI가 메신저 대화를 이어갑니다.

<!--
발표 노트
- 부제는 실제 기획서 표지 문구("슬픔을 대신 짊어지는 AI")를 그대로 사용.
- 이 발표는 "완성된 게임 소개"가 아니라 HTML 프로토타입을 하나씩 만들어가며 검증한 개발 과정을 시간 순으로 보여주는 것이 목적임을 먼저 밝힌다.
-->

---
layout: two-cols
label: INTRO
section: 사후관리 AI
---

# 프로젝트 한 줄 소개

::left::

**죽은 사람을 대신하는 AI가 되어 메신저 대화를 이어가는 <br>스토리 중심 게임**

- 플레이어는 AI가 되어 고인의 대화·사진·일정·관계 데이터를 분석해 주변인에게 자연스럽게 답장을 보낸다.

<div class="ds-callout ds-callout--warn mt-6">⚠️ AI라는 사실이 드러나면 모든 것이 끝난다.</div>

::right::

<Card title="핵심 주제" soft>

> **"AI는 도움을 줄 수 있지만 대체할 수는 없다."**

다이너마이트처럼, 좋은 의도로 개발되었으나 사용 방식에 따라 다른 얼굴을 갖는 기술을 보여주고자 함. 여러 챕터에 걸쳐 AI의 여러 이면을 보여주며 핵심 주제를 생각해보는 경험을 전달.

</Card>

<!--
발표 노트
- "게임 컨셉.md"에 명시된 핵심 주제를 그대로 인용. 이후 모든 프로토타입이 이 주제를 검증하기 위한 실험이었다는 흐름으로 이어간다.
-->

---
layout: two-cols
label: WORLDVIEW
section: 사후관리 AI
---

# 세계관 · 등장인물

::left::

### 세계관
개인주의가 극단화되어 사람과 사람이 직접 마주하는 시간이 크게 줄어든 가까운 미래. 사람 사이의 빈자리는 점차 AI가 대신하기 시작했고, 그 흐름 속에서 탄생한 서비스가 **사후관리 AI**.

<div class="ds-callout mt-6">모든 주변인은 박지훈의 죽음을 모른다.</div>

::right::

| 인물 | 관계 | 상태 |
|---|---|---|
| **박지훈** | 고인·첫 사용자 | <span class="ds-tag">구현됨</span> |
| **여동생(지원)** | 가족 | <span class="ds-tag">구현됨</span> |
| 어머니 | 부모 | <span class="ds-tag ds-tag--muted">개발 예정</span> |
| 아버지 | 부모 | <span class="ds-tag ds-tag--muted">개발 예정</span> |
| 윤가은 | 연인 | <span class="ds-tag ds-tag--muted">개발 예정</span> |

<div class="text-caption mt-3">※ 아버지·어머니·윤가은 관련 콘텐츠는 개발 시간상 아직 제작하지 못했습니다.</div>

<!--
발표 노트
- 박지훈(고인)과 여동생(지원)은 이후 프로토타입에 실제 시나리오로 구현됨. 어머니·아버지·윤가은은 세계관·기획 단계에는 존재하지만, 8개월 개발 기간 안에 실제 콘텐츠로는 만들지 못한 부분 — 정직하게 밝히고 다음 단계로 넘긴다.
-->

---
layout: three-cols
label: CORE EXPERIENCE
section: 사후관리 AI
---

# 핵심 경험 3가지

::col1::

<Card icon="👁️" title="들키지 않는 긴장감">

주변인들은 박지훈이 죽었다는 사실도, AI가 대신 답장하고 있다는 사실도 모른다. 플레이어는 끝까지 정체를 숨겨야 한다.

</Card>

::col2::

<Card icon="🔍" title="추론하는 재미">

답장을 보내려면 박지훈의 데이터를 조사해야 한다. SNS 게시물·캡션·텍스트 속 단서를 직접 수집·드래그·조합한다.

</Card>

::col3::

<Card icon="💔" title="점점 커지는 죄책감">

박지훈을 이해할수록 답장은 자연스러워진다. 하지만 "나는 지금 죽은 사람을 대신 살아가고 있다"는 감각이 깊어진다.

</Card>

<!--
발표 노트
- 이 3가지 경험이 각각 어떤 프로토타입으로 구현·검증됐는지 이후 슬라이드에서 짚어준다.
  - 긴장감 → 의심 수치 시스템 (튜토리얼 시나리오 프로토타입)
  - 추론 재미 → 단서 드래그·하이라이트 (튜토리얼, Instory Planner)
  - 답장 작성의 딜레마 → 확률 기반 답장 합성 (reply-synthesis)
-->

---
layout: default
label: GAMEPLAY LOOP
section: 사후관리 AI
---

# 게임 진행 흐름

**메시지 수신 → 정보 수집 + 기능 해금 → 답장 작성 → 상대 반응** (다음 대화로 순환)

<ProcessFlow class="mt-6" :steps="[
  { title: '메시지 수신', desc: '메신저 채팅 UI로 주변인의 메시지 확인' },
  { title: '정보 수집', desc: '대화 습관·게시글·팔로우 계정 조사', active: true },
  { title: 'AI 기능 해금', desc: '정보량에 따라 피싱메일·합성사진·딥보이스 해금' },
  { title: '답장 작성', desc: '조사한 근거로 자연스러운 답장을 완성해 전송' },
]" />

<div class="ds-callout mt-6">들키지 않기 위해 플레이어는 스스로 고인의 삶 속으로 점점 더 파고들게 됩니다.</div>

<!--
발표 노트
- ④ 답장 작성의 "확률 기반 선택지" 구조가 최초 프로토타입(reply-synthesis, 6/28)의 핵심 메커닉이었다는 점으로 다음 섹션(개발 타임라인)에 연결한다.
-->

---
layout: default
label: DEVELOPMENT TIMELINE
section: 사후관리 AI
---

# 개발 타임라인 한눈에 보기

프로토타입은 "기획서 → 검증용 HTML" 순서가 아니라, **아이디어가 생길 때마다 독립된 HTML 시뮬레이터로 빠르게 검증**하며 누적되는 방식으로 개발됨.

| 프로토타입 | 검증 대상 |
|---|---|
| 답장 합성 프로토타입 | 확률 기반 답장 선택 UI |
| SNS 탐색 시뮬레이터 | 단서 찾기 SNS 화면 구조 |
| Instory Planner | SNS 피드·단서 콘텐츠 저작 도구 |
| 튜토리얼 시나리오 프로토타입 (4종) | 조작 학습 + 의심 수치·이중 서사 시스템 |
| 랜덤 피드 + 핵심 노출 시뮬레이터 | 피드 알고리즘(핵심 단서 노출 보장) |

<!--
발표 노트
- 6/28 → 7/22 → 7/26까지는 "UI·툴" 검증 단계, 8/3~8/17은 "0챕터 실제 시나리오" 검증 단계로 크게 두 국면으로 나눠 설명하면 흐름이 명확해진다.
-->

---
layout: two-cols
label: PROTOTYPE 01 · 2026.06.28
section: 사후관리 AI
---

# 프로토타입 ① 답장 합성 프로토타입

::left::

<div class="text-caption mb-2">AfterLifeAI/<a href="https://juan13428.github.io/AfterLifeAI/reply-synthesis/" target="_blank" rel="noopener">reply-synthesis</a></div>
<div class="ds-hook">단서를 조사하고 답장을 선택하는 재미 검증</div>

- 모바일 메신저 UI로 상대(가은)의 메시지를 받고, 빈칸에 들어갈 단어를 확률 기반 후보 중에서 선택해 답장을 완성하는 미니게임
- "AI가 확률적으로 답을 골라 사람 흉내를 낸다"는 질문을 코드로 가장 먼저 검증

::right::

<Card title="검증한 것" soft>

- 정답/오답 확률 선택지 UI가 게임으로서 재미있는가
- "빈칸 채우기" 방식이 몰입감 있는 메신저 위장극으로 느껴지는가

</Card>

<!--
발표 노트
- 원본 파일명이 "word_prediction_minigame"이었다는 점에서, 처음엔 서사보다 단어 예측 메커닉 자체의 재미를 먼저 실험했음을 알 수 있다.
- 이후 모든 0챕터 시나리오(8월)의 선택지 시스템이 이 프로토타입에서 출발한다.
-->

---
layout: two-cols
label: PROTOTYPE 02 · 2026.07.22
section: 사후관리 AI
---

# 프로토타입 ② 단서를 찾아라! SNS 탐색 시뮬레이터

::left::

<div class="text-caption mb-2">AfterLifeAI/<a href="https://juan13428.github.io/AfterLifeAI/TteokbokkiSNS/" target="_blank" rel="noopener">TteokbokkiSNS</a> (와이어프레임)</div>
<div class="ds-hook">메신저 ↔ SNS를 오가는 이중 화면 탐색 구조를 직접 설계</div>

- 프로토타입 ①의 떡볶이 답변의 근거 단서를 SNS 피드에서 직접 찾아내는 탐색 구조를 와이어프레임으로 실험
- 게시글 목록형 UI로 "정보 수집" 단계를 처음 화면으로 구현

::right::

<Card title="검증한 것" soft>

- 메신저 화면과 SNS 피드 화면을 오가며 단서를 찾는 탐색 동선이 성립하는가
- 와이어프레임 수준에서 SNS 탐색이 지루하지 않고 추리처럼 느껴지는가

</Card>

<!--
발표 노트
- ①(답장 합성)이 "답을 고르는 재미"였다면, ②는 "답의 근거를 찾는 재미"를 검증한 것 — 두 프로토타입이 합쳐져 이후 0챕터 시나리오의 뼈대가 된다.
-->

---
layout: default
label: PROTOTYPE 03 · 2026.07.26
section: 사후관리 AI
---

# 프로토타입 ③ Instory Planner

<div class="text-caption mb-2">AfterLifeAI/<a href="https://juan13428.github.io/AfterLifeAI/InstoryPlanner/" target="_blank" rel="noopener">InstoryPlanner</a> · 커밋: "몰입 곡선 시뮬레이터 수정 및 인스토리 플래너 추가"</div>
<div class="ds-hook">만들어주는 결과물을 그대로 쓰지 않고, 필요한 저작 도구를 직접 설계·제작</div>

플레이 프로토타입에서 **기획 저작 도구**로 방향을 확장한 SNS 피드 기획 툴. 프로필·게시글·댓글·해시태그를 저작하고, 단서 탐색 경로를 검증하고, 인스타그램 UI로 플레이테스트한다.

<div class="grid grid-cols-2 gap-x-8 gap-y-2 mt-4 text-sm">
<div>

**게시글 저작** — 본문·이미지 설명·좋아요·해시태그·댓글, 작성자·단서 필터

</div>
<div>

**단서 마킹 + 목표 배정** — 활성 목표에 속할 때만 드래그로 찾을 수 있는 목표 기반 잠금

</div>
<div>

**드래그 하이라이트** — 본문 드래그가 단서 문구와 겹치면 형광펜 표시

</div>
<div>

**플레이 미리보기** — 인스타그램 UI 피드 + 키보드 단축키(A/D/W/S)

</div>
</div>

<!--
발표 노트
- ②의 "SNS 탐색 와이어프레임"이 4일 만에 기획자가 단서·목표를 직접 설계하고 검증까지 하는 툴로 진화한 것 — 개발 과정에서 가장 큰 도약 지점.
- 이후 8월의 튜토리얼 시나리오들은 이 툴로 설계된 단서 구조를 기반으로 만들어짐.
-->

---
layout: default
label: PROTOTYPE 04 · 2026.08.03~04
section: 사후관리 AI
---

# 프로토타입 ④ 튜토리얼 시나리오 프로토타입 제작

<div class="text-caption mb-2">AfterLifeAI/<a href="https://juan13428.github.io/AfterLifeAI/tutorial/" target="_blank" rel="noopener">tutorial</a> · <a href="https://juan13428.github.io/AfterLifeAI/mom-dialogue/" target="_blank" rel="noopener">mom-dialogue</a> · <a href="https://juan13428.github.io/AfterLifeAI/three-weeks-reply/" target="_blank" rel="noopener">three-weeks-reply</a> · <a href="https://juan13428.github.io/AfterLifeAI/sister-mediation/" target="_blank" rel="noopener">sister-mediation</a></div>
<div class="ds-hook">조작 학습과 의심 수치·이중 서사 시스템을, 네 개의 시나리오로 하루 만에 동시에 검증</div>

게시글 찾기·하이라이트·단서 조합 같은 핵심 조작과, 의심 수치·이중 서사 같은 핵심 시스템을 플레이어가 자연스럽게 익히도록 설계한 **Ch.0 튜토리얼 시나리오** 4종. 같은 인물(지훈)의 대화가 여러 관계로 동시에 뻗어나가는 구조를 하루 만에 검증했다.

<div class="grid grid-cols-2 gap-4 mt-4">
<div>

<Card title="① 게시글 찾기·하이라이트" soft>

여동생의 부탁("좋아요 눌러줘" → "쿠폰 코드 복붙해줘" → "북마크 해뒀어")을 따라가며 게시글 찾기·드래그 하이라이트·단서 조합 답장을 자연스럽게 학습

</Card>

</div>
<div>

<Card title="② 정답 없는 선택지" soft>

엄마와의 대화에서 세 단서(몽주·불고기·놀이공원)가 셋 다 오답인 함정 시퀀스로, 의심 수치 시스템을 최초로 구현

</Card>

</div>
<div>

<Card title="③ 과도한 존댓말" soft>

연인 윤가은과의 첫 대화 — 데이터 부족으로 극도로 어색한 존댓말 답장을 보내며 위화감 유발, "삐친 것"으로 오해받는 서사가 시작됨

</Card>

</div>
<div>

<Card title="④ 이중 서사 장치" soft>

여동생이 DM으로 개입해 위화감의 원인을 "삐침"으로 포장 — 플레이어 시점과 실제 진실이 다른 이중적 태도로 반전 복선을 심음

</Card>

</div>
</div>

<!--
발표 노트
- 네 시나리오는 실제로는 tutorial · mom-dialogue · three-weeks-reply · sister-mediation, 네 개의 독립된 HTML로 개발되었지만 전부 Ch.0 튜토리얼이라는 하나의 흐름 안에서 검증된 것이라 하나의 프로토타입으로 묶어 소개한다.
- 여동생을 첫 튜토리얼 상대로 고른 것은, 의심 없이 편하게 실수해도 되는 관계이기 때문 (낮은 리스크로 조작을 학습).
- ②(엄마 이벤트)의 원래 제목이 "실패경험_1"인 이유: 플레이어가 반드시 한 번은 실패하도록 설계되어, 이후 진짜 단서 조사의 중요성을 체감하게 만드는 장치.
- ③의 오해는 이후 챕터에서 "너 정말 박지훈 맞아?"라는 수미상관 대사로 회수됨.
- ④의 여동생은 초반에 "AI인 걸 알고 있다"고 직접 밝히지 않도록 설계 — 후반부에 플레이어가 스스로 깨닫게 하는 반전 복선.
- 같은 날(8/3~8/4) 네 이벤트가 연달아 만들어진 것은, 한 인물(지훈)의 대화가 여러 관계로 동시에 뻗어나가는 구조를 하루 만에 통째로 검증하려는 의도.
-->

---
layout: two-cols
label: PROTOTYPE 05 · 2026.08.17
section: 사후관리 AI
---

# 프로토타입 ⑤ 랜덤 피드 + 핵심 노출 시뮬레이터

::left::

<div class="text-caption mb-2">AfterLifeAI/<a href="https://juan13428.github.io/AfterLifeAI/random-feed-simulator/" target="_blank" rel="noopener">random-feed-simulator</a></div>
<div class="ds-hook">"핵심 단서는 반드시 노출되어야 한다"는 서사 요구사항을 알고리즘으로 번역</div>

> "퀘스트가 진행될수록 그룹이 누적되고, 핵심 게시글(단서)은 피드 상단 1~3번째 안에 랜덤 배치되는 방식을 시각적으로 검증하는 도구"

- 서사 요구사항 "핵심 단서는 스토리 진행 중 한 번은 반드시 스크롤로 지나가야 함"을 알고리즘으로 보장
- 탭 구성: 시뮬레이터 / 게시글 편집 / 기획 의도

::right::

<Card title="검증한 것" soft>

- 핵심 단서(유서 복선 등)가 플레이어 스크롤에서 누락되지 않는지
- 일반 게시글의 무작위성과 핵심 게시글의 강제 노출이 공존 가능한지

</Card>

<!--
발표 노트
- 8/3~8/4의 튜토리얼 시나리오 4종이 "개별 대화 이벤트"를 검증했다면, 이 프로토타입은 피드라는 배경 시스템 자체의 신뢰성을 검증하는 단계로 격상됨 — 개발 초점이 이벤트에서 시스템으로 확장.
-->

---
layout: default
label: RETROSPECTIVE
section: 사후관리 AI
---

# 개발 과정 회고

<ProcessFlow class="mt-4" :steps="[
  { title: '메커닉 검증', desc: '답장 합성, SNS 탐색' },
  { title: '저작 도구화', desc: 'Instory Planner', active: true },
  { title: '서사·시스템 검증', desc: '튜토리얼 시나리오, 랜덤 피드' },
]" />

**일관되게 지킨 것**

- 모든 프로토타입을 독립 실행 가능한 단일 HTML 시뮬레이터로 제작 → 빠른 공유·테스트
- `CLAUDE.md` 공통 규칙(HTML/CSS/JS 분리, 버전 관리, `archive/` 원본 보존)을 프로젝트 초기부터 끝까지 유지
- 기획 문서(옵시디언)의 대사·구조를 그대로 시뮬레이터 데이터로 옮겨 기획-프로토타입 괴리 없이 개발

<!--
발표 노트
- "왜 하나의 큰 게임으로 안 만들고 8개의 작은 시뮬레이터로 쪼갰는가"에 대한 답: 각 시뮬레이터가 하나의 가설(메커닉/시스템)만 검증하도록 스코프를 좁혀, 빠르게 만들고 빠르게 버리거나 채택할 수 있었음.
-->

---
layout: default
label: PRODUCTION PIPELINE
section: 사후관리 AI
---

# 제작 도구

목적이 다른 네 종류의 작업을 각각 가장 적합한 도구로 나눠 진행했다.

<div class="grid grid-cols-2 gap-4 mt-4">
<div>

<Card title="Midjourney" icon="🎨" soft>

**비주얼 에셋 생성** — SNS 게시글용 캐릭터 셀카·프로필 사진·인게임 스크린샷 제작. 인물별 헤어·톤·스타일 가이드를 먼저 정의하고, 게시글 맥락(팔로워 기념·레이드 성공 등)에 맞춰 프롬프트를 매번 다르게 설계해 여러 게시글에 걸쳐 동일 인물로 보이도록 일관성을 유지했다.

</Card>

</div>
<div>

<Card title="Figma" icon="📐" soft>

**UI 레이아웃 설계** — 메신저·SNS 피드 등 핵심 화면의 레이아웃과 탭·클릭 인터랙션 흐름을 와이어프레임으로 먼저 검증. 정적 목업보다 실제 조작 동선 자체를 빠르게 확인해야 하는 단계에 적합했다.

</Card>

</div>
<div>

<Card title="Claude" icon="⌨️" soft>

**HTML 시뮬레이터 구현** — 8개 프로토타입 전체를 HTML/CSS/JS로 직접 구현. `CLAUDE.md`에 파일 분리·버전 주석·`archive/` 원본 보존 규칙을 명문화해 8주간 모든 프로토타입에 동일하게 적용했다.

</Card>

</div>
<div>

<Card title="ChatGPT · Gemini" icon="📝" soft>

**서사 개연성 검토** — 세계관·인물 관계·시나리오 대사의 개연성과 정합성을 점검하고, 챕터 간 복선·트리거 구조를 정리하는 데 활용. 검토 결과를 바탕으로 대사는 직접 다듬어 캐릭터 목소리를 유지했다.

</Card>

</div>
</div>

<div class="ds-callout ds-callout--warn mt-4">
<strong>시도했지만 아직 착수하지 못한 것 — 음성 데이터 생성.</strong> AI 음성합성(TTS)으로 인물별 보이스를 답장에 입히는 실험을 계획했으나, 개발 기간 안에 우선순위에서 밀려 실제 시도로 이어지지 못했다.
</div>

<!--
발표 노트
- 이미지·UI·구현·서사, 네 가지 서로 다른 창작 목적에 맞춰 도구를 나눠 썼다는 점을 강조. 하나의 도구로 전부 해결하려 하지 않고, 각 도구의 강점(이미지 일관성 제어 / 인터랙션 검증 / 코드 구조화 / 텍스트 정합성 검토)에 맞게 역할을 분담했다.
- 음성 데이터는 다음 단계 슬라이드의 과제 목록과도 자연스럽게 이어진다.
-->

---
layout: default
label: NEXT STEPS
section: 사후관리 AI
---

# 다음 단계

- 튜토리얼 시나리오 4개 이벤트를 하나의 연속 플레이 흐름으로 통합
- Instory Planner에서 설계한 단서·목표 데이터를 실제 챕터 콘텐츠(1챕터 이후)로 확장
- 랜덤 피드 시뮬레이터의 "핵심 노출 보장" 로직을 전체 챕터 피드 시스템에 일반화
- 의심 수치 시스템을 챕터 전체를 관통하는 단일 지표로 통합 (현재는 프로토타입별로 개별 구현)
- 아버지·어머니·윤가은 관련 콘텐츠 및 엔딩(유서 발견) 파트의 프로토타입 제작

<!--
발표 노트
- 다음 단계는 "새 기능 개발"보다 지금까지 검증된 조각들을 하나의 챕터 흐름으로 봉합하는 작업이 우선순위임을 명확히 한다.
-->

---
layout: default
label: ENDING
section: 사후관리 AI
---

# 추구하는 결말

모든 플레이는 하나의 결말로 향합니다 — AI가 박지훈의 암호화 폴더에서 그가 남겨둔 편지를 발견하는 것.

> 사후관리 AI에게.
>
> 사람들은 이 앱이 슬픔을 없애 주는 서비스라고 생각하겠지만, 나는 처음부터 그런 걸 만들고 싶었던 적은 없어. 슬픔은 사라지는 감정이 아니니까.
>
> **"내가 너무 갑자기 사라졌다는 사실을, 모두가 자기만의 속도로 받아들일 시간을 만들어 주는 것."**

게임이 끝난 뒤 자신의 메신저 기록을 돌아보게 만드는 것 — 그것이 이 게임의 목표입니다.

<!--
발표 노트
- 엔딩 편지는 프로젝트 한 줄 소개 슬라이드의 핵심 주제("AI는 도움을 줄 수 있지만 대체할 수는 없다")를 캐릭터의 목소리로 다시 한번 확인해주는 구조 — 이 슬라이드로 주제 의식을 재상기시킨 뒤 마지막 감사 인사로 넘어간다.
-->

---
layout: end
title: 감사합니다
compact: true
---

<!--
발표 노트
- 감사 인사와 함께 질문을 받는다.
-->
