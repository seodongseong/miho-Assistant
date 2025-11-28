package com.mihoassistant.api.auth.dto.response;

import com.mihoassistant.domain.user.User;
import lombok.Builder;
import lombok.Getter;

/**
 * 인증 응답 DTO
 * 로그인/회원가입 성공 시 반환
 */
@Getter
@Builder
public class AuthResponse {

    private Long id;
    private String email;
    private String nickname;
    private String role;
    private String status;
    private String accessToken;
    private String refreshToken;

    public static AuthResponse of(User user, String accessToken, String refreshToken) {
        return AuthResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .nickname(user.getNickname())
                .role(user.getRole().name())
                .status(user.getStatus().name())
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .build();
    }
}

