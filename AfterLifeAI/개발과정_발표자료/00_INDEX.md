# 발표 자료 — 사후관리 AI (AfterLifeAI) 개발 과정

이 폴더는 `AfterLifeAI/` 하위 HTML 프로토타입들을 **실제 커밋(개발) 순서**대로 정리하고,
`AI 공모전 옵시디언` / `AI공모전` 노트(기획서·게임흐름·시스템구조 canvas)를 참고해 만든 슬라이드 단위 마크다운 모음입니다.
전체 구성은 2단계 심사 평가기준표(**창의성·독창성 40점 / 완성도 35점 / AI 도구 활용 적절성 25점**)에 맞춰 짰습니다.

## 사용 방법
- 파일 1개 = 슬라이드 1장. 파일명 번호 순서대로 PPT에 옮기면 됩니다.
- 각 슬라이드는 `# 제목` + 핵심 불릿 + `> 발표 노트`(구두 설명용 대본)로 구성. 프로토타입 슬라이드(08~16)에는 `🎯 평가 포인트` 태그로 어떤 심사 기준의 근거인지 표시했습니다.
- Marp/Pandoc으로 한 번에 변환하려면 파일들을 순서대로 이어 붙이고 슬라이드 사이에 `---` 구분자만 추가하면 됩니다.

## 슬라이드 순서

| # | 파일 | 내용 | 평가 기준 대응 |
|---|---|---|---|
| 1 | `01_title.md` | 표지 | — |
| 2 | `02_evaluation_criteria.md` | 평가 기준 요약 · 발표 구성 안내 | 전체 |
| 3 | `03_intro.md` | 프로젝트 한 줄 소개 · 핵심 주제 | — |
| 4 | `04_worldview.md` | 세계관 · 등장인물 | — |
| 5 | `05_core_experience.md` | 핵심 경험 3가지 | — |
| 6 | `06_gameplay_loop.md` | 게임 진행 흐름 | — |
| 7 | `07_timeline_overview.md` | 개발 타임라인 한눈에 보기 | — |
| 8 | `08_proto1_reply_synthesis.md` | 2026-06-28 · 답장 합성 프로토타입 | AI 도구 활용 · 완성도 |
| 9 | `09_proto2_tteokbokki_sns.md` | 2026-07-22 · SNS 탐색 시뮬레이터 | 창의성 · AI 도구 활용 |
| 10 | `10_proto3_instory_planner.md` | 2026-07-26 · Instory Planner | 창의성 · AI 도구 활용 |
| 11 | `11_proto4_tutorial.md` | 2026-08-03 · Ch.0 튜토리얼 시뮬레이터 | 완성도 · 창의성 |
| 12 | `12_proto5_mom_dialogue.md` | 2026-08-04 · 엄마 대화 시뮬레이터 | 창의성 · 완성도 |
| 13 | `13_proto6_three_weeks_reply.md` | 2026-08-04 · 3주만의 답장 | 창의성 · 완성도 |
| 14 | `14_proto7_sister_mediation.md` | 2026-08-04 · 갑작스러운 중재 | 창의성 · 완성도 |
| 15 | `15_proto8_random_feed.md` | 2026-08-17 · 랜덤 피드 + 핵심 노출 시뮬레이터 | AI 도구 활용 · 완성도 |
| 16 | `16_reorg.md` | 2026-08-22 · 폴더 구조 재정비 | 완성도 |
| 17 | `17_criteria_creativity.md` | 종합: 창의성·독창성 (40점) | 창의성 |
| 18 | `18_criteria_completeness.md` | 종합: 완성도 (35점) | 완성도 |
| 19 | `19_criteria_ai_tools.md` | 종합: AI 도구 활용 적절성 (25점) | AI 도구 활용 |
| 20 | `20_retrospective.md` | 개발 과정 회고 | — |
| 21 | `21_next_steps.md` | 다음 단계 | — |
| 22 | `22_closing.md` | 마무리 (엔딩 편지 발췌) | — |

## 시간 순 개발 로그 (git 기준)

1. **2026-06-28** — 최초 업로드: `reply-synthesis`(원래 파일명 `word_prediction_minigame_1.html`), `AfterLifeAI/CLAUDE.md` 규칙 확립
2. **2026-07-22** — `TteokbokkiSNS` SNS 탐색 와이어프레임 추가
3. **2026-07-26** — `InstoryPlanner` 추가 (SNS 피드 기획 툴)
4. **2026-08-03** — `tutorial` (Ch.0 튜토리얼 시뮬레이터) 추가
5. **2026-08-04** — `mom-dialogue`, `three-weeks-reply`, `sister-mediation` 3종 동시 추가 (0챕터 시나리오 세트)
6. **2026-08-17** — `random-feed-simulator` 추가
7. **2026-08-22** — `TteokbokkiSNS`·`InstoryPlanner`를 `AfterLifeAI/` 하위로, `reply-synthesis`를 서브폴더로 재정리

## 평가 기준 빠른 참고

| 기준 | 배점 | 이 발표에서 근거를 모아둔 곳 |
|---|---|---|
| 창의성·독창성 | 40점 | 슬라이드 9, 10, 12, 13, 14, 15 개별 근거 + 17번 종합 |
| 완성도 | 35점 | 슬라이드 8, 11, 12, 13, 14, 15, 16 개별 근거 + 18번 종합 |
| AI 도구 활용 적절성 | 25점 | 슬라이드 8, 9, 10, 15 개별 근거 + 19번 종합 |
