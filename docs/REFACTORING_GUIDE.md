# Miho Assistant - 리팩터링 가이드

## 📊 현재 프로젝트 분석 결과

### 🔴 Critical - 즉시 수정 필요

#### 1. 중복 컴포넌트 파일 (코드 중복)

```
components/
├── Button.jsx          ← 레거시 (삭제 필요)
├── Button.css          ← 레거시 (삭제 필요)
├── Input.jsx           ← 레거시 (삭제 필요)
├── Input.css           ← 레거시 (삭제 필요)
└── common/
    ├── Button/         ← 새 버전 (CSS Module) ✅
    └── Input/          ← 새 버전 (CSS Module) ✅
```

**문제점:**
- 동일한 기능의 컴포넌트가 2개 존재
- 어느 것을 import해야 할지 혼란
- 유지보수 시 둘 다 수정해야 함

**해결 방법:**
```bash
# 삭제해야 할 파일
rm components/Button.jsx
rm components/Button.css
rm components/Input.jsx
rm components/Input.css
```

---

### 🟠 High - 구조 개선 필요

#### 2. 일관되지 않은 스타일 관리

**현재 상태:**
```
src/
├── components/
│   ├── Header.css              # 일반 CSS
│   ├── Layout.css              # 일반 CSS
│   ├── LoadingSpinner.css      # 일반 CSS
│   ├── common/
│   │   └── Button/
│   │       └── Button.module.css   # CSS Module ✅
│   └── ui/
│       └── FeatureCard.css     # 일반 CSS
├── pages/
│   ├── AdminPages.css          # 페이지별 CSS
│   └── AuthPages.css           # 페이지별 CSS
└── styles/
    ├── globals.css             # 전역 CSS
    └── Home.css                # 페이지 CSS (왜 여기?)
```

**문제점:**
- CSS Module과 일반 CSS가 혼재
- 스타일 파일 위치가 일관되지 않음
- 클래스명 충돌 위험

**해결 방법 (권장):**
```
src/
├── components/
│   ├── layout/
│   │   ├── Header/
│   │   │   ├── Header.jsx
│   │   │   ├── Header.module.css   # CSS Module로 통일
│   │   │   └── index.js
│   │   └── Layout/
│   └── common/                     # CSS Module 사용
├── pages/                          # 페이지별 CSS는 여기에
│   ├── Home/
│   │   ├── Home.jsx
│   │   └── Home.module.css
│   └── Admin/
│       ├── AdminUsers.jsx
│       └── AdminUsers.module.css
└── styles/
    └── globals.css                 # 전역 변수, 리셋만
```

---

#### 3. 컴포넌트 폴더 구조 문제

**현재 상태:**
```
components/
├── Button.jsx              # 루트에 산발적으로
├── Header.jsx              # 레이아웃 컴포넌트인데 루트에
├── Layout.jsx              # 레이아웃 컴포넌트인데 루트에
├── LoadingSpinner.jsx      # 공통 컴포넌트인데 루트에
├── common/                 # 공통 UI 컴포넌트
│   ├── Button/
│   ├── Card/
│   └── ...
├── guards/                 # 라우팅 가드
└── ui/                     # ??? common과 차이점?
    ├── FeatureCard.jsx
    ├── SectionHeader.jsx   # common/SectionTitle과 유사
    └── ...
```

**문제점:**
- `common/`과 `ui/` 폴더의 역할 구분 불명확
- `SectionHeader`와 `SectionTitle`이 비슷한 기능
- 레이아웃 컴포넌트가 루트에 산재

**권장 구조:**
```
components/
├── common/                 # 범용 UI 컴포넌트 (디자인 시스템)
│   ├── Button/
│   ├── Input/
│   ├── Card/
│   ├── Badge/
│   ├── Text/
│   ├── SectionTitle/       # SectionHeader 통합
│   ├── LoadingSpinner/     # 이동
│   └── index.js
├── layout/                 # 레이아웃 관련
│   ├── Header/
│   ├── Footer/
│   ├── Layout/
│   ├── Sidebar/
│   └── index.js
├── guards/                 # 라우팅 가드
│   ├── ProtectedRoute.jsx
│   ├── AdminRoute.jsx
│   ├── GuestRoute.jsx
│   └── index.js
└── features/               # 기능별 컴포넌트 (페이지 특화)
    ├── home/
    │   ├── HeroSection.jsx
    │   ├── FeatureCard.jsx
    │   ├── RoadmapTimeline.jsx
    │   └── TechBadge.jsx
    └── admin/
        ├── UserTable.jsx
        └── UserStatsCard.jsx
```

---

### 🟡 Medium - 개선 권장

#### 4. AuthContext 관심사 분리

**현재 상태:**
- AuthContext가 인증 상태 + Mock 로직 + localStorage 관리 모두 담당
- 실제 API 연동 시 많은 수정 필요

**권장 분리:**
```javascript
// services/authService.js - API 호출 담당
export const authService = {
  login: async (credentials) => { /* API 호출 */ },
  logout: async () => { /* API 호출 */ },
  signup: async (userData) => { /* API 호출 */ },
  refreshToken: async () => { /* 토큰 갱신 */ },
};

// hooks/useAuthStorage.js - 토큰/사용자 저장 담당
export function useAuthStorage() {
  const saveUser = (user) => { /* localStorage */ };
  const getUser = () => { /* localStorage */ };
  const clearUser = () => { /* localStorage */ };
  return { saveUser, getUser, clearUser };
}

// contexts/AuthContext.jsx - 상태 관리만 담당
export function AuthProvider({ children }) {
  // authService와 useAuthStorage 조합
}
```

---

#### 5. 페이지별 CSS 분리 불일치

**현재 상태:**
```
pages/
├── Home.jsx           # CSS는 styles/Home.css에
├── Login.jsx          # CSS는 pages/AuthPages.css에
├── Signup.jsx         # CSS는 pages/AuthPages.css에 (공유)
├── Dashboard.jsx      # CSS는 pages/Dashboard.css에
└── AdminUsers.jsx     # CSS는 pages/AdminPages.css에
```

**권장:**
```
pages/
├── Home/
│   ├── Home.jsx
│   ├── Home.module.css
│   └── index.js
├── Auth/
│   ├── Login.jsx
│   ├── Signup.jsx
│   ├── Auth.module.css      # 공유 스타일
│   └── index.js
├── Dashboard/
│   ├── Dashboard.jsx
│   ├── Dashboard.module.css
│   └── index.js
└── Admin/
    ├── AdminUsers.jsx
    ├── AdminUsers.module.css
    └── index.js
```

---

#### 6. UI 컴포넌트 중복

**중복 발견:**
```
components/ui/SectionHeader.jsx    ↔    components/common/SectionTitle/
```

**해결:**
- `SectionHeader` 삭제
- `SectionTitle`로 통일
- Home.jsx에서 import 경로 변경

---

### 🟢 Low - 코드 품질 개선

#### 7. Import 경로 개선 (Path Alias)

**현재:**
```javascript
import Button from '../../../components/common/Button';
import { useAuth } from '../../contexts/AuthContext';
```

**권장 (vite.config.js 설정):**
```javascript
// vite.config.js
export default defineConfig({
  resolve: {
    alias: {
      '@': '/src',
      '@components': '/src/components',
      '@pages': '/src/pages',
      '@hooks': '/src/hooks',
      '@contexts': '/src/contexts',
      '@api': '/src/api',
      '@utils': '/src/utils',
    },
  },
});

// 사용
import { Button } from '@components/common';
import { useAuth } from '@contexts/AuthContext';
```

---

#### 8. 상수 분리

**현재 (AuthContext.jsx에 내장):**
```javascript
export const USER_ROLES = {
  GUEST: 'GUEST',
  USER: 'USER',
  ADMIN: 'ADMIN',
};
```

**권장:**
```
src/
└── constants/
    ├── roles.js
    ├── routes.js
    ├── apiEndpoints.js
    └── index.js
```

---

## 📋 리팩터링 우선순위

| 순위 | 항목 | 난이도 | 영향도 | 예상 시간 |
|------|------|--------|--------|----------|
| 1 | 레거시 Button/Input 삭제 | 쉬움 | 높음 | 10분 |
| 2 | ui/SectionHeader 삭제 | 쉬움 | 중간 | 15분 |
| 3 | Layout 컴포넌트 폴더 이동 | 중간 | 중간 | 30분 |
| 4 | LoadingSpinner common으로 이동 | 쉬움 | 낮음 | 10분 |
| 5 | Path Alias 설정 | 중간 | 중간 | 20분 |
| 6 | 페이지 폴더 구조 개편 | 어려움 | 높음 | 1시간 |
| 7 | AuthContext 분리 | 어려움 | 중간 | 1시간 |
| 8 | CSS → CSS Module 통일 | 중간 | 중간 | 2시간 |

---

## 🛠️ 즉시 실행 가능한 작업

### 1단계: 중복 파일 삭제

```bash
# 레거시 컴포넌트 삭제
del src\components\Button.jsx
del src\components\Button.css
del src\components\Input.jsx
del src\components\Input.css

# 중복 UI 컴포넌트 삭제
del src\components\ui\SectionHeader.jsx
del src\components\ui\SectionHeader.css
```

### 2단계: Import 경로 수정

기존 `import Button from '../components/Button'`을
`import { Button } from '../components/common'`으로 변경

### 3단계: Home.jsx 수정

```javascript
// Before
import { SectionHeader } from '../components/ui';

// After
import { SectionTitle } from '../components/common';
```

---

## 📁 최종 권장 프로젝트 구조

```
src/
├── api/                        # API 모듈
│   ├── axiosInstance.js
│   ├── authApi.js
│   ├── userApi.js
│   ├── adminApi.js
│   └── index.js
├── assets/                     # 정적 리소스
├── components/
│   ├── common/                 # 공통 UI (디자인 시스템)
│   │   ├── Button/
│   │   ├── Input/
│   │   ├── Card/
│   │   ├── Badge/
│   │   ├── Text/
│   │   ├── LoadingSpinner/
│   │   └── index.js
│   ├── layout/                 # 레이아웃
│   │   ├── Header/
│   │   ├── Footer/
│   │   ├── Layout/
│   │   └── index.js
│   ├── guards/                 # 라우팅 가드
│   │   └── index.js
│   └── features/               # 기능별 컴포넌트
│       ├── home/
│       └── admin/
├── constants/                  # 상수
│   ├── roles.js
│   ├── routes.js
│   └── index.js
├── contexts/                   # React Context
│   └── AuthContext.jsx
├── hooks/                      # 커스텀 훅
│   ├── useForm.js
│   ├── useAdminUsers.js
│   └── index.js
├── pages/                      # 페이지 컴포넌트
│   ├── Home/
│   ├── Auth/
│   ├── Dashboard/
│   └── Admin/
├── services/                   # 비즈니스 로직 (신규)
│   └── authService.js
├── styles/                     # 전역 스타일
│   └── globals.css
├── utils/                      # 유틸리티
│   ├── validators.js
│   └── index.js
├── App.jsx
└── main.jsx
```

---

## ✅ 체크리스트

- [ ] 레거시 Button/Input 파일 삭제
- [ ] SectionHeader → SectionTitle 통합
- [ ] Layout 컴포넌트 폴더화
- [ ] LoadingSpinner common으로 이동
- [ ] Path Alias 설정
- [ ] 페이지별 폴더 구조 개편
- [ ] CSS → CSS Module 통일
- [ ] AuthContext 관심사 분리
- [ ] 상수 파일 분리





