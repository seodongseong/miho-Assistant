package com.mihoassistant.domain;

/**
 * 사용자 계정 상태 Enum
 * 계정의 활성화/비활성화 상태를 관리
 */
public enum UserStatus {

    /**
     * 활성 상태
     * - 정상적으로 서비스 이용 가능
     */
    ACTIVE("활성", "정상적인 계정 상태입니다."),

    /**
     * 비활성 상태
     * - 이메일 인증 미완료
     * - 사용자가 직접 비활성화
     */
    INACTIVE("비활성", "계정이 비활성화되어 있습니다."),

    /**
     * 정지 상태
     * - 관리자에 의한 제재
     * - 이용 약관 위반 등
     */
    SUSPENDED("정지", "계정이 정지되었습니다. 관리자에게 문의하세요."),

    /**
     * 삭제 상태 (Soft Delete)
     * - 회원 탈퇴
     * - 일정 기간 후 완전 삭제 예정
     */
    DELETED("삭제됨", "삭제된 계정입니다.");

    private final String displayName;
    private final String description;

    UserStatus(String displayName, String description) {
        this.displayName = displayName;
        this.description = description;
    }

    /**
     * 표시용 이름 반환
     */
    public String getDisplayName() {
        return displayName;
    }

    /**
     * 상태 설명 반환
     */
    public String getDescription() {
        return description;
    }

    /**
     * 로그인 가능 여부 확인
     * ACTIVE 상태만 로그인 가능
     */
    public boolean canLogin() {
        return this == ACTIVE;
    }

    /**
     * 활성 상태 여부 확인
     */
    public boolean isActive() {
        return this == ACTIVE;
    }

    /**
     * 삭제된 상태 여부 확인
     */
    public boolean isDeleted() {
        return this == DELETED;
    }
}





