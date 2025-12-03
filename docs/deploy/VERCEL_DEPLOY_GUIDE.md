# Miho Assistant - Vercel 프론트엔드 배포 가이드

## 📌 개요

Miho Assistant 프론트엔드(React + Vite)를 Vercel에 배포하는 방법을 설명합니다.

### 배포 구성
- **프론트엔드**: Vercel (React + Vite)
- **백엔드 API**: Render (Spring Boot)
- **도메인**: `miho-assistant.vercel.app` (기본)

---

## 1️⃣ 사전 준비

### 필수 사항
- [Vercel 계정](https://vercel.com/) 생성 (GitHub 연동 권장)
- GitHub 저장소에 프론트엔드 코드 푸시
- 백엔드 API 배포 완료 및 URL 확보

### 프로젝트 구조
```
miho-assistant/
├── public/
├── src/
│   ├── api/
│   │   └── axiosInstance.js
│   ├── components/
│   ├── pages/
│   └── ...
├── index.html
├── package.json
├── vite.config.js
├── vercel.json        # Vercel 설정 (선택)
└── .env.production    # 프로덕션 환경변수
```

---

## 2️⃣ 환경변수 설정

### .env 파일 구조

```bash
# .env.development (로컬 개발)
VITE_API_BASE_URL=http://localhost:8080/api
VITE_APP_NAME=Miho Assistant
VITE_APP_ENV=development

# .env.production (프로덕션)
VITE_API_BASE_URL=https://miho-assistant-api.onrender.com/api
VITE_APP_NAME=Miho Assistant
VITE_APP_ENV=production
```

### .env.production 파일 생성

```bash
# ========================================
# Miho Assistant - Production Environment
# ========================================

# 백엔드 API URL (Render 배포 URL)
VITE_API_BASE_URL=https://miho-assistant-api.onrender.com/api

# 앱 정보
VITE_APP_NAME=Miho Assistant
VITE_APP_ENV=production
VITE_APP_VERSION=1.0.0
```

> ⚠️ **중요**: Vite에서 환경변수는 반드시 `VITE_` 접두사를 붙여야 합니다!

---

## 3️⃣ API 주소 설정

### axiosInstance.js 수정

```javascript
// src/api/axiosInstance.js
import axios from 'axios';

/**
 * Axios 인스턴스 생성
 * 환경변수에서 API URL을 읽어옴
 */
const axiosInstance = axios.create({
  // 환경변수 우선, 없으면 기본값 사용
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// ... 인터셉터 설정

export default axiosInstance;
```

### 환경변수 사용 예시

```javascript
// 환경변수 접근
const apiUrl = import.meta.env.VITE_API_BASE_URL;
const appName = import.meta.env.VITE_APP_NAME;
const isDev = import.meta.env.DEV;  // 개발 모드 여부
const isProd = import.meta.env.PROD; // 프로덕션 모드 여부

// 조건부 로직
if (import.meta.env.DEV) {
  console.log('개발 모드입니다');
}
```

---

## 4️⃣ Vite 빌드 설정

### vite.config.js

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  
  // 빌드 설정
  build: {
    outDir: 'dist',
    sourcemap: false,  // 프로덕션에서 소스맵 비활성화
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,  // console.log 제거
        drop_debugger: true,
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          // 벤더 청크 분리 (성능 최적화)
          vendor: ['react', 'react-dom', 'react-router-dom'],
          axios: ['axios'],
        },
      },
    },
  },
  
  // 개발 서버 설정
  server: {
    port: 5173,
    proxy: {
      // 로컬 개발 시 API 프록시
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  
  // 프리뷰 서버 설정
  preview: {
    port: 4173,
  },
});
```

---

## 5️⃣ Vercel 설정 파일

### vercel.json

프로젝트 루트에 `vercel.json` 생성:

```json
{
  "version": 2,
  "name": "miho-assistant",
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    }
  ],
  "routes": [
    {
      "src": "/assets/(.*)",
      "headers": {
        "Cache-Control": "public, max-age=31536000, immutable"
      },
      "dest": "/assets/$1"
    },
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        }
      ]
    }
  ]
}
```

### SPA 라우팅을 위한 설정

React Router 사용 시 모든 경로를 `index.html`로 리다이렉트해야 합니다.
위 `vercel.json`의 routes 설정이 이를 처리합니다.

---

## 6️⃣ Vercel 배포 단계

### 방법 1: Vercel 대시보드 (권장)

1. [Vercel](https://vercel.com/) 로그인
2. **Add New...** → **Project**
3. **Import Git Repository** → GitHub 연결
4. 저장소 선택: `miho-project` (또는 해당 저장소)
5. 프로젝트 설정:

| 항목 | 값 |
|------|-----|
| **Framework Preset** | Vite |
| **Root Directory** | `miho-assistant` (프론트엔드 폴더) |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Install Command** | `npm install` |

6. **Environment Variables** 추가:
   - `VITE_API_BASE_URL` = `https://miho-assistant-api.onrender.com/api`

7. **Deploy** 클릭!

### 방법 2: Vercel CLI

```bash
# Vercel CLI 설치
npm install -g vercel

# 프로젝트 폴더로 이동
cd miho-assistant

# 로그인
vercel login

# 배포 (프로덕션)
vercel --prod

# 프리뷰 배포
vercel
```

### 방법 3: GitHub 자동 배포

1. Vercel에서 GitHub 저장소 연결
2. `main` 브랜치 푸시 시 자동 배포
3. PR 생성 시 프리뷰 배포 자동 생성

---

## 7️⃣ 환경변수 설정 (Vercel 대시보드)

### Step 1: 프로젝트 설정

1. Vercel 대시보드 → 프로젝트 선택
2. **Settings** → **Environment Variables**

### Step 2: 환경변수 추가

| Key | Value | Environment |
|-----|-------|-------------|
| `VITE_API_BASE_URL` | `https://miho-assistant-api.onrender.com/api` | Production |
| `VITE_API_BASE_URL` | `https://miho-assistant-api-dev.onrender.com/api` | Preview |
| `VITE_APP_NAME` | `Miho Assistant` | All |
| `VITE_APP_ENV` | `production` | Production |

### Step 3: 재배포

환경변수 변경 후 **Deployments** → **Redeploy** 필요

---

## 8️⃣ 빌드 명령 정리

### package.json scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext js,jsx --report-unused-disable-directives --max-warnings 0"
  }
}
```

### 빌드 명령

| 명령어 | 용도 |
|--------|------|
| `npm run dev` | 로컬 개발 서버 (HMR) |
| `npm run build` | 프로덕션 빌드 |
| `npm run preview` | 빌드 결과물 로컬 미리보기 |

### Vercel 빌드 과정

```
1. npm install (의존성 설치)
2. npm run build (Vite 빌드)
3. dist/ 폴더를 CDN에 배포
```

---

## 9️⃣ CORS 설정 확인

### 백엔드 CORS 설정

프론트엔드 Vercel URL을 백엔드 CORS 허용 목록에 추가:

```java
// SecurityConfig.java
configuration.setAllowedOrigins(Arrays.asList(
    "http://localhost:5173",           // 로컬 개발
    "https://miho-assistant.vercel.app", // Vercel 프로덕션
    "https://miho-assistant-*.vercel.app" // Vercel 프리뷰
));
```

### Render 환경변수

```bash
CORS_ALLOWED_ORIGINS=https://miho-assistant.vercel.app,https://miho-assistant-git-*.vercel.app
```

---

## 🔟 배포 후 확인

### 체크리스트

- [ ] 빌드 성공 확인
- [ ] 페이지 로딩 확인
- [ ] API 연결 확인 (로그인/회원가입)
- [ ] 라우팅 동작 확인 (새로고침 시)
- [ ] HTTPS 적용 확인
- [ ] 커스텀 도메인 설정 (선택)

### 테스트

```bash
# 배포 URL 확인
https://miho-assistant.vercel.app

# API 연결 테스트
# 개발자 도구 → Network 탭 → API 요청 확인
```

---

## 📊 배포 아키텍처

```
┌─────────────────────────────────────────────────────────────┐
│                     사용자 브라우저                          │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    Vercel CDN (Edge)                         │
│  ┌─────────────────────────────────────────────────────┐    │
│  │           React App (Static Files)                   │    │
│  │       https://miho-assistant.vercel.app             │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ API Requests
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                        Render                                │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              Spring Boot API                         │    │
│  │    https://miho-assistant-api.onrender.com          │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ 트러블슈팅

### 404 에러 (새로고침 시)

**원인**: SPA 라우팅 미설정  
**해결**: `vercel.json`에 rewrite 규칙 추가 (위 설정 참고)

### API 연결 실패

**원인**: CORS 또는 환경변수 미설정  
**확인**:
1. Vercel 환경변수 `VITE_API_BASE_URL` 설정 확인
2. 백엔드 CORS에 Vercel 도메인 추가
3. 재배포 후 테스트

### 환경변수가 undefined

**원인**: `VITE_` 접두사 누락  
**해결**:
```bash
# 잘못된 예
API_URL=...

# 올바른 예
VITE_API_BASE_URL=...
```

### 빌드 실패

```bash
# 로컬에서 빌드 테스트
npm run build

# 에러 확인 후 수정
```

---

## 📝 환경별 설정 요약

| 환경 | API URL | 용도 |
|------|---------|------|
| Development | `http://localhost:8080/api` | 로컬 개발 |
| Preview | Vercel PR별 URL | PR 테스트 |
| Production | `https://miho-assistant-api.onrender.com/api` | 실서비스 |

---

## ✅ 최종 체크리스트

- [ ] `.env.production` 파일 생성
- [ ] `axiosInstance.js`에서 환경변수 사용
- [ ] `vercel.json` 설정 (SPA 라우팅)
- [ ] Vercel 프로젝트 생성 및 GitHub 연결
- [ ] Vercel 환경변수 설정
- [ ] 백엔드 CORS 설정 업데이트
- [ ] 배포 및 테스트





