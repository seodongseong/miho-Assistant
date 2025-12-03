package com.mihoassistant.domain;

/**
 * 사용자 권한 Enum
 * Spring Security와 연동하여 권한 관리에 사용
 */
public enum UserRole {
    
    /**
     * 일반 사용자
     * - 자신의 프로필 조회/수정
     * - 대시보드 접근
     */
    USER("ROLE_USER", "일반 사용자"),
    
    /**
     * 관리자
     * - 모든 USER 권한 포함
     * - 회원 목록 조회/관리
     * - 시스템 설정 변경
     */
    ADMIN("ROLE_ADMIN", "관리자");

    private final String authority;
    private final String displayName;

    UserRole(String authority, String displayName) {
        this.authority = authority;
        this.displayName = displayName;
    }

    /**
     * Spring Security Authority 문자열 반환
     * @return "ROLE_USER" 또는 "ROLE_ADMIN"
     */
    public String getAuthority() {
        return authority;
    }

    /**
     * 표시용 이름 반환
     * @return "일반 사용자" 또는 "관리자"
     */
    public String getDisplayName() {
        return displayName;
    }

    /**
     * 권한 비교 (계층적)
     * ADMIN은 USER 권한을 포함
     */
    public boolean hasAuthority(UserRole requiredRole) {
        if (this == ADMIN) {
            return true; // ADMIN은 모든 권한 보유
        }
        return this == requiredRole;
    }
}





