package com.mihoassistant.dto.request;

import com.mihoassistant.domain.UserRole;
import com.mihoassistant.domain.UserStatus;
import lombok.Builder;
import lombok.Getter;

/**
 * 회원 검색 조건 DTO
 * GET /api/admin/users 쿼리 파라미터
 */
@Getter
@Builder
public class UserSearchRequest {

    /**
     * 검색어 (이메일/닉네임)
     */
    private String search;

    /**
     * 상태 필터
     */
    private UserStatus status;

    /**
     * 권한 필터
     */
    private UserRole role;

    /**
     * 검색어가 있는지 확인
     */
    public boolean hasSearch() {
        return search != null && !search.isBlank();
    }

    /**
     * 상태 필터가 있는지 확인
     */
    public boolean hasStatusFilter() {
        return status != null;
    }

    /**
     * 권한 필터가 있는지 확인
     */
    public boolean hasRoleFilter() {
        return role != null;
    }
}





