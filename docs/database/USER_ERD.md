# Miho Assistant - User ERD 설계

## 📊 ERD (Entity Relationship Diagram)

```
┌─────────────────────────────────────────────────────────────────┐
│                            USERS                                 │
├─────────────────────────────────────────────────────────────────┤
│  PK   │ id              │ BIGINT        │ AUTO_INCREMENT        │
├───────┼─────────────────┼───────────────┼───────────────────────┤
│  UQ   │ email           │ VARCHAR(255)  │ NOT NULL, UNIQUE      │
│       │ password        │ VARCHAR(255)  │ NOT NULL              │
│  UQ   │ nickname        │ VARCHAR(50)   │ NOT NULL, UNIQUE      │
│       │ profile_image   │ VARCHAR(500)  │ NULLABLE              │
│  IDX  │ role            │ VARCHAR(20)   │ NOT NULL, DEFAULT 'USER' │
│  IDX  │ status          │ VARCHAR(20)   │ NOT NULL, DEFAULT 'ACTIVE' │
│  IDX  │ created_at      │ DATETIME      │ NOT NULL              │
│       │ updated_at      │ DATETIME      │ NOT NULL              │
│  IDX  │ last_login_at   │ DATETIME      │ NULLABLE              │
│       │ deleted_at      │ DATETIME      │ NULLABLE (Soft Delete)│
└─────────────────────────────────────────────────────────────────┘

INDEXES:
  - idx_users_email (email) - UNIQUE
  - idx_users_nickname (nickname) - UNIQUE
  - idx_users_role (role)
  - idx_users_status (status)
  - idx_users_created_at (created_at)
  - idx_users_last_login_at (last_login_at)

CONSTRAINTS:
  - CHK_users_role: role IN ('USER', 'ADMIN')
  - CHK_users_status: status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED', 'DELETED')
```

## 📋 필드 상세 설명

| 필드명 | 타입 | 제약조건 | 설명 |
|--------|------|----------|------|
| `id` | BIGINT | PK, AUTO_INCREMENT | 고유 식별자 |
| `email` | VARCHAR(255) | NOT NULL, UNIQUE | 로그인용 이메일 |
| `password` | VARCHAR(255) | NOT NULL | BCrypt 암호화된 비밀번호 |
| `nickname` | VARCHAR(50) | NOT NULL, UNIQUE | 표시용 닉네임 |
| `profile_image` | VARCHAR(500) | NULLABLE | 프로필 이미지 URL |
| `role` | VARCHAR(20) | NOT NULL, DEFAULT 'USER' | 사용자 권한 |
| `status` | VARCHAR(20) | NOT NULL, DEFAULT 'ACTIVE' | 계정 상태 |
| `created_at` | DATETIME | NOT NULL | 계정 생성일시 |
| `updated_at` | DATETIME | NOT NULL | 정보 수정일시 |
| `last_login_at` | DATETIME | NULLABLE | 마지막 로그인 일시 |
| `deleted_at` | DATETIME | NULLABLE | 삭제일시 (Soft Delete) |

## 🔐 Enum 정의

### UserRole (사용자 권한)
| 값 | 설명 |
|----|------|
| `USER` | 일반 사용자 |
| `ADMIN` | 관리자 |

### UserStatus (계정 상태)
| 값 | 설명 |
|----|------|
| `ACTIVE` | 활성 상태 |
| `INACTIVE` | 비활성 상태 (이메일 미인증 등) |
| `SUSPENDED` | 정지 상태 (관리자에 의한 정지) |
| `DELETED` | 삭제됨 (Soft Delete) |

## 🔍 인덱스 설계

```sql
-- 유니크 인덱스 (로그인/회원가입 시 중복 확인)
CREATE UNIQUE INDEX idx_users_email ON users(email);
CREATE UNIQUE INDEX idx_users_nickname ON users(nickname);

-- 일반 인덱스 (조회 성능 최적화)
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_created_at ON users(created_at DESC);
CREATE INDEX idx_users_last_login_at ON users(last_login_at DESC);

-- 복합 인덱스 (관리자 회원 목록 조회)
CREATE INDEX idx_users_status_role ON users(status, role);
```

## 📝 SQL DDL

```sql
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    nickname VARCHAR(50) NOT NULL,
    profile_image VARCHAR(500),
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login_at DATETIME,
    deleted_at DATETIME,
    
    -- 유니크 제약조건
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT uq_users_nickname UNIQUE (nickname),
    
    -- 체크 제약조건
    CONSTRAINT chk_users_role CHECK (role IN ('USER', 'ADMIN')),
    CONSTRAINT chk_users_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED', 'DELETED'))
);

-- 인덱스 생성
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_created_at ON users(created_at DESC);
CREATE INDEX idx_users_last_login_at ON users(last_login_at DESC);
CREATE INDEX idx_users_status_role ON users(status, role);
```

## 🔄 향후 확장 테이블 (Phase 7)

```
┌─────────────────────────────────────────────────────────────────┐
│                       REFRESH_TOKENS                             │
├─────────────────────────────────────────────────────────────────┤
│  PK   │ id              │ BIGINT        │ AUTO_INCREMENT        │
│  FK   │ user_id         │ BIGINT        │ NOT NULL              │
│       │ token           │ VARCHAR(500)  │ NOT NULL              │
│       │ expires_at      │ DATETIME      │ NOT NULL              │
│       │ created_at      │ DATETIME      │ NOT NULL              │
│       │ revoked_at      │ DATETIME      │ NULLABLE              │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                        LOGIN_HISTORY                             │
├─────────────────────────────────────────────────────────────────┤
│  PK   │ id              │ BIGINT        │ AUTO_INCREMENT        │
│  FK   │ user_id         │ BIGINT        │ NOT NULL              │
│       │ ip_address      │ VARCHAR(45)   │ NOT NULL              │
│       │ user_agent      │ VARCHAR(500)  │ NULLABLE              │
│       │ login_at        │ DATETIME      │ NOT NULL              │
│       │ success         │ BOOLEAN       │ NOT NULL              │
└─────────────────────────────────────────────────────────────────┘
```





