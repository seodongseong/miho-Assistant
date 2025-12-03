package com.mihoassistant.config.security;

import com.mihoassistant.domain.User;
import com.mihoassistant.domain.UserRole;
import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SecurityException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Collections;
import java.util.Date;

/**
 * JWT 토큰 생성 및 검증을 담당하는 Provider
 * 
 * 주요 기능:
 * - Access Token 생성
 * - Refresh Token 생성
 * - 토큰 유효성 검증
 * - 토큰에서 인증 정보 추출
 */
@Slf4j
@Component
public class JwtTokenProvider {

    private final SecretKey accessTokenSecretKey;
    private final SecretKey refreshTokenSecretKey;
    private final long accessTokenValidityInMilliseconds;
    private final long refreshTokenValidityInMilliseconds;

    /**
     * JWT Provider 생성자
     * application.properties에서 설정값을 주입받음
     */
    public JwtTokenProvider(
            @Value("${jwt.access-token.secret}") String accessTokenSecret,
            @Value("${jwt.refresh-token.secret}") String refreshTokenSecret,
            @Value("${jwt.access-token.expiration:3600}") long accessTokenExpiration,
            @Value("${jwt.refresh-token.expiration:604800}") long refreshTokenExpiration
    ) {
        this.accessTokenSecretKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(accessTokenSecret));
        this.refreshTokenSecretKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(refreshTokenSecret));
        this.accessTokenValidityInMilliseconds = accessTokenExpiration * 1000;
        this.refreshTokenValidityInMilliseconds = refreshTokenExpiration * 1000;
    }

    // ==================== 토큰 생성 ====================

    /**
     * Access Token 생성
     * 
     * @param user 사용자 엔티티
     * @return JWT Access Token 문자열
     */
    public String generateAccessToken(User user) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + accessTokenValidityInMilliseconds);

        return Jwts.builder()
                .subject(String.valueOf(user.getId()))
                .claim("email", user.getEmail())
                .claim("nickname", user.getNickname())
                .claim("role", user.getRole().name())
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(accessTokenSecretKey)
                .compact();
    }

    /**
     * Refresh Token 생성
     * 
     * @param userId 사용자 ID
     * @return JWT Refresh Token 문자열
     */
    public String generateRefreshToken(Long userId) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + refreshTokenValidityInMilliseconds);

        return Jwts.builder()
                .subject(String.valueOf(userId))
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(refreshTokenSecretKey)
                .compact();
    }

    /**
     * Access Token과 Refresh Token을 함께 생성
     * 
     * @param user 사용자 엔티티
     * @return TokenPair 객체 (accessToken, refreshToken)
     */
    public TokenPair generateTokenPair(User user) {
        return new TokenPair(
                generateAccessToken(user),
                generateRefreshToken(user.getId())
        );
    }

    // ==================== 토큰 검증 ====================

    /**
     * Access Token 유효성 검증
     * 
     * @param token JWT 토큰
     * @return 유효하면 true, 아니면 false
     */
    public boolean validateAccessToken(String token) {
        return validateToken(token, accessTokenSecretKey, "Access");
    }

    /**
     * Refresh Token 유효성 검증
     * 
     * @param token JWT 토큰
     * @return 유효하면 true, 아니면 false
     */
    public boolean validateRefreshToken(String token) {
        return validateToken(token, refreshTokenSecretKey, "Refresh");
    }

    /**
     * JWT 토큰 검증 (내부 메서드)
     */
    private boolean validateToken(String token, SecretKey secretKey, String tokenType) {
        try {
            Jwts.parser()
                    .verifyWith(secretKey)
                    .build()
                    .parseSignedClaims(token);
            return true;
        } catch (SecurityException | MalformedJwtException e) {
            log.warn("{} Token이 유효하지 않습니다: {}", tokenType, e.getMessage());
        } catch (ExpiredJwtException e) {
            log.warn("{} Token이 만료되었습니다: {}", tokenType, e.getMessage());
        } catch (UnsupportedJwtException e) {
            log.warn("지원하지 않는 {} Token 형식입니다: {}", tokenType, e.getMessage());
        } catch (IllegalArgumentException e) {
            log.warn("{} Token이 비어있습니다: {}", tokenType, e.getMessage());
        }
        return false;
    }

    // ==================== 토큰 정보 추출 ====================

    /**
     * Access Token에서 Authentication 객체 생성
     * 
     * @param token JWT Access Token
     * @return Spring Security Authentication 객체
     */
    public Authentication getAuthenticationFromAccessToken(String token) {
        Claims claims = parseAccessTokenClaims(token);

        Long userId = Long.parseLong(claims.getSubject());
        String email = claims.get("email", String.class);
        String nickname = claims.get("nickname", String.class);
        UserRole role = UserRole.valueOf(claims.get("role", String.class));

        // CustomUserDetails 대신 간단한 Principal 객체 사용
        JwtUserPrincipal principal = new JwtUserPrincipal(userId, email, nickname, role);

        return new UsernamePasswordAuthenticationToken(
                principal,
                null,
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + role.name()))
        );
    }

    /**
     * Access Token에서 사용자 ID 추출
     */
    public Long getUserIdFromAccessToken(String token) {
        Claims claims = parseAccessTokenClaims(token);
        return Long.parseLong(claims.getSubject());
    }

    /**
     * Refresh Token에서 사용자 ID 추출
     */
    public Long getUserIdFromRefreshToken(String token) {
        Claims claims = parseRefreshTokenClaims(token);
        return Long.parseLong(claims.getSubject());
    }

    /**
     * Access Token에서 Claims 추출
     */
    private Claims parseAccessTokenClaims(String token) {
        return Jwts.parser()
                .verifyWith(accessTokenSecretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    /**
     * Refresh Token에서 Claims 추출
     */
    private Claims parseRefreshTokenClaims(String token) {
        return Jwts.parser()
                .verifyWith(refreshTokenSecretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // ==================== 유틸리티 ====================

    /**
     * Access Token 만료 시간 (초) 반환
     */
    public long getAccessTokenExpirationInSeconds() {
        return accessTokenValidityInMilliseconds / 1000;
    }

    /**
     * Refresh Token 만료 시간 (초) 반환
     */
    public long getRefreshTokenExpirationInSeconds() {
        return refreshTokenValidityInMilliseconds / 1000;
    }

    /**
     * Token Pair 레코드
     */
    public record TokenPair(String accessToken, String refreshToken) {}
}





