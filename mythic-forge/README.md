# 환상공방 | Mythic Forge

- [게임 하기 (V0.7)](https://juan13428.github.io/mythic-forge/)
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

## 고친 뒤 공개하기

Node.js만 있으면 된다.

```
node source/game/tests/production.mjs
node source/game/tests/exploration.mjs
node source/publish.mjs
```
