# Miho Assistant - MySQL 배포 가이드

## 📌 개요

MySQL을 사용한 Miho Assistant 백엔드 배포 가이드입니다.

### 배포 옵션
| 옵션 | 무료 | 추천 |
|------|------|------|
| **PlanetScale** | ✅ (Hobby Plan) | 서버리스 MySQL, 쉬운 설정 |
| **AWS RDS** | ❌ | 프로덕션 안정성 |
| **Railway** | ✅ (월 $5 크레딧) | MySQL 지원 |
| **자체 서버** | - | 기존 MySQL 사용 |

---

## 1️⃣ Spring Boot MySQL 설정

### pom.xml (Maven)

```xml
<!-- MySQL Driver -->
<dependency>
    <groupId>com.mysql</groupId>
    <artifactId>mysql-connector-j</artifactId>
    <scope>runtime</scope>
</dependency>
```

### build.gradle (Gradle)

```groovy
// MySQL Driver
runtimeOnly 'com.mysql:mysql-connector-j'
```

---

## 2️⃣ application-prod.properties (MySQL)

```properties
# ========================================
# 프로덕션 환경 설정 (MySQL)
# ========================================

server.port=${PORT:8080}

# ==================== MySQL 데이터베이스 ====================
spring.datasource.url=${DATABASE_URL:jdbc:mysql://localhost:3306/miho_assistant}
spring.datasource.username=${DATABASE_USERNAME:root}
spring.datasource.password=${DATABASE_PASSWORD:}
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# MySQL 연결 옵션
spring.datasource.url=${DATABASE_URL}?useSSL=true&serverTimezone=Asia/Seoul&characterEncoding=UTF-8

# HikariCP 커넥션 풀
spring.datasource.hikari.maximum-pool-size=10
spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.idle-timeout=30000
spring.datasource.hikari.connection-timeout=20000
spring.datasource.hikari.max-lifetime=1800000

# JPA 설정
spring.jpa.database-platform=org.hibernate.dialect.MySQLDialect
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.format_sql=true

# ==================== JWT ====================
jwt.access-token.secret=${JWT_ACCESS_SECRET}
jwt.refresh-token.secret=${JWT_REFRESH_SECRET}
jwt.access-token.expiration=3600
jwt.refresh-token.expiration=604800

# ==================== CORS ====================
cors.allowed-origins=${CORS_ALLOWED_ORIGINS:https://miho-assistant.vercel.app}

# ==================== 로깅 ====================
logging.level.root=INFO
logging.level.com.mihoassistant=INFO
```

---

## 3️⃣ 환경변수 설정 (MySQL)

```bash
# Spring Profile
SPRING_PROFILES_ACTIVE=prod

# MySQL 연결
DATABASE_URL=jdbc:mysql://YOUR_HOST:3306/miho_assistant?useSSL=true&serverTimezone=Asia/Seoul
DATABASE_USERNAME=your_username
DATABASE_PASSWORD=your_password

# JWT
JWT_ACCESS_SECRET=your-base64-encoded-secret
JWT_REFRESH_SECRET=your-base64-encoded-secret

# CORS
CORS_ALLOWED_ORIGINS=https://miho-assistant.vercel.app

# JVM
JAVA_TOOL_OPTIONS=-Xmx512m -Xms256m
```

---

## 4️⃣ 옵션 A: PlanetScale (무료, 권장)

[PlanetScale](https://planetscale.com/)은 서버리스 MySQL 호환 DB입니다.

### Step 1: 데이터베이스 생성

1. PlanetScale 가입 → **Create database**
2. 이름: `miho-assistant`
3. Region: `ap-northeast` (Tokyo) 또는 `ap-southeast` (Singapore)

### Step 2: 연결 정보

**Connect** → **Connect with** → **Java** 선택:

```properties
# PlanetScale 연결 URL
DATABASE_URL=jdbc:mysql://aws.connect.psdb.cloud/miho-assistant?sslMode=VERIFY_IDENTITY
DATABASE_USERNAME=your_username
DATABASE_PASSWORD=pscale_pw_xxxx
```

### Step 3: Spring Boot 설정 (PlanetScale)

```properties
# PlanetScale은 외래키 제약조건을 지원하지 않음
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
spring.jpa.hibernate.ddl-auto=update

# SSL 필수
spring.datasource.url=jdbc:mysql://aws.connect.psdb.cloud/miho-assistant?sslMode=VERIFY_IDENTITY&sslMode=REQUIRED
```

> ⚠️ PlanetScale은 **외래키 제약조건(FK)**을 지원하지 않습니다.  
> JPA 엔티티에서 `@ManyToOne` 등은 동작하지만 DB 레벨 FK는 없습니다.

---

## 5️⃣ 옵션 B: AWS RDS MySQL

### Step 1: RDS 인스턴스 생성

1. AWS Console → RDS → **Create database**
2. Engine: **MySQL 8.0**
3. Template: **Free tier** (테스트) 또는 **Production**
4. Settings:
   - DB identifier: `miho-assistant-db`
   - Master username: `admin`
   - Master password: (설정)
5. Connectivity:
   - Public access: **Yes** (Render에서 접근 시)
   - VPC Security Group: 3306 포트 열기

### Step 2: 보안 그룹 설정

RDS 보안 그룹에서 인바운드 규칙 추가:
- Type: **MySQL/Aurora**
- Port: **3306**
- Source: **0.0.0.0/0** (또는 Render IP)

### Step 3: 연결 정보

```properties
DATABASE_URL=jdbc:mysql://miho-assistant-db.xxx.ap-northeast-2.rds.amazonaws.com:3306/miho_assistant
DATABASE_USERNAME=admin
DATABASE_PASSWORD=your_password
```

---

## 6️⃣ 옵션 C: Railway (쉬운 설정)

[Railway](https://railway.app/)는 MySQL을 직접 지원합니다.

### Step 1: 프로젝트 생성

1. Railway 가입 → **New Project**
2. **Provision MySQL** 클릭
3. 자동으로 MySQL 인스턴스 생성

### Step 2: 연결 정보

**Variables** 탭에서 확인:

```properties
DATABASE_URL=jdbc:mysql://containers-us-west-xxx.railway.app:6547/railway
DATABASE_USERNAME=root
DATABASE_PASSWORD=xxxx
```

### Step 3: 백엔드 배포

1. **New Service** → **GitHub Repo** 선택
2. 환경변수에서 MySQL 연결 정보 자동 주입 가능

---

## 7️⃣ 옵션 D: 자체 MySQL 서버 사용

기존 MySQL 서버가 있다면 직접 연결:

### 요구사항
- MySQL 8.0 이상 권장
- 외부 접속 허용 (bind-address = 0.0.0.0)
- 3306 포트 방화벽 열기
- SSL 인증서 (프로덕션 권장)

### 연결 URL

```properties
# 기본
DATABASE_URL=jdbc:mysql://YOUR_SERVER_IP:3306/miho_assistant

# SSL 사용
DATABASE_URL=jdbc:mysql://YOUR_SERVER_IP:3306/miho_assistant?useSSL=true&requireSSL=true

# 타임존 + 인코딩
DATABASE_URL=jdbc:mysql://YOUR_SERVER_IP:3306/miho_assistant?serverTimezone=Asia/Seoul&characterEncoding=UTF-8
```

### MySQL 사용자 생성

```sql
-- 데이터베이스 생성
CREATE DATABASE miho_assistant CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 사용자 생성 (원격 접속 허용)
CREATE USER 'miho_user'@'%' IDENTIFIED BY 'your_secure_password';

-- 권한 부여
GRANT ALL PRIVILEGES ON miho_assistant.* TO 'miho_user'@'%';
FLUSH PRIVILEGES;
```

---

## 8️⃣ Render + MySQL 배포

### 환경변수 설정

Render Web Service → **Environment**:

```bash
SPRING_PROFILES_ACTIVE=prod

# MySQL (PlanetScale/RDS/자체서버)
DATABASE_URL=jdbc:mysql://your-mysql-host:3306/miho_assistant?useSSL=true&serverTimezone=Asia/Seoul
DATABASE_USERNAME=your_username
DATABASE_PASSWORD=your_password

# JWT
JWT_ACCESS_SECRET=your-base64-secret
JWT_REFRESH_SECRET=your-base64-secret

# CORS
CORS_ALLOWED_ORIGINS=https://miho-assistant.vercel.app

# JVM
JAVA_TOOL_OPTIONS=-Xmx512m -Xms256m
```

### render.yaml (MySQL 버전)

```yaml
services:
  - type: web
    name: miho-assistant-api
    runtime: docker
    region: singapore
    plan: free
    healthCheckPath: /api/health
    envVars:
      - key: SPRING_PROFILES_ACTIVE
        value: prod
      - key: DATABASE_URL
        sync: false  # 수동 입력
      - key: DATABASE_USERNAME
        sync: false
      - key: DATABASE_PASSWORD
        sync: false
      - key: JWT_ACCESS_SECRET
        generateValue: true
      - key: JWT_REFRESH_SECRET
        generateValue: true
      - key: CORS_ALLOWED_ORIGINS
        value: https://miho-assistant.vercel.app
      - key: JAVA_TOOL_OPTIONS
        value: -Xmx512m -Xms256m
```

---

## 📊 MySQL vs PostgreSQL 비교

| 항목 | MySQL | PostgreSQL |
|------|-------|------------|
| Render 지원 | ❌ (외부 연결) | ✅ (내장) |
| PlanetScale | ✅ (무료) | ❌ |
| AWS RDS | ✅ | ✅ |
| Railway | ✅ | ✅ |
| 외래키 | ✅ | ✅ |
| JSON 지원 | ✅ | ✅ (더 강력) |
| 성능 | 읽기 최적화 | 복잡한 쿼리 최적화 |

---

## 🔧 트러블슈팅

### SSL 연결 오류

```
SSL connection error: SSL is required but the server doesn't support it
```

**해결:**
```properties
# SSL 비활성화 (개발용만)
DATABASE_URL=jdbc:mysql://host:3306/db?useSSL=false

# SSL 활성화 (프로덕션)
DATABASE_URL=jdbc:mysql://host:3306/db?useSSL=true&requireSSL=true
```

### 타임존 오류

```
The server time zone value 'KST' is unrecognized
```

**해결:**
```properties
DATABASE_URL=jdbc:mysql://host:3306/db?serverTimezone=Asia/Seoul
```

### 한글 깨짐

```properties
DATABASE_URL=jdbc:mysql://host:3306/db?characterEncoding=UTF-8&useUnicode=true
```

### 연결 거부

```
Communications link failure
```

**확인 사항:**
1. MySQL 서버 실행 중인지 확인
2. 방화벽에서 3306 포트 열기
3. MySQL bind-address 확인 (`0.0.0.0`)
4. 사용자 원격 접속 권한 확인

---

## ✅ 체크리스트

- [ ] MySQL 서버/서비스 선택 (PlanetScale/RDS/자체)
- [ ] 데이터베이스 생성
- [ ] 사용자 생성 및 권한 부여
- [ ] Spring Boot MySQL 의존성 추가
- [ ] application-prod.properties 설정
- [ ] Render 환경변수 설정
- [ ] 연결 테스트
- [ ] SSL 설정 확인





