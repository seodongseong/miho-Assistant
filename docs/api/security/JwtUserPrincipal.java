package com.mihoassistant.config.security;

import com.mihoassistant.domain.UserRole;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

import java.security.Principal;

/**
 * JWT 토큰에서 추출한 사용자 정보를 담는 Principal 객체
 * Controller에서 @AuthenticationPrincipal로 주입받아 사용
 */
@Getter
@RequiredArgsConstructor
public class JwtUserPrincipal implements Principal {

    /**
     * 사용자 고유 ID
     */
    private final Long userId;

    /**
     * 사용자 이메일
     */
    private final String email;

    /**
     * 사용자 닉네임
     */
    private final String nickname;

    /**
     * 사용자 권한
     */
    private final UserRole role;

    /**
     * Principal 인터페이스 구현
     * @return 사용자 이메일
     */
    @Override
    public String getName() {
        return email;
    }

    /**
     * 관리자 권한 여부 확인
     */
    public boolean isAdmin() {
        return role == UserRole.ADMIN;
    }

    /**
     * 특정 권한 보유 여부 확인
     */
    public boolean hasRole(UserRole requiredRole) {
        return this.role == requiredRole;
    }

    @Override
    public String toString() {
        return String.format("JwtUserPrincipal(userId=%d, email=%s, role=%s)", 
                userId, email, role);
    }
}





