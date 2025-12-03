package com.mihoassistant.security;

import com.mihoassistant.domain.user.UserRole;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

import java.io.Serializable;

/**
 * JWT 인증된 사용자 Principal
 * 
 * SecurityContext에 저장되는 인증 정보
 * 컨트롤러에서 @AuthenticationPrincipal로 주입받아 사용
 */
@Getter
@RequiredArgsConstructor
public class JwtUserPrincipal implements Serializable {

    private static final long serialVersionUID = 1L;

    private final Long id;
    private final String email;
    private final String nickname;
    private final UserRole role;

    /**
     * 관리자 여부 확인
     */
    public boolean isAdmin() {
        return role == UserRole.ADMIN;
    }

    /**
     * Principal name (Spring Security 호환)
     */
    public String getName() {
        return email;
    }

    @Override
    public String toString() {
        return String.format("JwtUserPrincipal[id=%d, email=%s, role=%s]", id, email, role);
    }
}





