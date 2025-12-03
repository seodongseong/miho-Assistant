package com.mihoassistant.dto.response;

import com.mihoassistant.domain.User;
import lombok.Builder;
import lombok.Getter;

/**
 * 인증 응답 DTO
 * POST /api/auth/signup, POST /api/auth/login 등에서 사용
 */
@Getter
@Builder
public class AuthResponse {

    /**
     * 사용자 정보
     */
    private final UserResponse user;

    /**
     * Access Token
     */
    private final String accessToken;

    /**
     * Refresh Token
     */
    private final String refreshToken;

    /**
     * 토큰 타입 (Bearer)
     */
    @Builder.Default
    private final String tokenType = "Bearer";

    /**
     * Access Token 만료 시간 (초)
     */
    private final long expiresIn;

    // ==================== 정적 팩토리 메서드 ====================

    /**
     * 인증 응답 생성
     */
    public static AuthResponse of(User user, String accessToken, String refreshToken, long expiresIn) {
        return AuthResponse.builder()
                .user(UserResponse.from(user))
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresIn(expiresIn)
                .build();
    }

    /**
     * 회원가입 응답 생성
     */
    public static AuthResponse forSignup(User user, String accessToken, String refreshToken, long expiresIn) {
        return of(user, accessToken, refreshToken, expiresIn);
    }

    /**
     * 로그인 응답 생성
     */
    public static AuthResponse forLogin(User user, String accessToken, String refreshToken, long expiresIn) {
        return of(user, accessToken, refreshToken, expiresIn);
    }
}





