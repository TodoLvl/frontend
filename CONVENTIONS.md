# TodoLvl — Code Conventions

## 프로젝트 개요
현생의 Todo를 완료해 포인트를 모아 가상의 마이홈을 꾸미는 레벨업 Todo 앱.

---

## 기술 스택

| 역할 | 도구 |
|------|------|
| 프레임워크 | React 18 + Vite |
| 상태관리 | Zustand (persist middleware) |
| 애니메이션 | Framer Motion |
| 스타일링 | CSS Modules + CSS Custom Properties |
| 영속성 | localStorage (`todolvl-storage`) |
| 폰트 | Pretendard Variable |

---

## 디렉토리 구조

```
src/
├── styles/
│   ├── tokens.css       # 디자인 토큰 (색상, 타이포, 여백, 이징)
│   ├── globals.css      # 글로벌 리셋 + 유틸리티
│   └── animations.css   # 키프레임 애니메이션
│
├── store/
│   └── useGameStore.js  # Zustand 전역 스토어 (단일 스토어)
│
├── utils/
│   ├── levelSystem.js   # 레벨/EXP 계산 유틸
│   └── pointCalculator.js # 일일 포인트 계산 유틸
│
├── components/
│   ├── layout/          # Sidebar, BottomNav
│   ├── player/          # PlayerHUD
│   ├── quest/           # QuestBoard, QuestItem
│   ├── room/            # VirtualRoom
│   ├── shop/            # ItemShop
│   ├── profile/         # Profile
│   └── ui/              # Button, Modal, Toast, LevelUpEffect
│
├── App.jsx              # 루트 레이아웃 + 뷰 라우팅
└── main.jsx             # 진입점
```

---

## 네이밍 컨벤션

### 파일/폴더
- 컴포넌트: `PascalCase.jsx` (예: `QuestBoard.jsx`)
- 스타일: `PascalCase.module.css` (동일 이름)
- 훅: `useXxx.js` (예: `useGameStore.js`)
- 유틸: `camelCase.js` (예: `levelSystem.js`)

### 코드
- 컴포넌트: PascalCase 함수 (`const QuestBoard = () => {}`)
- hooks/store 선택자: 단일 셀렉터 선호 (`(s) => s.player`)
- CSS 클래스: camelCase (`.questItem`, `.expBarFill`)
- CSS 변수: `--color-`, `--space-`, `--text-` 등 prefix 분류

---

## 디자인 시스템

### 철학
- **Toss**: 군더더기 없는 클린 UI, 명확한 정보 계층
- **Apple**: 디테일한 인터랙션, 일관된 여백, 자연스러운 애니메이션
- **Solo Leveling**: 다크 테마, 보라/사이언 포인트 컬러, 시스템 UI 느낌

### 색상
- Primary: `#7c3aed` (violet)
- Accent: `#22d3ee` (cyan)
- Gold: `#f59e0b` (포인트/코인)
- 모든 색상은 `tokens.css` 의 CSS 변수 사용

### 여백
- 8px 그리드 기반: `--space-1`(4px) ~ `--space-20`(80px)
- 컴포넌트 내부 padding: `--space-4` ~ `--space-6`
- 컴포넌트 간 gap: `--space-4` ~ `--space-6`

### 타이포그래피
- 제목(h1): `--text-2xl`, `--weight-bold`, `letter-spacing: -0.02em`
- 본문: `--text-sm` ~ `--text-md`, `--weight-medium`
- 시스템 라벨: `--font-mono`, `--text-xs`, uppercase, `letter-spacing: 0.08em`

### 애니메이션 원칙
- Spring 이징 기본: `stiffness: 300-400, damping: 22-30`
- 진입: `opacity 0→1` + `y 16→0` 또는 `scale 0.9→1`
- 퇴장: `opacity 0` + 빠르게 (18ms)
- hover: `translateY(-2~3px)` 또는 `scale(1.05~1.08)`
- active/tap: `scale(0.92~0.96)`

---

## 상태 관리

### 스토어 구조 (`useGameStore`)
```
player  - level, exp, totalPoints, pointsToday, lastActiveDate
quests  - 퀘스트 배열 (id, text, completed, date)
room    - placedItems, theme, name
shop    - inventory (소유 itemId 배열)
ui      - activeView, toast, levelUpPending
```

### 규칙
- 모든 파생 상태는 컴포넌트에서 계산 (store는 원본 데이터만)
- 날짜별 퀘스트 분리: `quests.filter(q => q.date === todayKey())`
- persist는 전체 스토어에 적용 (`localStorage`)

---

## 반응형 브레이크포인트

| breakpoint | 레이아웃 |
|------------|---------|
| < 640px | 모바일: 세로 단일 컬럼, 하단 네비게이션 |
| 640~1023px | 태블릿: 약간 넓어진 모바일 레이아웃 |
| ≥ 1024px | 데스크탑: 사이드바(240px) + 메인 컨텐츠 |

---

## 포인트 시스템

| 조건 | 포인트 |
|------|---------|
| 퀘스트 1개 완료 | +10P (최대 5개) |
| 하루 3개 이상 완료 | +20P 보너스 |
| 하루 100% 달성 | +30P 보너스 |
| 하루 최대 | 100P |

포인트는 상점 아이템 구매에 사용, EXP로도 변환 (1P → 1.5 EXP).

---

## 레벨 시스템

- EXP 임계값: `100 × 1.25^(level-1)` (지수적 증가)
- 랭크: E(1~4) → D(5~9) → C(10~19) → B(20~34) → A(35~49) → S(50~74) → SS(75+)
