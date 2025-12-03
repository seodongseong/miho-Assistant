package com.mihoassistant.security;

import com.mihoassistant.domain.user.User;
import com.mihoassistant.domain.user.UserRole;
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
 * Miho Assistant JWT 토큰 Provider
 * 
 * JWT 토큰의 생성, 검증, 정보 추출을 담당
 * 
 * 토큰 구조:
 * - Access Token: 짧은 유효기간 (1시간), 사용자 정보 포함
 * - Refresh Token: 긴 유효기간 (7일), 사용자 ID만 포함
 */
@Slf4j
@Component
public class JwtTokenProvider {

    private static final String CLAIM_EMAIL = "email";
    private static final String CLAIM_NICKNAME = "nickname";
    private static final String CLAIM_ROLE = "role";

    private final SecretKey accessTokenSecretKey;
    private final SecretKey refreshTokenSecretKey;
    private final long accessTokenValidityMs;
    private final long refreshTokenValidityMs;

    public JwtTokenProvider(
            @Value("${jwt.access-token.secret}") String accessTokenSecret,
            @Value("${jwt.refresh-token.secret}") String refreshTokenSecret,
            @Value("${jwt.access-token.expiration:3600}") long accessTokenExpiration,
            @Value("${jwt.refresh-token.expiration:604800}") long refreshTokenExpiration
    ) {
        this.accessTokenSecretKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(accessTokenSecret));
        this.refreshTokenSecretKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(refreshTokenSecret));
        this.accessTokenValidityMs = accessTokenExpiration * 1000;
        this.refreshTokenValidityMs = refreshTokenExpiration * 1000;
        
        log.info("JWT Provider 초기화 완료 - Access Token: {}초, Refresh Token: {}초",
                accessTokenExpiration, refreshTokenExpiration);
    }

    // ==================== 토큰 생성 ====================

    /**
     * Access Token 생성
     * 사용자 정보(ID, 이메일, 닉네임, 역할)를 포함
     */
    public String generateAccessToken(User user) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + accessTokenValidityMs);

        return Jwts.builder()
                .subject(String.valueOf(user.getId()))
                .claim(CLAIM_EMAIL, user.getEmail())
                .claim(CLAIM_NICKNAME, user.getNickname())
                .claim(CLAIM_ROLE, user.getRole().name())
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(accessTokenSecretKey, Jwts.SIG.HS256)
                .compact();
    }

    /**
     * Refresh Token 생성
     * 사용자 ID만 포함 (보안상 최소 정보)
     */
    public String generateRefreshToken(Long userId) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + refreshTokenValidityMs);

        return Jwts.builder()
                .subject(String.valueOf(userId))
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(refreshTokenSecretKey, Jwts.SIG.HS256)
                .compact();
    }

    /**
     * Access Token + Refresh Token 함께 생성
     */
    public TokenPair generateTokenPair(User user) {
        return new TokenPair(
                generateAccessToken(user),
                generateRefreshToken(user.getId()),
                accessTokenValidityMs / 1000,
                refreshTokenValidityMs / 1000
        );
    }

    // ==================== 토큰 검증 ====================

    /**
     * Access Token 유효성 검증
     */
    public boolean validateAccessToken(String token) {
        return validateToken(token, accessTokenSecretKey, "Access");
    }

    /**
     * Refresh Token 유효성 검증
     */
    public boolean validateRefreshToken(String token) {
        return validateToken(token, refreshTokenSecretKey, "Refresh");
    }

    private boolean validateToken(String token, SecretKey secretKey, String tokenType) {
        try {
            Jwts.parser()
                    .verifyWith(secretKey)
                    .build()
                    .parseSignedClaims(token);
            return true;
        } catch (SecurityException | MalformedJwtException e) {
            log.warn("[{}] 유효하지 않은 토큰: {}", tokenType, e.getMessage());
        } catch (ExpiredJwtException e) {
            log.warn("[{}] 만료된 토큰", tokenType);
        } catch (UnsupportedJwtException e) {
            log.warn("[{}] 지원하지 않는 토큰 형식", tokenType);
        } catch (IllegalArgumentException e) {
            log.warn("[{}] 토큰이 비어있음", tokenType);
        }
        return false;
    }

    /**
     * Access Token 만료 여부만 확인 (Refresh 시 사용)
     */
    public boolean isAccessTokenExpired(String token) {
        try {
            Jwts.parser()
                    .verifyWith(accessTokenSecretKey)
                    .build()
                    .parseSignedClaims(token);
            return false;
        } catch (ExpiredJwtException e) {
            return true;
        } catch (Exception e) {
            return true;
        }
    }

    // ==================== 토큰 정보 추출 ====================

    /**
     * Access Token에서 Authentication 객체 생성
     */
    public Authentication getAuthenticationFromAccessToken(String token) {
        Claims claims = parseAccessTokenClaims(token);

        Long userId = Long.parseLong(claims.getSubject());
        String email = claims.get(CLAIM_EMAIL, String.class);
        String nickname = claims.get(CLAIM_NICKNAME, String.class);
        UserRole role = UserRole.valueOf(claims.get(CLAIM_ROLE, String.class));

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
        return Long.parseLong(parseAccessTokenClaims(token).getSubject());
    }

    /**
     * Refresh Token에서 사용자 ID 추출
     */
    public Long getUserIdFromRefreshToken(String token) {
        return Long.parseLong(parseRefreshTokenClaims(token).getSubject());
    }

    private Claims parseAccessTokenClaims(String token) {
        return Jwts.parser()
                .verifyWith(accessTokenSecretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private Claims parseRefreshTokenClaims(String token) {
        return Jwts.parser()
                .verifyWith(refreshTokenSecretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // ==================== Getter ====================

    public long getAccessTokenExpirationSeconds() {
        return accessTokenValidityMs / 1000;
    }

    public long getRefreshTokenExpirationSeconds() {
        return refreshTokenValidityMs / 1000;
    }

    // ==================== Token Pair Record ====================

    /**
     * 토큰 쌍 (Access + Refresh)
     */
    public record TokenPair(
            String accessToken,
            String refreshToken,
            long accessTokenExpiresIn,
            long refreshTokenExpiresIn
    ) {}
}





