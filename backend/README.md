# Miho Assistant Backend

Spring Boot 기반 Miho Assistant 백엔드 서버

## 📋 기술 스택

- **Framework**: Spring Boot 3.2
- **Security**: Spring Security 6 + JWT
- **Database**: MySQL 8.x / H2 (개발)
- **ORM**: Spring Data JPA
- **Build**: Gradle
- **Java**: 17+

## 🚀 시작하기

### 요구사항

- JDK 17 이상
- MySQL 8.x (또는 H2 내장 DB 사용)
- Gradle 8.x

### 로컬 실행

```bash
# 프로젝트 클론
cd miho-project/backend

# 개발 환경 실행 (H2 DB)
./gradlew bootRun --args='--spring.profiles.active=dev'

# 또는 MySQL 사용
./gradlew bootRun
```

### 환경변수 설정

```properties
# 필수 환경변수
DATABASE_URL=jdbc:mysql://localhost:3306/miho_assistant
DATABASE_USERNAME=root
DATABASE_PASSWORD=your_password

# JWT Secret (Base64 인코딩, 최소 32자)
JWT_ACCESS_SECRET=your_base64_encoded_access_secret
JWT_REFRESH_SECRET=your_base64_encoded_refresh_secret

# 선택 환경변수
JWT_ACCESS_EXPIRATION=3600     # 1시간 (초)
JWT_REFRESH_EXPIRATION=604800  # 7일 (초)
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

## 📁 프로젝트 구조

```
backend/
├── src/main/java/com/mihoassistant/
│   ├── MihoAssistantApplication.java
│   ├── config/
│   │   └── SecurityConfig.java
│   ├── security/
│   │   ├── JwtTokenProvider.java
│   │   ├── JwtAuthenticationFilter.java
│   │   ├── JwtUserPrincipal.java
│   │   ├── JwtAuthenticationEntryPoint.java
│   │   ├── JwtAccessDeniedHandler.java
│   │   └── CurrentUser.java
│   ├── domain/
│   │   ├── common/
│   │   │   └── BaseTimeEntity.java
│   │   └── user/
│   │       ├── User.java
│   │       ├── UserRole.java
│   │       ├── UserStatus.java
│   │       └── UserRepository.java
│   └── common/
│       ├── response/
│       │   ├── ApiResponse.java
│       │   └── ErrorCode.java
│       └── exception/
│           ├── BusinessException.java
│           └── GlobalExceptionHandler.java
└── src/main/resources/
    └── application.yml
```

## 🔐 Security 구성

### 접근 권한

| 경로 | 권한 | 설명 |
|------|------|------|
| `/api/v1/auth/**` | PUBLIC | 인증 API (로그인, 회원가입) |
| `/api/v1/users/**` | USER+ | 사용자 API |
| `/api/v1/admin/**` | ADMIN | 관리자 API |

### JWT 토큰

- **Access Token**: 1시간 유효, 사용자 정보 포함
- **Refresh Token**: 7일 유효, 사용자 ID만 포함

## 🛠️ 빌드

```bash
# JAR 빌드
./gradlew clean build

# 테스트 스킵
./gradlew clean build -x test

# JAR 실행
java -jar build/libs/miho-assistant.jar
```

## 📝 API 문서

서버 실행 후 Swagger UI 접속:
- http://localhost:8080/swagger-ui.html

## 📄 라이선스

MIT License





