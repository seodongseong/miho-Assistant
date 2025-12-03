package com.mihoassistant.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 토큰 갱신 요청 DTO
 * POST /api/auth/refresh
 */
@Getter
@NoArgsConstructor
public class TokenRefreshRequest {

    /**
     * Refresh Token
     * - 필수 입력
     */
    @NotBlank(message = "Refresh Token이 필요합니다.")
    private String refreshToken;

    public TokenRefreshRequest(String refreshToken) {
        this.refreshToken = refreshToken;
    }
}





