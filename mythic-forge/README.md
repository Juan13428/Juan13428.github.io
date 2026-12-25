# 환상공방 | Mythic Forge

- [게임 하기 (V0.9.2)](https://juan13428.github.io/mythic-forge/)
- [제작 미니게임 실험실 (V1.7)](https://juan13428.github.io/mythic-forge/lab/)
- [이전 버전 (V0.11)](https://juan13428.github.io/mythic-forge/v0.11/)

## 폴더

| 위치 | 내용 |
|---|---|
| `index.html`, `*.js`, `style.css`, `assets/`, `process/` | 공개되는 게임. 빌드 결과라 직접 고치지 않는다 |
| `lab/` | 공개되는 미니게임 실험실과 데이터 편집기. 빌드 결과 |
| `releases/` | 파일 하나로 실행되는 버전 |
| `source/game/` | 게임 소스와 테스트 |
| `source/minigames/` | 미니게임 9종, 데이터 편집기 소스와 테스트 |
| `v0.11/` | 이전 버전 보관 |

## 게임 화면과 소스의 구조

```
메인 화면 ─┬─ 프로토타입 (#play)      무구 제작, 동굴 탐험, 판매
           └─ 개발자 실험실 (#lab)    수치 조정, 바로 시험해 보기
                    │
기본값 data/*.json ─┴─ 바꾼 값을 덮어씀 ─→ 게임 규칙
```

| `source/game/src/` | 맡은 일 |
|---|---|
| `data/` | 게임의 기본값. 무구, 재료, 등급·가격·레벨, 공정, 탐험 |
| `screens.js` | 큰 화면 전환. 새 화면은 여기에 등록한다 |
| `title/` | 메인 화면 |
| `lab/fields.js` | 실험실 표의 목록. 칸을 더하면 화면, 검사, 내보내기에 함께 나온다 |
| `lab/store.js` | 바꾼 값의 저장, 검사, 적용 |
| `lab/lab.js` | 실험실 화면 |
| `lab/bench.js` | 제작 공정 작업대. 무기, 공정, 수치 순서로 고른다 |
| `workshop/`, `cave/` | 공방과 동굴 |
| `process/`, `minigames/` | 제작 미니게임. `minigames/`는 `source/minigames/src`와 같은 내용으로 둔다 |

실험실에서 바꾼 값은 그 브라우저에만 저장된다. 모두에게 적용하려면 `data/`의 기본값을 고친다. 메인 화면 로고는 Yeon Sung 글꼴(SIL OFL 1.1)의 글자 모양을 그림으로 옮긴 것이다.

## 고친 뒤 공개하기

Node.js만 있으면 된다.

```
node source/game/tests/production.mjs
node source/game/tests/exploration.mjs
node source/game/tests/lab.mjs
node source/publish.mjs
```
