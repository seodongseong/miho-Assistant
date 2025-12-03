package com.mihoassistant.dto.response;

import lombok.Builder;
import lombok.Getter;

/**
 * 토큰 갱신 응답 DTO
 * POST /api/auth/refresh 에서 사용
 */
@Getter
@Builder
public class TokenResponse {

    /**
     * 새로운 Access Token
     */
    private final String accessToken;

    /**
     * 새로운 Refresh Token (갱신된 경우)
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
     * 토큰 응답 생성
     */
    public static TokenResponse of(String accessToken, String refreshToken, long expiresIn) {
        return TokenResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresIn(expiresIn)
                .build();
    }

    /**
     * Access Token만 갱신된 경우
     */
    public static TokenResponse ofAccessToken(String accessToken, long expiresIn) {
        return TokenResponse.builder()
                .accessToken(accessToken)
                .expiresIn(expiresIn)
                .build();
    }
}





