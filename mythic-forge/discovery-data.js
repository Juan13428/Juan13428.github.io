const DISCOVERIES = [
  {
    "id": "material:slime",
    "type": "물질",
    "name": "슬라임 점액",
    "hint": "기본 소재 관찰",
    "source": "slime"
  },
  {
    "id": "property:slime",
    "type": "물성",
    "name": "슬라임 점액의 물성",
    "hint": "슬라임 점액 물성 연구",
    "detail": "고농도 점액은 열 전달을 늦추고 충격 흡수층을 형성한다.",
    "source": "slime"
  },
  {
    "id": "tech:slime",
    "type": "기술",
    "name": "고농도 점액 침지법",
    "hint": "슬라임 점액 기술 연구",
    "detail": "고농도 점액은 열 전달을 늦추고 충격 흡수층을 형성한다.",
    "source": "slime"
  },
  {
    "id": "material:mithril",
    "type": "물질",
    "name": "미스릴",
    "hint": "기본 소재 관찰",
    "source": "mithril"
  },
  {
    "id": "property:mithril",
    "type": "물성",
    "name": "미스릴의 물성",
    "hint": "미스릴 물성 연구",
    "detail": "일정한 주기의 타격과 적정 온도가 마력 공명을 강화한다.",
    "source": "mithril"
  },
  {
    "id": "tech:mithril",
    "type": "기술",
    "name": "정밀 공명 단조",
    "hint": "미스릴 기술 연구",
    "detail": "일정한 주기의 타격과 적정 온도가 마력 공명을 강화한다.",
    "source": "mithril"
  },
  {
    "id": "material:dragon",
    "type": "물질",
    "name": "드래곤 가죽",
    "hint": "기본 소재 관찰",
    "source": "dragon"
  },
  {
    "id": "property:dragon",
    "type": "물성",
    "name": "드래곤 가죽의 물성",
    "hint": "드래곤 가죽 물성 연구",
    "detail": "비늘 결에 평행한 재단과 적정 연화 온도가 인성을 보존한다.",
    "source": "dragon"
  },
  {
    "id": "tech:dragon",
    "type": "기술",
    "name": "결 보존 연화법",
    "hint": "드래곤 가죽 기술 연구",
    "detail": "비늘 결에 평행한 재단과 적정 연화 온도가 인성을 보존한다.",
    "source": "dragon"
  },
  {
    "id": "material:resin",
    "type": "물질",
    "name": "슬라임 수지",
    "hint": "기존 소재의 변성 실험",
    "source": "resin"
  },
  {
    "id": "property:resin",
    "type": "물성",
    "name": "슬라임 수지의 물성",
    "hint": "슬라임 수지 물성 연구",
    "detail": "열과 압력으로 마력 전달층을 형성한다.",
    "source": "resin"
  },
  {
    "id": "tech:resin",
    "type": "기술",
    "name": "마력 수지 접합법",
    "hint": "슬라임 수지 기술 연구",
    "detail": "열과 압력으로 마력 전달층을 형성한다.",
    "source": "resin"
  },
  {
    "id": "material:condensed",
    "type": "물질",
    "name": "응축 점액",
    "hint": "기존 소재의 변성 실험",
    "source": "condensed"
  },
  {
    "id": "property:condensed",
    "type": "물성",
    "name": "응축 점액의 물성",
    "hint": "응축 점액 물성 연구",
    "detail": "금속 표면에 탄성 피막을 형성한다.",
    "source": "condensed"
  },
  {
    "id": "tech:condensed",
    "type": "기술",
    "name": "탄성 피막 형성법",
    "hint": "응축 점액 기술 연구",
    "detail": "금속 표면에 탄성 피막을 형성한다.",
    "source": "condensed"
  },
  {
    "id": "recipe:iron:water",
    "type": "제작법",
    "name": "철 × 물",
    "hint": "철의 냉각 방법 실험",
    "detail": "완성품 제작 조합",
    "legacy": "철 × 물"
  },
  {
    "id": "recipe:iron:slime",
    "type": "제작법",
    "name": "철 × 슬라임 점액",
    "hint": "철의 냉각 방법 실험",
    "detail": "완성품 제작 조합",
    "legacy": "철 × 슬라임 점액"
  },
  {
    "id": "recipe:iron:ice",
    "type": "제작법",
    "name": "철 × 빙정석",
    "hint": "철의 냉각 방법 실험",
    "detail": "완성품 제작 조합",
    "legacy": "철 × 빙정석"
  },
  {
    "id": "recipe:mithril:water",
    "type": "제작법",
    "name": "미스릴 × 물",
    "hint": "미스릴의 냉각 방법 실험",
    "detail": "완성품 제작 조합",
    "legacy": "미스릴 × 물"
  },
  {
    "id": "recipe:mithril:slime",
    "type": "제작법",
    "name": "미스릴 × 슬라임 점액",
    "hint": "미스릴의 냉각 방법 실험",
    "detail": "완성품 제작 조합",
    "legacy": "미스릴 × 슬라임 점액"
  },
  {
    "id": "recipe:mithril:ice",
    "type": "제작법",
    "name": "미스릴 × 빙정석",
    "hint": "미스릴의 냉각 방법 실험",
    "detail": "완성품 제작 조합",
    "legacy": "미스릴 × 빙정석"
  },
  {
    "id": "recipe:dragon:water",
    "type": "제작법",
    "name": "드래곤 가죽 × 물",
    "hint": "드래곤 가죽의 냉각 방법 실험",
    "detail": "완성품 제작 조합",
    "legacy": "드래곤 가죽 × 물"
  },
  {
    "id": "recipe:dragon:slime",
    "type": "제작법",
    "name": "드래곤 가죽 × 슬라임 점액",
    "hint": "드래곤 가죽의 냉각 방법 실험",
    "detail": "완성품 제작 조합",
    "legacy": "드래곤 가죽 × 슬라임 점액"
  },
  {
    "id": "recipe:dragon:ice",
    "type": "제작법",
    "name": "드래곤 가죽 × 빙정석",
    "hint": "드래곤 가죽의 냉각 방법 실험",
    "detail": "완성품 제작 조합",
    "legacy": "드래곤 가죽 × 빙정석"
  },
  {
    "id": "gear:iron",
    "type": "무구",
    "name": "철 장검",
    "hint": "철으로 무구 제작",
    "detail": "해당 소재로 완성한 무구 유형"
  },
  {
    "id": "gear:mithril",
    "type": "무구",
    "name": "미스릴 장검",
    "hint": "미스릴으로 무구 제작",
    "detail": "해당 소재로 완성한 무구 유형"
  },
  {
    "id": "gear:dragon",
    "type": "무구",
    "name": "드래곤 가죽 방어구",
    "hint": "드래곤 가죽으로 무구 제작",
    "detail": "해당 소재로 완성한 무구 유형"
  },
  {
    "id": "gear:assembly:resonant",
    "type": "무구",
    "name": "공명 수지검",
    "hint": "공명하는 금속과 연구한 접합 소재를 결합해 보자.",
    "detail": "부품 조립으로 발견"
  },
  {
    "id": "recipe:assembly:resonant",
    "type": "제작법",
    "name": "공명 수지검 조립법",
    "hint": "공명하는 금속과 연구한 접합 소재를 결합해 보자.",
    "detail": "부품 조립으로 발견"
  },
  {
    "id": "gear:assembly:elastic",
    "type": "무구",
    "name": "탄성 용린검",
    "hint": "충격을 흡수하는 소재와 질긴 가죽의 조합.",
    "detail": "부품 조립으로 발견"
  },
  {
    "id": "recipe:assembly:elastic",
    "type": "제작법",
    "name": "탄성 용린검 조립법",
    "hint": "충격을 흡수하는 소재와 질긴 가죽의 조합.",
    "detail": "부품 조립으로 발견"
  },
  {
    "id": "gear:assembly:frost",
    "type": "무구",
    "name": "빙정 마력검",
    "hint": "냉기를 품은 결정과 마력 전도 금속의 조합.",
    "detail": "부품 조립으로 발견"
  },
  {
    "id": "recipe:assembly:frost",
    "type": "제작법",
    "name": "빙정 마력검 조립법",
    "hint": "냉기를 품은 결정과 마력 전도 금속의 조합.",
    "detail": "부품 조립으로 발견"
  },
  {
    "id": "material:wood",
    "type": "물질",
    "name": "마력 목재",
    "detail": "목재의 결을 따라 마력이 전달된다.",
    "hint": "용병 파견으로 소재를 확보하고 연구하세요.",
    "source": "wood"
  },
  {
    "id": "property:wood",
    "type": "물성",
    "name": "마력 목재 물성",
    "detail": "목재의 결을 따라 마력이 전달된다.",
    "hint": "용병 파견으로 소재를 확보하고 연구하세요.",
    "source": "wood"
  },
  {
    "id": "tech:wood",
    "type": "기술",
    "name": "마력 결 정렬법",
    "detail": "목재의 결을 따라 마력이 전달된다.",
    "hint": "용병 파견으로 소재를 확보하고 연구하세요.",
    "source": "wood"
  },
  {
    "id": "material:iron",
    "type": "물질",
    "name": "철광석",
    "detail": "적정 열과 압력에서 불순물이 분리된다.",
    "hint": "용병 파견으로 소재를 확보하고 연구하세요.",
    "source": "iron"
  },
  {
    "id": "property:iron",
    "type": "물성",
    "name": "철광석 물성",
    "detail": "적정 열과 압력에서 불순물이 분리된다.",
    "hint": "용병 파견으로 소재를 확보하고 연구하세요.",
    "source": "iron"
  },
  {
    "id": "tech:iron",
    "type": "기술",
    "name": "저온 불순물 분리법",
    "detail": "적정 열과 압력에서 불순물이 분리된다.",
    "hint": "용병 파견으로 소재를 확보하고 연구하세요.",
    "source": "iron"
  },
  {
    "id": "material:frost",
    "type": "물질",
    "name": "서리 결정",
    "detail": "저온에서 결정 구조가 안정된다.",
    "hint": "용병 파견으로 소재를 확보하고 연구하세요.",
    "source": "frost"
  },
  {
    "id": "property:frost",
    "type": "물성",
    "name": "서리 결정 물성",
    "detail": "저온에서 결정 구조가 안정된다.",
    "hint": "용병 파견으로 소재를 확보하고 연구하세요.",
    "source": "frost"
  },
  {
    "id": "tech:frost",
    "type": "기술",
    "name": "저온 결정 안정화법",
    "detail": "저온에서 결정 구조가 안정된다.",
    "hint": "용병 파견으로 소재를 확보하고 연구하세요.",
    "source": "frost"
  },
  {
    "id": "material:ember",
    "type": "물질",
    "name": "화염석",
    "detail": "고온에서 열을 저장하는 결정이 형성된다.",
    "hint": "용병 파견으로 소재를 확보하고 연구하세요.",
    "source": "ember"
  },
  {
    "id": "property:ember",
    "type": "물성",
    "name": "화염석 물성",
    "detail": "고온에서 열을 저장하는 결정이 형성된다.",
    "hint": "용병 파견으로 소재를 확보하고 연구하세요.",
    "source": "ember"
  },
  {
    "id": "tech:ember",
    "type": "기술",
    "name": "열 저장 결정화법",
    "detail": "고온에서 열을 저장하는 결정이 형성된다.",
    "hint": "용병 파견으로 소재를 확보하고 연구하세요.",
    "source": "ember"
  },
  {
    "id": "material:frostResin",
    "type": "물질",
    "name": "서리 수지",
    "detail": "서리 결정의 냉기를 수지 내부에 고정해 마력 손실을 줄인다.",
    "hint": "복합 소재 연구",
    "source": "resin"
  },
  {
    "id": "property:frostResin",
    "type": "물성",
    "name": "서리 수지의 물성",
    "detail": "서리 결정의 냉기를 수지 내부에 고정해 마력 손실을 줄인다.",
    "hint": "복합 소재 연구",
    "source": "frostResin"
  },
  {
    "id": "tech:frostResin",
    "type": "기술",
    "name": "저온 마력 접합법",
    "detail": "서리 결정의 냉기를 수지 내부에 고정해 마력 손실을 줄인다.",
    "hint": "복합 소재 연구",
    "source": "frostResin"
  },
  {
    "id": "gear:assembly:frostResin",
    "type": "무구",
    "name": "서리 공명검",
    "detail": "복합 소재 조립으로 발견",
    "hint": "복합 소재와 적합한 칼날을 결합해 보자."
  },
  {
    "id": "recipe:assembly:frostResin",
    "type": "제작법",
    "name": "서리 공명검 조립법",
    "detail": "복합 소재 조립으로 발견",
    "hint": "복합 소재와 적합한 칼날을 결합해 보자."
  },
  {
    "id": "material:emberAlloy",
    "type": "물질",
    "name": "화염 합금",
    "detail": "철의 구조 안에 화염석의 열 저장 성질을 고정한다.",
    "hint": "복합 소재 연구",
    "source": "iron"
  },
  {
    "id": "property:emberAlloy",
    "type": "물성",
    "name": "화염 합금의 물성",
    "detail": "철의 구조 안에 화염석의 열 저장 성질을 고정한다.",
    "hint": "복합 소재 연구",
    "source": "emberAlloy"
  },
  {
    "id": "tech:emberAlloy",
    "type": "기술",
    "name": "축열 합금 단조법",
    "detail": "철의 구조 안에 화염석의 열 저장 성질을 고정한다.",
    "hint": "복합 소재 연구",
    "source": "emberAlloy"
  },
  {
    "id": "gear:assembly:emberAlloy",
    "type": "무구",
    "name": "축열 화염검",
    "detail": "복합 소재 조립으로 발견",
    "hint": "복합 소재와 적합한 칼날을 결합해 보자."
  },
  {
    "id": "recipe:assembly:emberAlloy",
    "type": "제작법",
    "name": "축열 화염검 조립법",
    "detail": "복합 소재 조립으로 발견",
    "hint": "복합 소재와 적합한 칼날을 결합해 보자."
  },
  {
    "id": "material:elasticFiber",
    "type": "물질",
    "name": "탄성 용린 섬유",
    "detail": "가죽의 비늘 결 사이에 탄성층을 형성해 충격을 분산한다.",
    "hint": "복합 소재 연구",
    "source": "dragon"
  },
  {
    "id": "property:elasticFiber",
    "type": "물성",
    "name": "탄성 용린 섬유의 물성",
    "detail": "가죽의 비늘 결 사이에 탄성층을 형성해 충격을 분산한다.",
    "hint": "복합 소재 연구",
    "source": "elasticFiber"
  },
  {
    "id": "tech:elasticFiber",
    "type": "기술",
    "name": "용린 복합 섬유 가공법",
    "detail": "가죽의 비늘 결 사이에 탄성층을 형성해 충격을 분산한다.",
    "hint": "복합 소재 연구",
    "source": "elasticFiber"
  },
  {
    "id": "gear:assembly:elasticFiber",
    "type": "무구",
    "name": "탄성 용린 섬유검",
    "detail": "복합 소재 조립으로 발견",
    "hint": "복합 소재와 적합한 칼날을 결합해 보자."
  },
  {
    "id": "recipe:assembly:elasticFiber",
    "type": "제작법",
    "name": "탄성 용린 섬유검 조립법",
    "detail": "복합 소재 조립으로 발견",
    "hint": "복합 소재와 적합한 칼날을 결합해 보자."
  }
];
