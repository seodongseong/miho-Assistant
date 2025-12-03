package com.mihoassistant.api.admin.dto.request;

import com.mihoassistant.domain.user.UserRole;
import com.mihoassistant.domain.user.UserStatus;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

/**
 * 회원 검색 요청 DTO
 * 
 * Query Parameter로 전달되는 검색 조건
 */
@Getter
@Setter
@Builder
public class UserSearchRequest {

    /**
     * 검색어 (이메일 또는 닉네임)
     */
    private String search;

    /**
     * 상태 필터 (ACTIVE, INACTIVE, SUSPENDED, DELETED)
     */
    private UserStatus status;

    /**
     * 역할 필터 (USER, ADMIN)
     */
    private UserRole role;

    /**
     * 페이지 번호 (0부터 시작)
     */
    @Builder.Default
    private int page = 0;

    /**
     * 페이지 크기 (최대 100)
     */
    @Builder.Default
    private int size = 10;

    /**
     * 정렬 기준 (예: "createdAt,desc")
     */
    @Builder.Default
    private String sort = "createdAt,desc";

    /**
     * 페이지 크기 유효성 검사
     */
    public int getValidatedSize() {
        if (size <= 0) return 10;
        if (size > 100) return 100;
        return size;
    }

    /**
     * 페이지 번호 유효성 검사
     */
    public int getValidatedPage() {
        return Math.max(page, 0);
    }
}





