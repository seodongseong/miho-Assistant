# ========================================
# Miho Assistant Backend - Dockerfile
# Multi-stage build for optimized image
# ========================================

# Stage 1: Build
FROM eclipse-temurin:17-jdk-alpine AS builder

WORKDIR /app

# Gradle Wrapper 복사 (캐시 최적화)
COPY gradlew .
COPY gradle gradle
RUN chmod +x ./gradlew

# 의존성 파일만 먼저 복사 (캐시 활용)
COPY build.gradle .
COPY settings.gradle .

# 의존성 다운로드 (캐시됨)
RUN ./gradlew dependencies --no-daemon || true

# 소스 코드 복사 및 빌드
COPY src src
RUN ./gradlew clean build -x test --no-daemon

# Stage 2: Runtime
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# 타임존 설정 (한국)
RUN apk add --no-cache tzdata && \
    cp /usr/share/zoneinfo/Asia/Seoul /etc/localtime && \
    echo "Asia/Seoul" > /etc/timezone && \
    apk del tzdata

# 빌드된 JAR 복사
COPY --from=builder /app/build/libs/*.jar app.jar

# 포트 노출
EXPOSE 8080

# 헬스체크
HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:8080/api/health || exit 1

# 실행
ENTRYPOINT ["java", "-jar", "app.jar"]





