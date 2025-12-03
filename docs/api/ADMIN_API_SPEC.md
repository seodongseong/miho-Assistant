# Miho Assistant - Admin API 명세서

## 📌 API 개요

| 기능 | Method | Endpoint | 권한 | 설명 |
|------|--------|----------|------|------|
| 회원 목록 조회 | GET | `/api/admin/users` | ADMIN | 페이징 처리된 회원 목록 |
| 회원 상세 조회 | GET | `/api/admin/users/{userId}` | ADMIN | 특정 회원 상세 정보 |
| 회원 상태 변경 | PATCH | `/api/admin/users/{userId}/status` | ADMIN | ACTIVE/INACTIVE 변경 |
| 회원 권한 변경 | PATCH | `/api/admin/users/{userId}/role` | ADMIN | USER/ADMIN 변경 |
| 회원 삭제 | DELETE | `/api/admin/users/{userId}` | ADMIN | 회원 삭제 (soft delete) |
| 회원 통계 | GET | `/api/admin/stats` | ADMIN | 전체 회원 통계 |

---

## 1️⃣ 회원 목록 조회 (페이징)

### `GET /api/admin/users`

페이징 처리된 회원 목록을 조회합니다.

#### Query Parameters

| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|----------|------|------|--------|------|
| page | int | ❌ | 0 | 페이지 번호 (0부터 시작) |
| size | int | ❌ | 10 | 페이지 크기 (최대 100) |
| sort | string | ❌ | createdAt,desc | 정렬 기준 |
| search | string | ❌ | - | 검색어 (이메일/닉네임) |
| status | string | ❌ | - | 상태 필터 (ACTIVE/INACTIVE) |
| role | string | ❌ | - | 권한 필터 (USER/ADMIN) |

#### Request Example

```
GET /api/admin/users?page=0&size=10&search=test&status=ACTIVE&sort=createdAt,desc
```

#### Response (200 OK)

```json
{
  "success": true,
  "data": {
    "content": [
      {
        "id": 1,
        "email": "user@example.com",
        "nickname": "미호유저",
        "profileImage": null,
        "role": "USER",
        "status": "ACTIVE",
        "createdAt": "2024-01-10T09:00:00",
        "lastLoginAt": "2024-01-15T10:30:00"
      },
      {
        "id": 2,
        "email": "admin@example.com",
        "nickname": "관리자",
        "profileImage": "https://...",
        "role": "ADMIN",
        "status": "ACTIVE",
        "createdAt": "2024-01-01T00:00:00",
        "lastLoginAt": "2024-01-15T12:00:00"
      }
    ],
    "page": {
      "number": 0,
      "size": 10,
      "totalElements": 25,
      "totalPages": 3,
      "first": true,
      "last": false,
      "hasNext": true,
      "hasPrevious": false
    }
  }
}
```

---

## 2️⃣ 회원 상세 조회

### `GET /api/admin/users/{userId}`

#### Response (200 OK)

```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "nickname": "미호유저",
    "profileImage": null,
    "role": "USER",
    "status": "ACTIVE",
    "createdAt": "2024-01-10T09:00:00",
    "lastLoginAt": "2024-01-15T10:30:00",
    "loginCount": 42,
    "lastActivity": "2024-01-15T10:35:00"
  }
}
```

---

## 3️⃣ 회원 상태 변경

### `PATCH /api/admin/users/{userId}/status`

#### Request

```json
{
  "status": "INACTIVE",
  "reason": "관리자에 의한 계정 비활성화"
}
```

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| status | String | ✅ | ACTIVE 또는 INACTIVE |
| reason | String | ❌ | 변경 사유 |

#### Response (200 OK)

```json
{
  "success": true,
  "message": "회원 상태가 변경되었습니다.",
  "data": {
    "id": 1,
    "email": "user@example.com",
    "nickname": "미호유저",
    "status": "INACTIVE",
    "updatedAt": "2024-01-15T14:00:00"
  }
}
```

---

## 4️⃣ 회원 권한 변경

### `PATCH /api/admin/users/{userId}/role`

#### Request

```json
{
  "role": "ADMIN"
}
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "회원 권한이 변경되었습니다.",
  "data": {
    "id": 1,
    "email": "user@example.com",
    "nickname": "미호유저",
    "role": "ADMIN",
    "updatedAt": "2024-01-15T14:00:00"
  }
}
```

---

## 5️⃣ 회원 통계

### `GET /api/admin/stats`

#### Response (200 OK)

```json
{
  "success": true,
  "data": {
    "totalUsers": 1250,
    "activeUsers": 1180,
    "inactiveUsers": 70,
    "adminCount": 5,
    "newUsersToday": 12,
    "newUsersThisWeek": 85,
    "newUsersThisMonth": 320
  }
}
```

---

## ⚠️ 에러 응답

| HTTP 상태 | 코드 | 설명 |
|----------|------|------|
| 400 | INVALID_STATUS | 유효하지 않은 상태값 |
| 400 | INVALID_ROLE | 유효하지 않은 권한값 |
| 403 | ACCESS_DENIED | 관리자 권한 필요 |
| 404 | USER_NOT_FOUND | 사용자를 찾을 수 없음 |
| 409 | CANNOT_CHANGE_OWN_STATUS | 본인 상태 변경 불가 |





