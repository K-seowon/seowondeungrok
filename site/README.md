# 「서원등록 청원 이야기」 사이트 파일

Omeka S 4.2 사이트 「서원등록 청원 이야기」(slug `seowondungrok`)의 테마와 그래프 데이터 생성 스크립트다.

- `omeka-theme/` : Omeka S 테마 `seowondeungrok`. Omeka의 `themes/seowondeungrok/`에 그대로 넣는다.
  - `asset/js/sd-home.js` : 홈(지도 괘도, 족자)
  - `asset/js/sd-graph.js` : 서원 그래프, 인물 그래프와 인물 지도
  - `asset/js/sd.js` : 서원·인물 검색
  - `asset/data/` : 정본 TTL에서 만든 그래프 데이터(`graphs/S###.json`, `people/P####.json`, 목록 JSON)
- `scripts/` : 정본 TTL(`datasets/seowondeungrok.ttl`)에서 `asset/data/`를 만드는 스크립트.
  - `gen.py` : 서원별 그래프와 `seowon-list.json`
  - `gen_person.py` : 인물별 그래프와 `person-list.json`
  - `coords_map.json` : 서원 ID → Omeka 아이템 번호·좌표
  - 스크립트 안의 파일 경로(정본 TTL, 번역문 JSON)는 작업 환경에 맞게 고쳐서 쓴다.

정본을 고치면: 정본 TTL 수정 → Omeka 아이템 수정 → `scripts/`로 `asset/data/` 다시 만들기 순서로 반영한다.
