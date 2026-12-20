# 트리븐 센텀 — 분양 안내 페이지

부산 해운대구 반여동 **트리븐 센텀**(총 1,644세대 · 1단지 852세대 · 2단지 792세대,
전용 75·84A·84B·84C·114㎡)의 분양 안내와 관심고객 등록·방문예약을 위한
**정적(static) 원페이지 사이트**입니다. 빌드 과정이 없는 순수 HTML/CSS/JS이므로
폴더를 그대로 업로드하면 동작합니다.

- 대표문의 **1668-0123** (사이트 전체의 표시 번호·`tel:` 링크·문자 링크 모두 이 번호로 통일)
- 공개 주소: **https://gunpilha.github.io/trivn-centum/**

---

## 1. 파일 구성

```
trivn-centum/
├─ index.html            본문 (섹션·문구·표·모달)
├─ styles.css            디자인 / 반응형
├─ script.js             동작 + 설정값(SITE_CONFIG)
├─ robots.txt            검색 로봇 안내
├─ sitemap.xml           사이트맵
├─ README.md             이 문서
└─ assets/
   ├─ favicon.svg           파비콘
   ├─ og-image.jpg          SNS 공유 썸네일 (1200×630)
   ├─ hero-aerial-2400/1200.jpg   메인 히어로 항공조감도
   ├─ render-1.jpg, render-2.jpg  1·2단지 노을 조감도
   ├─ aerial-1.jpg, aerial-2.jpg  1·2단지 주간 조감도
   ├─ park.jpg, park-map.jpg      명장예술공원 조감도·조성 계획도
   ├─ map-master.jpg              명장공원×센텀2지구 입지 일러스트
   ├─ location-satellite.jpg      입지 위성지도
   ├─ location-map.jpg            광역 입지도
   ├─ location-radius.jpg         사업지 반경 지도
   ├─ map-site.jpg, map-sample.jpg  현장·견본주택 약도
   ├─ siteplan-1.jpg, siteplan-2.jpg  1·2단지 동별배치도
   ├─ landscape-1.jpg, landscape-2.jpg  1·2단지 조경시설 계획도
   ├─ plan-75/84a/84b/84c/114.jpg  타입별 평면도
   ├─ iso-75/84a/84b/84c/114.jpg   타입별 입체도
   ├─ comm-*.jpg, comm2-*.jpg     커뮤니티 시설 이미지
   ├─ centum2-map.jpg, centum2-nearby.jpg, centum2-effect.jpg  센텀2지구 자료
   └─ park-refs.jpg               조경 참고 이미지
```

이미지는 모두 `assets/` 안에 있어 외부 사이트가 없어도 표시됩니다.
(폰트는 Google Fonts의 Jost · Noto Sans KR · Noto Serif KR을 불러오며, 차단 시 시스템 폰트로 대체됩니다.)

---

## 2. 페이지 구성 (섹션 순서)

| 섹션 | id | 내용 |
|---|---|---|
| 히어로 | `#home` | GRAND OPENING · 공원을 가진 새로운 센텀시티 · 핵심 수치 4종 |
| CALENDAR | `#schedule` | 분양·방문예약 안내 4단계 + 견본주택 방문 예약 이벤트 |
| OVERVIEW | `#overview` | 사업개요(대지위치·세대수·주택형·시공/시행) · 1·2단지 조감도 · 1·2단지 사업개요 표 |
| PERFECT PLAN | `#plan` | 단지설계 4대 특장점 · 1·2단지 동별배치도 |
| PERFECT LANDSCAPE | `#landscape` | 명장예술공원(약 78만㎡) · 4개 테마 · 정영선 조경가 · 단지 조경시설 |
| PERFECT COMMUNITY | `#community` | 1·2단지 커뮤니티 면적 · 시설 이미지 7컷 · 시설 목록 |
| UNIT PLAN | `#unit` | 탭 3종(평면안내 / 세대 특화 / 시스템) · 타입 탭 5종(75·84A·84B·84C·114) · 주택형별 세대수 표 |
| Perfect LOCATION | `#location` | 입지 지도 · TRAFFIC/VISION/EDUCATION/INFRA · 센텀2지구 EFFECT(3단계·통계) · 제2센텀선 |
| Perfect APARTMENT | `#premium` | 6가지 프리미엄 슬라이더 |
| CONTACT US | `#contact` | 현장·견본주택 약도와 지도 링크 · 대표번호 CTA |
| 푸터 | — | 시행수탁·시공·시행위탁 · 유의사항 · 개인정보 처리방침 |

### 인터랙션

- 헤더 스크롤 상태 전환, 스크롤 진행바, 현재 섹션 표시(스크롤 스파이), 모바일 드로어 메뉴
- 첫 방문 이벤트 팝업(하루 한 번, `localStorage` 키 `trivn-centum-popup-date`)
- 평면안내 탭 · 타입 탭, 프리미엄 슬라이더(자동 재생·좌우 버튼·점·스와이프)
- 이미지 확대(라이트박스), 회전 뱃지(`VIEW MORE`)
- 관심고객 등록 모달 폼(검증·휴대전화 자동 하이픈·개인정보 안내), 결과 안내 모달
- 우측 빠른 메뉴(데스크톱) / 하단 고정 바(모바일)

---

## 3. 관심고객 등록 폼 연결

현재 `script.js` 맨 위 `SITE_CONFIG.formEndpoint` 가 **비어 있어**, 제출하면
입력 내용을 그대로 담은 **문자로 보내기(`sms:16680123`)** 와 **전화 상담(1668-0123)**
안내 창이 뜹니다. (정적 사이트에서도 상담이 끊기지 않도록 넣어 둔 안전장치입니다.)

`SITE_CONFIG.formEndpoint` 에 주소를 넣으면 그대로 실제 접수가 됩니다.

```js
const SITE_CONFIG = {
  phone: '1668-0123',
  formEndpoint: '',            // ← Formspree / Google Apps Script 웹앱 / 자체 API 주소
  formMethod: 'no-cors',       // Google Apps Script는 'no-cors' 유지
  formContentType: 'application/json',
  ...
};
```

- 접수 데이터(JSON): `name`, `phone`, `type`, `visitDate`, `memo`, `agree`, `agreeMarketing`, `page`, `submittedAt`
- Google Apps Script를 쓸 경우 새 스프레드시트에 연결된 웹앱을 만들어 주소를 넣으면 됩니다.
  (에코델타시티용 기존 시트와 섞이지 않도록 **별도 시트·웹앱** 사용을 권장합니다.)

---

## 4. 배포 (GitHub Pages 하위 경로)

이 폴더는 `Gunpilha/gunpilha.github.io` 저장소의 `trivn-centum/` 경로에 올라가
**https://gunpilha.github.io/trivn-centum/** 로 열립니다. 루트의 `index.html`(에코델타시티
리다이렉트)·`deuktemlab/`·`robots.txt`·네이버 소유확인 파일은 건드리지 않습니다.

`index.html` 의 `canonical`·`og:url`·`og:image`·JSON-LD, `robots.txt`, `sitemap.xml` 의
주소는 위 공개 주소로 맞춰져 있습니다. 다른 도메인으로 옮길 때는 이 주소들을 함께 바꾸세요.

---

## 5. 참고 · 유의사항

- 원자료: 두산에너빌리티 「트리븐 센텀 상품 교육자료(2026.10)」, 「트리븐 부동산 상담분」,
  「트리븐 센텀2지구 효과」 PDF 및 기존 안내 사이트(`trivn-centumm.qshop.ai`)를 참고했습니다.
- 개발계획·사업내용은 홍보 자료를 정리한 것으로 실제와 다를 수 있으며, 사업 추진 여건에 따라
  변경·지연·취소될 수 있습니다. 공식 분양일정·분양가는 견본주택과 대표번호 1668-0123으로 확인하세요.
- 기존 안내 사이트의 번호(`1661-7401`)는 사용하지 않고 **1668-0123** 으로 통일했습니다.
- 교육자료의 대외비 항목(층별 분양가·계약조건 등)은 넣지 않았습니다.
