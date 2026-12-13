const ASSEMBLY = {
  "parts": {
    "guard": {
      "iron": {
        "name": "철 코등이",
        "cost": 5,
        "stats": {
          "hard": 5
        }
      },
      "mithril": {
        "name": "미스릴 코등이",
        "cost": 10,
        "stats": {
          "magic": 8
        }
      }
    },
    "grip": {
      "wood": {
        "name": "목재 손잡이",
        "cost": 3,
        "stats": {
          "tough": 3
        }
      },
      "dragon": {
        "name": "드래곤 가죽 손잡이",
        "cost": 9,
        "stats": {
          "tough": 12
        }
      }
    },
    "core": {
      "none": {
        "name": "장식 없음",
        "cost": 0,
        "stats": {}
      },
      "ice": {
        "name": "빙정석",
        "cost": 8,
        "stats": {
          "magic": 12
        }
      },
      "resin": {
        "name": "슬라임 수지",
        "stock": "resin",
        "cost": 0,
        "stats": {
          "magic": 8,
          "tough": 5
        }
      },
      "condensed": {
        "name": "응축 점액",
        "stock": "condensed",
        "cost": 0,
        "stats": {
          "tough": 12
        }
      }
    }
  },
  "recipes": [
    {
      "id": "resonant",
      "name": "공명 수지검",
      "material": "mithril",
      "guard": "mithril",
      "core": "resin",
      "tech": "resin",
      "hint": "공명하는 금속과 연구한 접합 소재를 결합해 보자."
    },
    {
      "id": "elastic",
      "name": "탄성 용린검",
      "grip": "dragon",
      "core": "condensed",
      "tech": "condensed",
      "hint": "충격을 흡수하는 소재와 질긴 가죽의 조합."
    },
    {
      "id": "frost",
      "name": "빙정 마력검",
      "material": "mithril",
      "core": "ice",
      "hint": "냉기를 품은 결정과 마력 전도 금속의 조합."
    }
  ]
};