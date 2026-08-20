// ⚠ 자동 생성 파일. 직접 편집하지 말 것.
// data/categories.json, data/features.json 을 수정한 뒤 node scripts/sync-fallback.mjs 로 재생성한다.
window.__DATA_FALLBACK__ = {
  categories: [
  {
    "id": "create",
    "name": "생성 (Create)",
    "desc": "기본 도형 및 프리미티브 메시를 새로 만드는 도구"
  },
  {
    "id": "polyedit",
    "name": "폴리곤 편집 (PolyEdit)",
    "desc": "정점·엣지·면 단위로 메시를 직접 편집하는 도구"
  },
  {
    "id": "polygroup",
    "name": "PolyGroup",
    "desc": "메시를 서브 그룹으로 나누고 그룹 단위로 다루는 도구"
  },
  {
    "id": "deform",
    "name": "디폼 / 스컬프트 (Deform)",
    "desc": "브러시·함수 기반으로 메시 형태를 변형하는 도구"
  },
  {
    "id": "transform",
    "name": "트랜스폼 (Transform)",
    "desc": "오브젝트 정렬, 피벗, 트랜스폼 굽기(Bake) 관련 도구"
  },
  {
    "id": "meshops",
    "name": "메시 연산 (MeshOps)",
    "desc": "불리언, 병합, 리메시, 단순화 등 메시를 가공하는 연산"
  },
  {
    "id": "voxel",
    "name": "복셀 (Voxel)",
    "desc": "복셀 표현으로 변환해 처리하는 불리언·블렌드·솔리디파이 도구"
  },
  {
    "id": "uv",
    "name": "UV",
    "desc": "UV 언랩, 레이아웃, 시접(Seam) 편집 도구"
  },
  {
    "id": "attributes",
    "name": "속성 / 베이킹 (Attributes & Baking)",
    "desc": "버텍스 컬러, 텍스처 베이크, 메시 속성 편집 도구"
  },
  {
    "id": "volumes",
    "name": "볼륨 변환 (Volumes)",
    "desc": "메시 ↔ 볼륨(BSP) 상호 변환 도구"
  },
  {
    "id": "geoscript",
    "name": "지오메트리 스크립트 (Geometry Script)",
    "desc": "블루프린트/파이썬으로 메시를 절차적으로 생성·수정하는 스크립팅 시스템"
  },
  {
    "id": "staticmesh",
    "name": "스태틱 메시 에디터",
    "desc": "LOD, 콜리전, 소켓, Nanite 등 모델링 결과물을 다듬는 스태틱 메시 에디터 기능"
  }
],
  features: [
  {
    "id": "create_box",
    "categoryId": "create",
    "name": "Box",
    "description": "직육면체 프리미티브를 생성한다. 폭·깊이·높이와 각 축의 분할 수를 지정할 수 있다.",
    "tags": [
      "primitive",
      "box",
      "기본도형"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "create_sphere",
    "categoryId": "create",
    "name": "Sphere",
    "description": "구체 프리미티브를 생성한다. 위도/경도 분할, 또는 박스 스피어(Box Sphere) 방식 중 선택 가능.",
    "tags": [
      "primitive",
      "sphere",
      "기본도형"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "create_cylinder",
    "categoryId": "create",
    "name": "Cylinder",
    "description": "원기둥 프리미티브를 생성한다. 상단/하단 반지름을 다르게 주면 원뿔대 형태도 만들 수 있다.",
    "tags": [
      "primitive",
      "cylinder",
      "기본도형"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "create_cone",
    "categoryId": "create",
    "name": "Cone",
    "description": "원뿔 프리미티브를 생성한다.",
    "tags": [
      "primitive",
      "cone",
      "기본도형"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "create_torus",
    "categoryId": "create",
    "name": "Torus",
    "description": "도넛 형태의 토러스 프리미티브를 생성한다. 메인 반지름과 튜브 반지름을 조절한다.",
    "tags": [
      "primitive",
      "torus",
      "기본도형"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "create_arrow",
    "categoryId": "create",
    "name": "Arrow",
    "description": "방향 표시용 화살표 메시를 생성한다. 레벨 마킹이나 가이드 용도로 사용.",
    "tags": [
      "primitive",
      "arrow",
      "가이드"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "create_stairs",
    "categoryId": "create",
    "name": "Stairs",
    "description": "직선/나선 계단 메시를 파라메트릭하게 생성한다. 단 수, 단 높이, 폭 등을 조절.",
    "tags": [
      "primitive",
      "stairs",
      "레벨디자인"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "create_disc",
    "categoryId": "create",
    "name": "Disc",
    "description": "원판형 메시를 생성한다. 안쪽 반지름을 주면 링 형태도 가능.",
    "tags": [
      "primitive",
      "disc"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "poly_extrude",
    "categoryId": "polyedit",
    "name": "Extrude",
    "description": "선택한 면을 돌출시켜 새로운 볼륨을 만든다. 법선 방향, 균등 방향 등 돌출 방식을 선택할 수 있다.",
    "tags": [
      "extrude",
      "면편집"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "poly_inset_outset",
    "categoryId": "polyedit",
    "name": "Inset / Outset",
    "description": "선택한 면을 안쪽(Inset) 또는 바깥쪽(Outset)으로 축소·확장하여 새 면을 삽입한다.",
    "tags": [
      "inset",
      "outset",
      "면편집"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "poly_bevel",
    "categoryId": "polyedit",
    "name": "Bevel",
    "description": "선택한 엣지나 면의 모서리를 깎아 챔퍼(경사) 면을 만든다.",
    "tags": [
      "bevel",
      "챔퍼"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "poly_bridge",
    "categoryId": "polyedit",
    "name": "Bridge Edges",
    "description": "서로 다른 두 엣지 루프 사이를 면으로 이어 붙인다.",
    "tags": [
      "bridge",
      "엣지"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "poly_weld",
    "categoryId": "polyedit",
    "name": "Weld Edges",
    "description": "인접한 두 엣지를 하나로 병합하여 메시를 매니폴드 상태로 정리한다.",
    "tags": [
      "weld",
      "정리"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "poly_edgeloop",
    "categoryId": "polyedit",
    "name": "Insert Edge Loop",
    "description": "메시를 감싸는 엣지 루프를 삽입하여 디테일을 추가할 분할선을 만든다.",
    "tags": [
      "edgeloop",
      "분할"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "poly_cutfaces",
    "categoryId": "polyedit",
    "name": "Cut Faces (Plane Cut)",
    "description": "평면 기준으로 면을 잘라 새로운 엣지 루프를 생성한다.",
    "tags": [
      "cut",
      "plane"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "poly_flip",
    "categoryId": "polyedit",
    "name": "Flip Normals / Orientation",
    "description": "선택한 면 또는 전체 메시의 법선 방향을 뒤집는다.",
    "tags": [
      "normal",
      "flip"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "pg_edit",
    "categoryId": "polygroup",
    "name": "PolyGroup Edit",
    "description": "면을 선택해 PolyGroup에 수동으로 할당하거나 새 그룹으로 분리한다.",
    "tags": [
      "polygroup",
      "그룹편집"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "pg_paint",
    "categoryId": "polygroup",
    "name": "PolyGroup Paint",
    "description": "브러시로 표면을 칠해 PolyGroup을 지정한다.",
    "tags": [
      "polygroup",
      "브러시"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "pg_from_angle",
    "categoryId": "polygroup",
    "name": "Auto PolyGroups (Angle)",
    "description": "면 사이 각도 임계값을 기준으로 자동으로 PolyGroup을 분리한다. 하드 서피스 정리에 유용.",
    "tags": [
      "polygroup",
      "자동화"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "pg_from_uv",
    "categoryId": "polygroup",
    "name": "PolyGroups from UV Islands",
    "description": "UV 아일랜드 경계를 기준으로 PolyGroup을 생성한다.",
    "tags": [
      "polygroup",
      "uv"
    ],
    "ueVersion": "5.1+",
    "verified": false,
    "images": []
  },
  {
    "id": "pg_to_selection",
    "categoryId": "polygroup",
    "name": "PolyGroup → Selection",
    "description": "특정 PolyGroup 전체를 한 번에 선택 상태로 변환한다.",
    "tags": [
      "polygroup",
      "선택"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "deform_sculpt",
    "categoryId": "deform",
    "name": "Sculpt",
    "description": "브러시로 표면을 밀고 당겨 자유 형태로 조소하듯 편집한다. Move/Pull/Push 등 브러시 모드 지원.",
    "tags": [
      "sculpt",
      "브러시"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "deform_smooth",
    "categoryId": "deform",
    "name": "Smooth Brush",
    "description": "브러시가 지나간 영역의 표면을 매끄럽게 완화한다.",
    "tags": [
      "smooth",
      "브러시"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "deform_inflate",
    "categoryId": "deform",
    "name": "Inflate / Pinch",
    "description": "표면을 부풀리거나(Inflate) 모아서(Pinch) 볼륨감을 조절하는 브러시.",
    "tags": [
      "inflate",
      "pinch",
      "브러시"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "deform_bend",
    "categoryId": "deform",
    "name": "Bend",
    "description": "지정한 축을 기준으로 메시를 구부린다.",
    "tags": [
      "bend",
      "함수변형"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "deform_twist",
    "categoryId": "deform",
    "name": "Twist",
    "description": "지정한 축을 중심으로 메시를 비튼다.",
    "tags": [
      "twist",
      "함수변형"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "deform_taper",
    "categoryId": "deform",
    "name": "Taper",
    "description": "메시의 한쪽 끝을 좁히거나 넓혀 원뿔형으로 변형한다.",
    "tags": [
      "taper",
      "함수변형"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "deform_displace",
    "categoryId": "deform",
    "name": "Displace (Map/Noise)",
    "description": "노이즈나 텍스처 맵을 기준으로 표면을 변위시켜 디테일을 추가한다.",
    "tags": [
      "displace",
      "노이즈"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "tf_align",
    "categoryId": "transform",
    "name": "Align Objects",
    "description": "여러 오브젝트를 선택된 기준(바운드박스, 피벗 등)에 맞춰 정렬한다.",
    "tags": [
      "align",
      "정렬"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "tf_edit_pivot",
    "categoryId": "transform",
    "name": "Edit Pivot",
    "description": "메시의 피벗 위치와 회전을 편집한다.",
    "tags": [
      "pivot"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "tf_bake_transform",
    "categoryId": "transform",
    "name": "Bake Transform",
    "description": "오브젝트의 트랜스폼(위치/회전/스케일)을 메시 정점 데이터에 구워 넣고 트랜스폼을 초기화한다.",
    "tags": [
      "bake",
      "transform"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "tf_transform_tool",
    "categoryId": "transform",
    "name": "Transform (Gizmo) Tool",
    "description": "이동/회전/스케일 기즈모로 선택 요소(정점·면·오브젝트)를 직접 조작한다.",
    "tags": [
      "gizmo",
      "이동"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "mo_boolean",
    "categoryId": "meshops",
    "name": "Boolean",
    "description": "두 메시 간 합집합/교집합/차집합 연산을 수행한다.",
    "tags": [
      "boolean",
      "csg"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "mo_trim",
    "categoryId": "meshops",
    "name": "Trim",
    "description": "한 메시로 다른 메시를 잘라내되, 잘리는 쪽 메시의 볼륨 폐쇄를 유지하지 않는 연산.",
    "tags": [
      "trim",
      "cut"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "mo_mirror",
    "categoryId": "meshops",
    "name": "Mirror",
    "description": "지정한 평면을 기준으로 메시를 대칭 복제한다.",
    "tags": [
      "mirror",
      "대칭"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "mo_merge",
    "categoryId": "meshops",
    "name": "Merge",
    "description": "여러 개의 메시를 하나의 메시 애셋으로 병합한다.",
    "tags": [
      "merge",
      "병합"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "mo_simplify",
    "categoryId": "meshops",
    "name": "Simplify",
    "description": "폴리곤 수를 줄여 메시를 단순화한다. 목표 삼각형 수나 퍼센트로 조절.",
    "tags": [
      "simplify",
      "최적화",
      "lod"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "mo_remesh",
    "categoryId": "meshops",
    "name": "Remesh",
    "description": "균일한 삼각형 밀도로 메시 토폴로지를 재구성한다. 스컬프팅 전처리에 자주 사용.",
    "tags": [
      "remesh",
      "토폴로지"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "mo_subdivide",
    "categoryId": "meshops",
    "name": "Subdivide",
    "description": "메시를 세분화하여 폴리곤 밀도를 높인다.",
    "tags": [
      "subdivide",
      "세분화"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "mo_fillholes",
    "categoryId": "meshops",
    "name": "Fill Holes",
    "description": "메시의 뚫린 구멍(경계 루프)을 자동으로 면을 채워 매니폴드로 복구한다.",
    "tags": [
      "repair",
      "hole"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "mo_selfunion",
    "categoryId": "meshops",
    "name": "Self Union",
    "description": "자기 자신과 겹치는 메시 부분을 병합하여 매니폴드 솔리드로 만든다.",
    "tags": [
      "boolean",
      "repair"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "vx_boolean",
    "categoryId": "voxel",
    "name": "Voxel Boolean",
    "description": "메시를 복셀화한 뒤 불리언 연산을 수행해 비매니폴드 입력에도 안정적으로 결과를 얻는다.",
    "tags": [
      "voxel",
      "boolean"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "vx_blend",
    "categoryId": "voxel",
    "name": "Voxel Blend",
    "description": "복셀 표현을 이용해 두 메시를 유기적으로 블렌딩(합성)한다.",
    "tags": [
      "voxel",
      "blend"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "vx_solidify",
    "categoryId": "voxel",
    "name": "Voxel Solidify",
    "description": "속이 빈 메시나 열린 메시를 복셀화해 두께가 있는 솔리드로 변환한다.",
    "tags": [
      "voxel",
      "solidify"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "vx_morphology",
    "categoryId": "voxel",
    "name": "Voxel Morphology",
    "description": "복셀 팽창/침식 연산으로 메시를 두껍게 하거나 얇게 만든다.",
    "tags": [
      "voxel",
      "morphology"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "uv_unwrap",
    "categoryId": "uv",
    "name": "UV Unwrap",
    "description": "지정한 시접(Seam)을 기준으로 메시 표면을 평면 UV로 펼친다.",
    "tags": [
      "uv",
      "unwrap"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "uv_layout",
    "categoryId": "uv",
    "name": "UV Layout",
    "description": "여러 UV 아일랜드를 UV 공간 안에 자동/수동으로 배치하고 팩킹한다.",
    "tags": [
      "uv",
      "layout",
      "packing"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "uv_seam_edit",
    "categoryId": "uv",
    "name": "Seam Edit",
    "description": "UV 시접 엣지를 추가·제거하며 언랩 결과를 조정한다.",
    "tags": [
      "uv",
      "seam"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "uv_transfer",
    "categoryId": "uv",
    "name": "Transfer UVs",
    "description": "한 메시의 UV를 형태가 유사한 다른 메시로 전이시킨다.",
    "tags": [
      "uv",
      "transfer"
    ],
    "ueVersion": "5.1+",
    "verified": false,
    "images": []
  },
  {
    "id": "uv_recompute",
    "categoryId": "uv",
    "name": "Recompute UVs",
    "description": "기존 PolyGroup이나 아일랜드 구조를 유지한 채 UV를 재계산해 왜곡을 줄인다.",
    "tags": [
      "uv",
      "recompute"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "at_bake_texture",
    "categoryId": "attributes",
    "name": "Bake Texture",
    "description": "하이폴리 메시의 디테일(노멀, AO 등)을 로우폴리 메시의 텍스처로 굽는다.",
    "tags": [
      "bake",
      "texture",
      "normal"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "at_bake_vertex",
    "categoryId": "attributes",
    "name": "Bake Vertex Colors",
    "description": "AO, 커버쳐 등 계산된 값을 버텍스 컬러 채널에 굽는다.",
    "tags": [
      "bake",
      "vertexcolor"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "at_mesh_attr_paint",
    "categoryId": "attributes",
    "name": "Mesh Attribute Paint",
    "description": "브러시로 임의의 정점 속성(가중치 등)을 페인팅한다.",
    "tags": [
      "attribute",
      "paint"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "at_attribute_editor",
    "categoryId": "attributes",
    "name": "Attribute Editor",
    "description": "메시에 붙은 커스텀 속성(노멀, 컬러, 머티리얼 ID 등)을 확인하고 편집한다.",
    "tags": [
      "attribute",
      "editor"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "vol_mesh_to_volume",
    "categoryId": "volumes",
    "name": "Mesh to Volume",
    "description": "스태틱 메시를 BSP 기반 볼륨 액터로 변환한다.",
    "tags": [
      "volume",
      "bsp"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "vol_volume_to_mesh",
    "categoryId": "volumes",
    "name": "Volume to Mesh",
    "description": "볼륨 액터를 편집 가능한 스태틱/다이나믹 메시로 변환한다.",
    "tags": [
      "volume",
      "mesh"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "gs_dynamic_mesh_actor",
    "categoryId": "geoscript",
    "name": "Dynamic Mesh Actor",
    "description": "런타임/에디터에서 지오메트리 스크립트로 절차적으로 생성·수정 가능한 메시 액터.",
    "tags": [
      "geometryscript",
      "runtime"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "gs_bp_functions",
    "categoryId": "geoscript",
    "name": "Geometry Script Blueprint 함수 라이브러리",
    "description": "메시 생성, 불리언, 리메시 등의 모델링 연산을 블루프린트 노드로 절차적으로 호출한다.",
    "tags": [
      "geometryscript",
      "blueprint"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "gs_python_editor_scripting",
    "categoryId": "geoscript",
    "name": "Python Editor Scripting",
    "description": "Python API로 모델링 도구를 스크립트화해 배치 작업이나 자동화 파이프라인을 구성한다.",
    "tags": [
      "python",
      "automation"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "sm_lod",
    "categoryId": "staticmesh",
    "name": "LOD 생성/관리",
    "description": "자동 감소 또는 수동 임포트로 여러 LOD 레벨을 구성하고 전환 거리를 설정한다.",
    "tags": [
      "lod",
      "최적화"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "sm_collision",
    "categoryId": "staticmesh",
    "name": "콜리전 생성",
    "description": "박스/캡슐/컨벡스 헐 등 단순 콜리전을 자동 생성하거나 수동으로 편집한다.",
    "tags": [
      "collision",
      "물리"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "sm_socket",
    "categoryId": "staticmesh",
    "name": "소켓 (Socket)",
    "description": "다른 액터/이펙트를 부착할 기준점인 소켓을 메시에 추가한다.",
    "tags": [
      "socket",
      "부착"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  },
  {
    "id": "sm_nanite",
    "categoryId": "staticmesh",
    "name": "Nanite 설정",
    "description": "메시에 Nanite 가상화 지오메트리를 활성화하고 폴백/디스플레이스먼트 옵션을 설정한다.",
    "tags": [
      "nanite",
      "렌더링"
    ],
    "ueVersion": "5.0+",
    "verified": false,
    "images": []
  }
]
};
