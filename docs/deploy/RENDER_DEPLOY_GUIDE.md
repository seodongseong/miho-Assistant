# Miho Assistant - Render 배포 가이드

## 📌 개요

이 문서는 Miho Assistant 백엔드(Spring Boot)를 Render에 배포하는 방법을 설명합니다.

### 배포 구성
- **백엔드**: Render Web Service (Spring Boot)
- **데이터베이스**: Render PostgreSQL
- **프론트엔드**: Vercel (별도 배포)

---

## 1️⃣ 사전 준비

### 필수 사항
- [Render 계정](https://render.com/) 생성
- GitHub 저장소에 백엔드 코드 푸시
- JDK 17 이상 사용

### 프로젝트 구조
```
miho-assistant-backend/
├── src/
│   └── main/
│       ├── java/
│       └── resources/
│           ├── application.properties
│           └── application-prod.properties
├── pom.xml (또는 build.gradle)
├── Dockerfile (선택)
└── render.yaml (선택)
```

---

## 2️⃣ Render PostgreSQL 데이터베이스 생성

### Step 1: 데이터베이스 생성

1. Render 대시보드 → **New +** → **PostgreSQL**
2. 설정 입력:
   - **Name**: `miho-assistant-db`
   - **Database**: `miho_assistant`
   - **User**: `miho_user`
   - **Region**: `Singapore (Southeast Asia)` (한국에서 가장 가까움)
   - **Plan**: Free (개발용) 또는 Starter ($7/월)

3. **Create Database** 클릭

### Step 2: 연결 정보 확인

생성 후 **Connections** 탭에서 확인:

```
Internal Database URL: postgres://miho_user:PASSWORD@dpg-xxx.singapore-postgres.render.com/miho_assistant
External Database URL: postgres://miho_user:PASSWORD@dpg-xxx.singapore-postgres.render.com:5432/miho_assistant
```

| 항목 | 값 |
|------|-----|
| Hostname | `dpg-xxx.singapore-postgres.render.com` |
| Port | `5432` |
| Database | `miho_assistant` |
| Username | `miho_user` |
| Password | (자동 생성됨) |

> ⚠️ **Internal URL**은 Render 내부 서비스 간 통신용 (더 빠름)  
> **External URL**은 로컬 개발/외부 접속용

---

## 3️⃣ Spring Boot 설정

### application.properties (기본)

```properties
# ========================================
# 공통 설정
# ========================================
spring.application.name=miho-assistant

# JPA 설정
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.format_sql=true

# 프로파일 기본값
spring.profiles.active=${SPRING_PROFILES_ACTIVE:dev}
```

### application-prod.properties (프로덕션)

```properties
# ========================================
# 프로덕션 환경 설정 (Render)
# ========================================

# 서버 설정
server.port=${PORT:8080}

# ==================== 데이터베이스 ====================
# Render PostgreSQL 연결 (환경변수 사용)
spring.datasource.url=${DATABASE_URL}
spring.datasource.username=${DATABASE_USERNAME}
spring.datasource.password=${DATABASE_PASSWORD}
spring.datasource.driver-class-name=org.postgresql.Driver

# HikariCP 커넥션 풀 설정
spring.datasource.hikari.maximum-pool-size=5
spring.datasource.hikari.minimum-idle=2
spring.datasource.hikari.idle-timeout=30000
spring.datasource.hikari.connection-timeout=20000
spring.datasource.hikari.max-lifetime=1800000

# JPA 설정
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false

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
logging.level.org.hibernate.SQL=WARN
```

### application-dev.properties (개발)

```properties
# ========================================
# 개발 환경 설정 (로컬)
# ========================================

server.port=8080

# H2 In-Memory DB (개발용)
spring.datasource.url=jdbc:h2:mem:miho_dev
spring.datasource.driver-class-name=org.h2.Driver
spring.datasource.username=sa
spring.datasource.password=

spring.h2.console.enabled=true
spring.h2.console.path=/h2-console

spring.jpa.database-platform=org.hibernate.dialect.H2Dialect
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.show-sql=true

# JWT (개발용 키)
jwt.access-token.secret=ZGV2LWFjY2Vzcy10b2tlbi1zZWNyZXQta2V5LWZvci1taWhvLWFzc2lzdGFudC1kZXZlbG9wbWVudA==
jwt.refresh-token.secret=ZGV2LXJlZnJlc2gtdG9rZW4tc2VjcmV0LWtleS1mb3ItbWloby1hc3Npc3RhbnQtZGV2ZWxvcG1lbnQ=

# CORS (로컬)
cors.allowed-origins=http://localhost:5173,http://localhost:3000

# 로깅
logging.level.root=DEBUG
logging.level.com.mihoassistant=DEBUG
```

---

## 4️⃣ 빌드 설정

### Maven (pom.xml)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 
         https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.0</version>
        <relativePath/>
    </parent>
    
    <groupId>com.mihoassistant</groupId>
    <artifactId>miho-assistant</artifactId>
    <version>1.0.0</version>
    <name>miho-assistant</name>
    <description>Miho Assistant Backend</description>
    
    <properties>
        <java.version>17</java.version>
    </properties>
    
    <dependencies>
        <!-- Spring Boot Starters -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-security</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        
        <!-- PostgreSQL -->
        <dependency>
            <groupId>org.postgresql</groupId>
            <artifactId>postgresql</artifactId>
            <scope>runtime</scope>
        </dependency>
        
        <!-- H2 (개발용) -->
        <dependency>
            <groupId>com.h2database</groupId>
            <artifactId>h2</artifactId>
            <scope>runtime</scope>
        </dependency>
        
        <!-- JWT -->
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-api</artifactId>
            <version>0.12.5</version>
        </dependency>
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-impl</artifactId>
            <version>0.12.5</version>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-jackson</artifactId>
            <version>0.12.5</version>
            <scope>runtime</scope>
        </dependency>
        
        <!-- Lombok -->
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <optional>true</optional>
        </dependency>
        
        <!-- Test -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>
    
    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
                <configuration>
                    <excludes>
                        <exclude>
                            <groupId>org.projectlombok</groupId>
                            <artifactId>lombok</artifactId>
                        </exclude>
                    </excludes>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>
```

### Gradle (build.gradle)

```groovy
plugins {
    id 'java'
    id 'org.springframework.boot' version '3.2.0'
    id 'io.spring.dependency-management' version '1.1.4'
}

group = 'com.mihoassistant'
version = '1.0.0'

java {
    sourceCompatibility = '17'
}

configurations {
    compileOnly {
        extendsFrom annotationProcessor
    }
}

repositories {
    mavenCentral()
}

dependencies {
    implementation 'org.springframework.boot:spring-boot-starter-web'
    implementation 'org.springframework.boot:spring-boot-starter-data-jpa'
    implementation 'org.springframework.boot:spring-boot-starter-security'
    implementation 'org.springframework.boot:spring-boot-starter-validation'
    
    // PostgreSQL
    runtimeOnly 'org.postgresql:postgresql'
    
    // H2 (개발용)
    runtimeOnly 'com.h2database:h2'
    
    // JWT
    implementation 'io.jsonwebtoken:jjwt-api:0.12.5'
    runtimeOnly 'io.jsonwebtoken:jjwt-impl:0.12.5'
    runtimeOnly 'io.jsonwebtoken:jjwt-jackson:0.12.5'
    
    // Lombok
    compileOnly 'org.projectlombok:lombok'
    annotationProcessor 'org.projectlombok:lombok'
    
    // Test
    testImplementation 'org.springframework.boot:spring-boot-starter-test'
}

tasks.named('test') {
    useJUnitPlatform()
}
```

---

## 5️⃣ Render 배포

### Step 1: Web Service 생성

1. Render 대시보드 → **New +** → **Web Service**
2. GitHub 저장소 연결
3. 설정:

| 항목 | 값 |
|------|-----|
| **Name** | `miho-assistant-api` |
| **Region** | `Singapore (Southeast Asia)` |
| **Branch** | `main` |
| **Root Directory** | `backend` (백엔드 폴더가 따로 있는 경우) |
| **Runtime** | `Docker` 또는 `Java` |
| **Plan** | Free (테스트) 또는 Starter ($7/월) |

### Step 2: 빌드 명령 설정

**옵션 A: Native Java (권장)**

| 항목 | 값 |
|------|-----|
| Build Command | `./mvnw clean package -DskipTests` |
| Start Command | `java -jar target/*.jar` |

**Gradle 사용 시:**
| 항목 | 값 |
|------|-----|
| Build Command | `./gradlew clean build -x test` |
| Start Command | `java -jar build/libs/*.jar` |

**옵션 B: Dockerfile 사용**

```dockerfile
# Dockerfile
FROM eclipse-temurin:17-jdk-alpine AS builder

WORKDIR /app
COPY . .

# Maven 빌드
RUN ./mvnw clean package -DskipTests

# 실행 이미지
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app
COPY --from=builder /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
```

### Step 3: 환경변수 설정

Render 대시보드 → Web Service → **Environment** 탭:

```bash
# 프로파일
SPRING_PROFILES_ACTIVE=prod

# 데이터베이스 (Render PostgreSQL에서 복사)
DATABASE_URL=jdbc:postgresql://dpg-xxx.singapore-postgres.render.com:5432/miho_assistant
DATABASE_USERNAME=miho_user
DATABASE_PASSWORD=your_password_here

# JWT 시크릿 (Base64 인코딩, 256비트 이상)
JWT_ACCESS_SECRET=your-base64-encoded-access-token-secret-key-here
JWT_REFRESH_SECRET=your-base64-encoded-refresh-token-secret-key-here

# CORS (프론트엔드 URL)
CORS_ALLOWED_ORIGINS=https://miho-assistant.vercel.app

# Java 옵션 (메모리 최적화)
JAVA_TOOL_OPTIONS=-Xmx512m -Xms256m
```

### Step 4: 환경변수 연결 (DB)

Render는 같은 계정의 PostgreSQL을 자동 연결할 수 있습니다:

1. Web Service → **Environment** → **Add Environment Variable**
2. **From Database** 버튼 클릭
3. 생성한 PostgreSQL 선택
4. `DATABASE_URL` 자동 주입

---

## 6️⃣ render.yaml (선택)

프로젝트 루트에 `render.yaml`을 추가하면 인프라를 코드로 관리할 수 있습니다:

```yaml
# render.yaml
services:
  # 백엔드 API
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
        fromDatabase:
          name: miho-assistant-db
          property: connectionString
      - key: DATABASE_USERNAME
        fromDatabase:
          name: miho-assistant-db
          property: user
      - key: DATABASE_PASSWORD
        fromDatabase:
          name: miho-assistant-db
          property: password
      - key: JWT_ACCESS_SECRET
        generateValue: true
      - key: JWT_REFRESH_SECRET
        generateValue: true
      - key: CORS_ALLOWED_ORIGINS
        value: https://miho-assistant.vercel.app
      - key: JAVA_TOOL_OPTIONS
        value: -Xmx512m -Xms256m

databases:
  - name: miho-assistant-db
    databaseName: miho_assistant
    user: miho_user
    region: singapore
    plan: free
```

**Blueprint 배포:**
```bash
# Render 대시보드 → New + → Blueprint
# GitHub 저장소 선택 → render.yaml 자동 감지
```

---

## 7️⃣ 헬스체크 엔드포인트

Render가 서비스 상태를 확인할 수 있도록 헬스체크 API를 추가:

```java
@RestController
@RequestMapping("/api")
public class HealthController {

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> healthCheck() {
        return ResponseEntity.ok(Map.of(
            "status", "UP",
            "timestamp", LocalDateTime.now().toString()
        ));
    }
}
```

Render 설정:
- **Health Check Path**: `/api/health`

---

## 8️⃣ 배포 후 확인

### API 테스트

```bash
# 헬스체크
curl https://miho-assistant-api.onrender.com/api/health

# 회원가입
curl -X POST https://miho-assistant-api.onrender.com/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Password123!","nickname":"테스트"}'

# 로그인
curl -X POST https://miho-assistant-api.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Password123!"}'
```

### 프론트엔드 연동

```javascript
// src/api/axiosInstance.js
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://miho-assistant-api.onrender.com/api',
  // ...
});
```

Vercel 환경변수:
```
VITE_API_BASE_URL=https://miho-assistant-api.onrender.com/api
```

---

## 9️⃣ 트러블슈팅

### Free Plan 콜드 스타트

Render Free Plan은 15분 비활동 후 슬립 모드로 전환됩니다.
첫 요청 시 30초~1분 정도 대기 시간이 발생합니다.

**해결 방법:**
1. 프론트엔드에서 로딩 UI 표시
2. Starter Plan ($7/월) 사용
3. 외부 서비스로 주기적 ping (UptimeRobot 등)

### 데이터베이스 연결 오류

```
Connection refused to host: dpg-xxx.render.com
```

**확인 사항:**
1. `DATABASE_URL`이 `jdbc:postgresql://`로 시작하는지 확인
2. Internal URL vs External URL 확인
3. Render 내부 서비스는 Internal URL 사용

### 메모리 부족

```
java.lang.OutOfMemoryError: Java heap space
```

**해결:**
```bash
JAVA_TOOL_OPTIONS=-Xmx512m -Xms256m
```

---

## 🔗 관련 링크

- [Render 공식 문서](https://render.com/docs)
- [Render PostgreSQL 가이드](https://render.com/docs/databases)
- [Spring Boot on Render](https://render.com/docs/deploy-spring-boot)

---

## 📝 체크리스트

- [ ] Render 계정 생성
- [ ] PostgreSQL 데이터베이스 생성
- [ ] GitHub 저장소 연결
- [ ] 환경변수 설정
- [ ] Web Service 배포
- [ ] 헬스체크 확인
- [ ] 프론트엔드 API URL 업데이트
- [ ] CORS 설정 확인





