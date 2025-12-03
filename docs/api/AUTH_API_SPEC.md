# Miho Assistant - Auth API 명세서

## 📌 API 개요

| 기능 | Method | Endpoint | 인증 필요 | 설명 |
|------|--------|----------|-----------|------|
| 회원가입 | POST | `/api/auth/signup` | ❌ | 새 계정 생성 |
| 로그인 | POST | `/api/auth/login` | ❌ | JWT 토큰 발급 |
| 로그아웃 | POST | `/api/auth/logout` | ✅ | 토큰 무효화 |
| 토큰 갱신 | POST | `/api/auth/refresh` | ❌ | Access Token 재발급 |
| 이메일 중복확인 | GET | `/api/auth/check-email` | ❌ | 이메일 사용 가능 여부 |
| 닉네임 중복확인 | GET | `/api/auth/check-nickname` | ❌ | 닉네임 사용 가능 여부 |
| 내 정보 조회 | GET | `/api/users/me` | ✅ | 현재 로그인 사용자 정보 |
| 내 정보 수정 | PATCH | `/api/users/me` | ✅ | 프로필 정보 수정 |
| 비밀번호 변경 | PUT | `/api/users/me/password` | ✅ | 비밀번호 변경 |

---

## 1️⃣ 회원가입

### `POST /api/auth/signup`

새로운 사용자 계정을 생성합니다.

#### Request

```json
{
  "email": "user@example.com",
  "password": "Password123!",
  "nickname": "미호유저"
}
```

| 필드 | 타입 | 필수 | 검증 조건 |
|------|------|------|----------|
| email | String | ✅ | 이메일 형식, 최대 255자, 중복 불가 |
| password | String | ✅ | 8~50자, 대소문자+숫자 포함 |
| nickname | String | ✅ | 2~20자, 한글/영문/숫자, 중복 불가 |

#### Response

**성공 (201 Created)**
```json
{
  "success": true,
  "message": "회원가입이 완료되었습니다.",
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "nickname": "미호유저",
      "role": "USER",
      "status": "ACTIVE",
      "createdAt": "2024-01-15T10:30:00"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "tokenType": "Bearer",
    "expiresIn": 3600
  }
}
```

**실패 (400 Bad Request)**
```json
{
  "success": false,
  "message": "입력값이 올바르지 않습니다.",
  "errors": [
    {
      "field": "email",
      "message": "이미 사용 중인 이메일입니다."
    },
    {
      "field": "password",
      "message": "비밀번호는 8자 이상이어야 합니다."
    }
  ]
}
```

---

## 2️⃣ 로그인

### `POST /api/auth/login`

이메일과 비밀번호로 로그인하여 JWT 토큰을 발급받습니다.

#### Request

```json
{
  "email": "user@example.com",
  "password": "Password123!"
}
```

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| email | String | ✅ | 이메일 |
| password | String | ✅ | 비밀번호 |

#### Response

**성공 (200 OK)**
```json
{
  "success": true,
  "message": "로그인 성공",
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "nickname": "미호유저",
      "profileImage": null,
      "role": "USER",
      "status": "ACTIVE",
      "lastLoginAt": "2024-01-15T10:30:00"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "tokenType": "Bearer",
    "expiresIn": 3600
  }
}
```

**실패 (401 Unauthorized)**
```json
{
  "success": false,
  "message": "이메일 또는 비밀번호가 올바르지 않습니다.",
  "code": "AUTH_INVALID_CREDENTIALS"
}
```

**계정 비활성 (403 Forbidden)**
```json
{
  "success": false,
  "message": "계정이 비활성화되어 있습니다.",
  "code": "AUTH_ACCOUNT_INACTIVE"
}
```

---

## 3️⃣ 내 정보 조회

### `GET /api/users/me`

현재 로그인한 사용자의 정보를 조회합니다.

#### Headers

```
Authorization: Bearer {accessToken}
```

#### Response

**성공 (200 OK)**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "nickname": "미호유저",
    "profileImage": "https://example.com/profile.jpg",
    "role": "USER",
    "status": "ACTIVE",
    "createdAt": "2024-01-10T09:00:00",
    "lastLoginAt": "2024-01-15T10:30:00"
  }
}
```

**인증 실패 (401 Unauthorized)**
```json
{
  "success": false,
  "message": "인증이 필요합니다.",
  "code": "AUTH_REQUIRED"
}
```

---

## 4️⃣ 토큰 갱신

### `POST /api/auth/refresh`

Refresh Token으로 새로운 Access Token을 발급받습니다.

#### Request

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Response

**성공 (200 OK)**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "tokenType": "Bearer",
    "expiresIn": 3600
  }
}
```

**토큰 만료 (401 Unauthorized)**
```json
{
  "success": false,
  "message": "Refresh Token이 만료되었습니다. 다시 로그인해주세요.",
  "code": "TOKEN_EXPIRED"
}
```

---

## 5️⃣ 이메일/닉네임 중복 확인

### `GET /api/auth/check-email?email={email}`

```json
{
  "success": true,
  "data": {
    "email": "user@example.com",
    "available": true
  }
}
```

### `GET /api/auth/check-nickname?nickname={nickname}`

```json
{
  "success": true,
  "data": {
    "nickname": "미호유저",
    "available": false,
    "message": "이미 사용 중인 닉네임입니다."
  }
}
```

---

## 📌 공통 에러 응답

| HTTP 상태 | 코드 | 설명 |
|----------|------|------|
| 400 | VALIDATION_ERROR | 입력값 검증 실패 |
| 401 | AUTH_REQUIRED | 인증 필요 |
| 401 | AUTH_INVALID_CREDENTIALS | 잘못된 인증 정보 |
| 401 | TOKEN_EXPIRED | 토큰 만료 |
| 401 | TOKEN_INVALID | 유효하지 않은 토큰 |
| 403 | AUTH_ACCOUNT_INACTIVE | 비활성화된 계정 |
| 403 | ACCESS_DENIED | 권한 부족 |
| 409 | DUPLICATE_EMAIL | 이메일 중복 |
| 409 | DUPLICATE_NICKNAME | 닉네임 중복 |
| 500 | INTERNAL_ERROR | 서버 내부 오류 |

---

## 🔐 JWT 토큰 구조

### Access Token Payload
```json
{
  "sub": "1",
  "email": "user@example.com",
  "role": "USER",
  "iat": 1705312200,
  "exp": 1705315800
}
```

### 토큰 유효 시간
| 토큰 | 유효 시간 |
|------|----------|
| Access Token | 1시간 |
| Refresh Token | 7일 |





