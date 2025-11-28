package com.mihoassistant.config;

import com.mihoassistant.security.JwtAccessDeniedHandler;
import com.mihoassistant.security.JwtAuthenticationEntryPoint;
import com.mihoassistant.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.annotation.web.configurers.HeadersConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

/**
 * Miho Assistant Security 설정
 * 
 * Spring Security 6 + JWT 기반 인증/인가 구성
 * 
 * 보안 정책:
 * - Stateless 세션 (JWT 토큰 사용)
 * - CORS 허용 (프론트엔드 연동)
 * - CSRF 비활성화 (REST API)
 * - URL별 권한 분리
 * 
 * 접근 권한:
 * - PUBLIC: 인증 불필요 (로그인, 회원가입 등)
 * - USER: 일반 회원 이상
 * - ADMIN: 관리자 전용
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;
    private final JwtAccessDeniedHandler jwtAccessDeniedHandler;

    @Value("${app.cors.allowed-origins:http://localhost:5173}")
    private String[] allowedOrigins;

    // ==================== 경로 상수 정의 ====================

    /**
     * 인증 없이 접근 가능한 Auth API
     */
    private static final String[] AUTH_WHITELIST = {
            "/api/auth/signup",
            "/api/auth/login",
            "/api/auth/refresh",
            "/api/auth/check-email",
            "/api/auth/check-nickname",
            "/api/auth/forgot-password",
            "/api/auth/reset-password"
    };

    /**
     * Swagger, Actuator, H2 Console 등 개발/운영 도구
     */
    private static final String[] DEV_WHITELIST = {
            "/h2-console/**",
            "/swagger-ui/**",
            "/swagger-ui.html",
            "/v3/api-docs/**",
            "/swagger-resources/**",
            "/webjars/**",
            "/actuator/health",
            "/actuator/info"
    };

    /**
     * OAuth2 관련 엔드포인트 (Google 캘린더 연동용)
     */
    private static final String[] OAUTH2_WHITELIST = {
            "/api/google/oauth2/callback"  // Google OAuth2 콜백 (인증 없이 접근 가능해야 함)
    };

    /**
     * 정적 리소스
     */
    private static final String[] STATIC_RESOURCES = {
            "/",
            "/index.html",
            "/favicon.ico",
            "/static/**",
            "/assets/**",
            "/*.js",
            "/*.css"
    };

    // ==================== Security Filter Chain ====================

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // ===== 기본 보안 설정 =====
                // CSRF 비활성화 (JWT 사용으로 불필요)
                .csrf(AbstractHttpConfigurer::disable)
                
                // Form 로그인 비활성화
                .formLogin(AbstractHttpConfigurer::disable)
                
                // HTTP Basic 비활성화
                .httpBasic(AbstractHttpConfigurer::disable)

                // ===== CORS 설정 =====
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                // ===== 세션 정책 =====
                // OAuth2 플로우를 위해 세션 사용 (IF_REQUIRED)
                .sessionManagement(session -> 
                        session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))

                // ===== H2 Console iframe 허용 (개발용) =====
                .headers(headers -> 
                        headers.frameOptions(HeadersConfigurer.FrameOptionsConfig::sameOrigin))

                // ===== 예외 핸들러 =====
                .exceptionHandling(exception -> exception
                        // 인증 실패 (401)
                        .authenticationEntryPoint(jwtAuthenticationEntryPoint)
                        // 인가 실패 (403)
                        .accessDeniedHandler(jwtAccessDeniedHandler))

                // ===== URL별 접근 권한 =====
                .authorizeHttpRequests(auth -> auth
                        // 인증 없이 접근 가능
                        .requestMatchers(AUTH_WHITELIST).permitAll()
                        .requestMatchers(DEV_WHITELIST).permitAll()
                        .requestMatchers(STATIC_RESOURCES).permitAll()
                        .requestMatchers(OAUTH2_WHITELIST).permitAll()
                        
                        // OPTIONS 요청 허용 (CORS preflight)
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        
                        // ===== API 권한 설정 =====
                        
                        // Admin API - ADMIN 역할 필수
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        
                        // Users API - USER 이상 역할 필수
                        .requestMatchers("/api/users/**").hasAnyRole("USER", "ADMIN")
                        
                        // Google Calendar API - 인증된 사용자만
                        .requestMatchers("/api/google/calendar/**").authenticated()
                        
                        // 그 외 모든 요청 - 인증 필요
                        .anyRequest().authenticated()
                )

                // ===== JWT 필터 등록 =====
                // UsernamePasswordAuthenticationFilter 이전에 JWT 필터 실행
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // ==================== CORS 설정 ====================

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        // 허용 Origin (환경변수로 설정 가능)
        configuration.setAllowedOrigins(Arrays.asList(allowedOrigins));

        // 허용 Origin 패턴 (개발 환경용)
        configuration.setAllowedOriginPatterns(List.of(
                "http://localhost:*",
                "https://*.vercel.app"
        ));

        // 허용 HTTP 메서드
        configuration.setAllowedMethods(List.of(
                "GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"
        ));

        // 허용 헤더
        configuration.setAllowedHeaders(List.of(
                "Authorization",
                "Content-Type",
                "X-Requested-With",
                "Accept",
                "Origin",
                "Cache-Control"
        ));

        // 응답에서 노출할 헤더
        configuration.setExposedHeaders(List.of(
                "Authorization",
                "X-Total-Count",
                "X-Total-Pages"
        ));

        // 인증 정보 포함 허용 (쿠키 등)
        configuration.setAllowCredentials(true);

        // Preflight 캐시 시간 (1시간)
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        
        return source;
    }

    // ==================== Bean 등록 ====================

    /**
     * 비밀번호 암호화 인코더
     * BCrypt 해시 알고리즘 사용 (강도: 기본값 10)
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * AuthenticationManager Bean
     * 인증 처리를 위한 매니저
     */
    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration authenticationConfiguration
    ) throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
    }
}


