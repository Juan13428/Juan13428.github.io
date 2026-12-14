const NPC_ORDERS = [
  {
    "id": "rookie",
    "npc": "루카",
    "role": "신입 모험가",
    "title": "첫 모험의 검",
    "story": "첫 원정을 떠나기 전에 믿을 만한 검을 마련하고 싶어요.",
    "kind": "장검",
    "stats": {
      "hard": 35
    },
    "reward": 100,
    "rep": 1
  },
  {
    "id": "guard",
    "npc": "엘린",
    "role": "왕국 경비대장",
    "title": "충격을 견디는 방어구",
    "story": "마물의 돌진을 막을 수 있는 방어구가 필요합니다.",
    "kind": "가죽 방어구",
    "stats": {
      "tough": 65
    },
    "reward": 160,
    "rep": 2,
    "requires": [
      "rookie"
    ]
  },
  {
    "id": "mage",
    "npc": "세라",
    "role": "마력 연구자",
    "title": "냉기를 품은 공명검",
    "story": "서리 결정의 냉기를 수지에 고정할 수 있다면 마력 손실을 줄일 수 있을 거예요.",
    "kind": "장검",
    "weapon": "서리 공명검",
    "tech": "frostResin",
    "stats": {
      "magic": 45
    },
    "reward": 260,
    "rep": 3,
    "requires": [
      "rookie"
    ]
  },
  {
    "id": "miner",
    "npc": "바르트",
    "role": "화산 광부",
    "title": "열을 저장하는 검",
    "story": "화염석의 열을 견디는 금속 구조를 연구해 주시오.",
    "kind": "장검",
    "weapon": "축열 화염검",
    "tech": "emberAlloy",
    "stats": {
      "hard": 45
    },
    "reward": 280,
    "rep": 3,
    "requires": [
      "guard"
    ]
  },
  {
    "id": "hunter",
    "npc": "리안",
    "role": "용 사냥꾼",
    "title": "용린의 탄성",
    "story": "용의 비늘 결에 탄성층을 더하면 강한 충격도 견딜 수 있겠지.",
    "kind": "장검",
    "weapon": "탄성 용린 섬유검",
    "tech": "elasticFiber",
    "stats": {
      "tough": 45
    },
    "reward": 300,
    "rep": 3,
    "requires": [
      "guard"
    ]
  }
];
