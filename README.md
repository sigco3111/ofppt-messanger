# 메신저 (Messenger) — 한국어판

작은 행성 위에서 편지와 소포를 배달하는 3D WebGL 탐험 어드벤처, **메신저**의 한국어 번역판입니다.

- 플레이: https://sigco3111.github.io/ofppt-messanger/
- 원본 저장소: https://github.com/elmehdi-khalda/ofppt-messanger
- 원작 게임: https://messenger.abeto.co/

---

## 이 저장소에 대해 (꼭 읽어주세요)

이 저장소는 **비공식 한국어 번역 포크**입니다.

- 원작 게임 「Messenger」는 **Abeto**(Vicente Lucendo, Michael Sungaila)가 만들고, 음악은 Kevin Colombin이 작곡했습니다. 원작의 모든 권리는 원작자에게 있습니다.
- 이 저장소의 원본 코드(elmehdi-khalda/ofppt-messanger)는 원작 게임을 Gravity 브라우저로 녹화한 뒤 Google AI Studio(Gemini)로 재제작한 **비공식 리메이크**입니다. 원본 저장소 README에는 Apache 2.0 라이선스 표기가 있으나 LICENSE 파일이 없고, 원작 게임 및 에셋에 대한 권리는 리메이크 제작자가 부여할 수 있는 범위를 넘어섭니다. 즉, **코드와 에셋의 권리 상태가 불명확합니다.**
- 한국어 번역 및 GitHub Pages 배포는 개인적인 로컬라이제이션 프로젝트의 일환으로 진행되었습니다. **원작자(Abeto) 또는 권리자가 삭제를 요청하면 이 저장소와 배포 페이지는 비공개로 전환하거나 내립니다.**

---

## 게임 소개

작고 둥근 행성의 우체부가 되어 다섯 건의 배달을 완료하는 게임입니다. 늦잠을 잔 주인공이 오늘의 배달 목록을 들고 섬 곳곳의 주민들을 만나며, 각자 사연이 담긴 다섯 개의 퀘스트를 해결합니다.

### 주민과 퀘스트

1. **승진 사다리에서 추락** — 상사에게 보낸 편지를 도로 찾아와야 하는 회사원
2. **무언가로부터 숨는 남자** — 숲속 동굴에 숨어 사는 남편에게 엽서와 옷을 전하는 심부름
3. **과학자들과 뒤바뀐 배달** — 이름이 비슷한 두 박사(프리브/프레비) 사이에서 뒤바뀐 우편물
4. **산속 사원에 바치는 공물** — 언덕을 오르기 힘든 할머니의 공물 배달
5. **바다에서 길 잃은 편지** — 바닷속 금고 상자에서 나온 수수께끼의 편지

### 탈것과 이동

- **자전거**: 이륜 아커만 조향 물리, 경사와 턱(최대 0.75m) 오르내리기, 거리 비례 페달·바퀴 회전
- **행글라이더**: 높은 곳에서 뛰어내리며 펼치는 활공, 롤 뱅킹과 속도 감쇠
- **UFO**: 자유 비행이 가능한 공중 탈것
- **보트**: 해안가 수상 이동

### 구역

중앙 광장, 캐피털 코퍼레이션, 냄새나는 폭포, 붉은 절벽 집, 숲, 루세로 공동묘지, 남자의 동굴, 산속 사원, 스컬리 해변

---

## 조작법

### 데스크톱
- 이동: W, A, S, D / 방향키
- 카메라: 마우스 드래그 / 마우스 룩 (포인터 락)
- 점프 / 글라이더 펴기: 스페이스바
- 탈것 타기/내리기: F (또는 E)
- 달리기: Shift

### 모바일 / 터치
- 왼쪽 조이스틱: 이동 및 조향
- 화면 버튼: 상호작용(타기/내리기), 점프/글라이더, 달리기 토글
- 터치 스와이프: 카메라 회전

### 언어 전환
메뉴 화면 오른쪽 위의 지구본 버튼으로 **English → العربية → 한국어** 순환 전환됩니다. 선택한 언어는 브라우저에 저장됩니다.

---

## 스크린샷

아래 이미지는 원본 저장소 README의 **원작 자료**입니다. (한국어판 실행 캡처는 추후 추가 예정)

### 지형과 탈것 물리
![Vehicle Kinematics](docs/images/screenshot-3.png)

### 게임플레이와 탈것
![Messenger Island Overview](docs/images/screenshot-1.png)

### 탐험과 환경
![World Exploration](docs/images/screenshot-2.png)

---

## 설치 및 실행

### 필요 환경
- Node.js 20.x 이상
- npm 10.x 이상

### 설치
```bash
git clone https://github.com/sigco3111/ofppt-messanger.git
cd ofppt-messanger
npm install
```

### 개발 서버
```bash
npm run dev
```

### 프로덕션 빌드
```bash
npm run build
```
빌드 결과물은 `dist/`에 생성됩니다.

---

## 기술 상세

- **렌더링**: Three.js 기반 커스텀 WebGL2 엔진, 구형(球形) 행성 월드
- **충돌**: BVH(Bounding Volume Hierarchy) 가속 구면 충돌 엔진, 워커 스레드 분리(collisionworker)
- **텍스트**: MSDF 비트맵 폰트 렌더링(meshText). 한글/아랍어처럼 내장 폰트에 없는 문자는 Canvas2D로 고해상도 비트맵을 그려 텍스처로 입히는 경로 사용(아랍어=RTL, 한국어=LTR)
- **오디오**: Web Audio API, 위치 기반 사운드
- **빌드**: Vite 8, React 19(일부), Tailwind CSS 4
- **다국어**: `src/i18n.js`의 영어 원문 키 기반 사전(en/ar/ko, 149개 항목). 대소문자·공백 정규화 맵으로 `.toUpperCase()` 처리된 문자열도 번역 매칭
- **한국어판 추가 사항**: 한국어 사전, 3개 언어 순환 토글, 한글용 LTR 캔버스 렌더링(Noto Sans KR/Malgun Gothic 폰트 스택), GitHub Pages 서브경로 배포를 위한 에셋 경로 처리(페이지 디렉터리 기준)

## 검증 상태

- 프로덕션 빌드(vite build) 통과
- 번역 사전 149키 전원 ar/ko 대응 확인, 언어 전환 동작 단위 테스트 통과
- 한글 캔버스 렌더링(타이틀/버튼/체크리스트/대화) 별도 검증 완료
- Pages 서브경로 배포 형태로 로컬 검증(에셋 404 없음)
- 3D 월드 내 한글 표시는 저사양 소프트웨어 GL 환경 한계로 실기 확인 필요

---

## 라이선스 및 크레딧

- 원작 게임: 「Messenger」 © Abeto (Vicente Lucendo, Michael Sungaila), 음악 Kevin Colombin — https://messenger.abeto.co/
- 원본 리메이크 코드: El Mehdi Khalda — https://github.com/elmehdi-khalda/ofppt-messanger (README상 Apache 2.0 표기, LICENSE 파일 없음)
- 한국어 번역: sigco3111 (비공식 번역판)
- 원작자 또는 권리자의 요청 시 이 저장소와 배포 페이지는 비공개 전환/삭제됩니다.

원본 영문 README: [README.en.md](README.en.md)
