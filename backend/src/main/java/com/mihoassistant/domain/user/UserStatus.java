package com.mihoassistant.domain.user;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * 사용자 계정 상태
 */
@Getter
@RequiredArgsConstructor
public enum UserStatus {
    
    ACTIVE("활성", "정상적으로 사용 가능한 계정"),
    INACTIVE("비활성", "관리자에 의해 비활성화된 계정"),
    SUSPENDED("정지", "규정 위반으로 정지된 계정"),
    DELETED("삭제", "탈퇴한 계정");

    private final String label;
    private final String description;

    /**
     * 로그인 가능 여부
     */
    public boolean canLogin() {
        return this == ACTIVE;
    }
}





