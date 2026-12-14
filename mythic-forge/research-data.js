const RESEARCH = {
  "slime": {
    "name": "슬라임 점액",
    "tech": "고농도 점액 침지법",
    "labels": [
      "농도 (%)",
      "온도 (°C)"
    ],
    "ranges": [
      [
        0,
        100,
        5
      ],
      [
        100,
        900,
        20
      ]
    ],
    "target": [
      80,
      700
    ],
    "tolerance": [
      10,
      80
    ],
    "property": "고농도 점액은 열 전달을 늦추고 충격 흡수층을 형성한다.",
    "hint": [
      "농도가 높을수록 냉각이 느려진다.",
      "고온 금속과 접촉할 때 탄성층이 형성된다."
    ],
    "purchasePrice": 3,
    "initialStock": 10,
    "methods": {
      "heat": {
        "name": "가열 변성",
        "output": "resin",
        "labels": [
          "농도 (%)",
          "온도 (°C)"
        ],
        "ranges": [
          [
            0,
            100,
            5
          ],
          [
            100,
            900,
            20
          ]
        ],
        "target": [
          45,
          340
        ],
        "tolerance": [
          10,
          40
        ],
        "hint": [
          "중간 농도에서 고형화가 시작된다.",
          "낮은 열에서는 수분만 증발한다."
        ]
      },
      "condense": {
        "name": "저온 응축",
        "output": "condensed",
        "labels": [
          "농도 (%)",
          "온도 (°C)"
        ],
        "ranges": [
          [
            0,
            100,
            5
          ],
          [
            -40,
            100,
            5
          ]
        ],
        "target": [
          75,
          0
        ],
        "tolerance": [
          10,
          10
        ],
        "hint": [
          "농도가 높을수록 응축이 쉽다.",
          "빙점 부근에서 안정화된다."
        ]
      }
    }
  },
  "mithril": {
    "name": "미스릴",
    "tech": "정밀 공명 단조",
    "labels": [
      "타격 간격 (ms)",
      "온도 (°C)"
    ],
    "ranges": [
      [
        200,
        1000,
        50
      ],
      [
        100,
        900,
        20
      ]
    ],
    "target": [
      500,
      640
    ],
    "tolerance": [
      75,
      60
    ],
    "property": "일정한 주기의 타격과 적정 온도가 마력 공명을 강화한다.",
    "hint": [
      "너무 빠르거나 느린 타격은 공명을 방해한다.",
      "연화 온도 부근에서 공명이 강하다."
    ],
    "purchasePrice": 4,
    "initialStock": 10
  },
  "dragon": {
    "name": "드래곤 가죽",
    "tech": "결 보존 연화법",
    "labels": [
      "재단 각도 (°)",
      "온도 (°C)"
    ],
    "ranges": [
      [
        0,
        90,
        5
      ],
      [
        100,
        900,
        20
      ]
    ],
    "target": [
      0,
      420
    ],
    "tolerance": [
      10,
      60
    ],
    "property": "비늘 결에 평행한 재단과 적정 연화 온도가 인성을 보존한다.",
    "hint": [
      "비늘 결과 평행한 방향이 유리하다.",
      "과열하면 비늘 결합이 약해진다."
    ],
    "purchasePrice": 5,
    "initialStock": 10,
    "methods": {
      "combine_elasticFiber": {
        "name": "탄성층 침투",
        "output": "elasticFiber",
        "ingredient": "condensed",
        "labels": [
          "압력 (%)",
          "온도 (°C)"
        ],
        "ranges": [
          [
            0,
            100,
            5
          ],
          [
            100,
            900,
            20
          ]
        ],
        "target": [
          45,
          400
        ],
        "tolerance": [
          10,
          40
        ],
        "hint": [
          "과도한 압력은 비늘 결을 손상한다.",
          "연화 온도 부근에서 침투가 쉽다."
        ]
      }
    }
  },
  "resin": {
    "name": "슬라임 수지",
    "tech": "마력 수지 접합법",
    "labels": [
      "압력 (%)",
      "온도 (°C)"
    ],
    "ranges": [
      [
        0,
        100,
        5
      ],
      [
        100,
        900,
        20
      ]
    ],
    "target": [
      65,
      240
    ],
    "tolerance": [
      10,
      40
    ],
    "hint": [
      "중간 이상의 압력이 필요하다.",
      "과열하면 수지가 분해된다."
    ],
    "property": "열과 압력으로 마력 전달층을 형성한다.",
    "initialStock": 0,
    "purchasePrice": null,
    "derived": true,
    "methods": {
      "combine_frostResin": {
        "name": "저온 복합 접합",
        "output": "frostResin",
        "ingredient": "frost",
        "labels": [
          "압력 (%)",
          "온도 (°C)"
        ],
        "ranges": [
          [
            0,
            100,
            5
          ],
          [
            -40,
            100,
            5
          ]
        ],
        "target": [
          60,
          5
        ],
        "tolerance": [
          10,
          10
        ],
        "hint": [
          "중간 이상의 압력에서 결정이 고정된다.",
          "빙점 부근에서 수지가 안정된다."
        ]
      }
    }
  },
  "condensed": {
    "name": "응축 점액",
    "tech": "탄성 피막 형성법",
    "labels": [
      "농도 (%)",
      "온도 (°C)"
    ],
    "ranges": [
      [
        0,
        100,
        5
      ],
      [
        100,
        900,
        20
      ]
    ],
    "target": [
      90,
      520
    ],
    "tolerance": [
      5,
      60
    ],
    "hint": [
      "고농도에서 피막이 안정된다.",
      "중온 금속에 잘 부착된다."
    ],
    "property": "금속 표면에 탄성 피막을 형성한다.",
    "initialStock": 0,
    "purchasePrice": null,
    "derived": true
  },
  "wood": {
    "name": "마력 목재",
    "tech": "마력 결 정렬법",
    "labels": [
      "압력 (%)",
      "온도 (°C)"
    ],
    "ranges": [
      [
        0,
        100,
        5
      ],
      [
        -40,
        900,
        20
      ]
    ],
    "target": [
      65,
      200
    ],
    "tolerance": [
      10,
      40
    ],
    "property": "목재의 결을 따라 마력이 전달된다.",
    "hint": [
      "중간 이상의 압력에서 구조가 안정된다.",
      "목재의 결을 따라 마력이 전달된다."
    ],
    "initialStock": 0,
    "purchasePrice": null,
    "derived": true
  },
  "iron": {
    "name": "철광석",
    "tech": "저온 불순물 분리법",
    "labels": [
      "압력 (%)",
      "온도 (°C)"
    ],
    "ranges": [
      [
        0,
        100,
        5
      ],
      [
        -40,
        900,
        20
      ]
    ],
    "target": [
      65,
      600
    ],
    "tolerance": [
      10,
      40
    ],
    "property": "적정 열과 압력에서 불순물이 분리된다.",
    "hint": [
      "중간 이상의 압력에서 구조가 안정된다.",
      "적정 열과 압력에서 불순물이 분리된다."
    ],
    "initialStock": 0,
    "purchasePrice": null,
    "derived": true,
    "methods": {
      "combine_emberAlloy": {
        "name": "고온 합금화",
        "output": "emberAlloy",
        "ingredient": "ember",
        "labels": [
          "혼합 비율 (%)",
          "온도 (°C)"
        ],
        "ranges": [
          [
            0,
            100,
            5
          ],
          [
            100,
            900,
            20
          ]
        ],
        "target": [
          35,
          820
        ],
        "tolerance": [
          10,
          40
        ],
        "hint": [
          "화염석이 지나치게 많으면 금속 구조가 약해진다.",
          "높은 온도에서 열 저장 구조가 형성된다."
        ]
      }
    }
  },
  "frost": {
    "name": "서리 결정",
    "tech": "저온 결정 안정화법",
    "labels": [
      "압력 (%)",
      "온도 (°C)"
    ],
    "ranges": [
      [
        0,
        100,
        5
      ],
      [
        -40,
        900,
        20
      ]
    ],
    "target": [
      65,
      0
    ],
    "tolerance": [
      10,
      40
    ],
    "property": "저온에서 결정 구조가 안정된다.",
    "hint": [
      "중간 이상의 압력에서 구조가 안정된다.",
      "저온에서 결정 구조가 안정된다."
    ],
    "initialStock": 0,
    "purchasePrice": null,
    "derived": true
  },
  "ember": {
    "name": "화염석",
    "tech": "열 저장 결정화법",
    "labels": [
      "압력 (%)",
      "온도 (°C)"
    ],
    "ranges": [
      [
        0,
        100,
        5
      ],
      [
        -40,
        900,
        20
      ]
    ],
    "target": [
      65,
      800
    ],
    "tolerance": [
      10,
      40
    ],
    "property": "고온에서 열을 저장하는 결정이 형성된다.",
    "hint": [
      "중간 이상의 압력에서 구조가 안정된다.",
      "고온에서 열을 저장하는 결정이 형성된다."
    ],
    "initialStock": 0,
    "purchasePrice": null,
    "derived": true
  },
  "frostResin": {
    "name": "서리 수지",
    "tech": "저온 마력 접합법",
    "labels": [
      "압력 (%)",
      "온도 (°C)"
    ],
    "ranges": [
      [
        0,
        100,
        5
      ],
      [
        -40,
        100,
        5
      ]
    ],
    "target": [
      70,
      5
    ],
    "tolerance": [
      10,
      10
    ],
    "property": "서리 결정의 냉기를 수지 내부에 고정해 마력 손실을 줄인다.",
    "hint": [
      "복합 소재의 구조를 안정시키려면 초기 합성보다 압력을 높여 보자.",
      "빙점 부근에서 수지가 안정된다."
    ],
    "initialStock": 0,
    "purchasePrice": null,
    "derived": true
  },
  "emberAlloy": {
    "name": "화염 합금",
    "tech": "축열 합금 단조법",
    "labels": [
      "혼합 비율 (%)",
      "온도 (°C)"
    ],
    "ranges": [
      [
        0,
        100,
        5
      ],
      [
        100,
        900,
        20
      ]
    ],
    "target": [
      45,
      820
    ],
    "tolerance": [
      10,
      40
    ],
    "property": "철의 구조 안에 화염석의 열 저장 성질을 고정한다.",
    "hint": [
      "복합 소재의 구조를 안정시키려면 초기 합성보다 압력을 높여 보자.",
      "높은 온도에서 열 저장 구조가 형성된다."
    ],
    "initialStock": 0,
    "purchasePrice": null,
    "derived": true
  },
  "elasticFiber": {
    "name": "탄성 용린 섬유",
    "tech": "용린 복합 섬유 가공법",
    "labels": [
      "압력 (%)",
      "온도 (°C)"
    ],
    "ranges": [
      [
        0,
        100,
        5
      ],
      [
        100,
        900,
        20
      ]
    ],
    "target": [
      55,
      400
    ],
    "tolerance": [
      10,
      40
    ],
    "property": "가죽의 비늘 결 사이에 탄성층을 형성해 충격을 분산한다.",
    "hint": [
      "복합 소재의 구조를 안정시키려면 초기 합성보다 압력을 높여 보자.",
      "연화 온도 부근에서 침투가 쉽다."
    ],
    "initialStock": 0,
    "purchasePrice": null,
    "derived": true
  }
};
