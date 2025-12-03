package com.mihoassistant.dto.request;

import com.mihoassistant.domain.UserRole;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 회원 권한 변경 요청 DTO
 * PATCH /api/admin/users/{userId}/role
 */
@Getter
@NoArgsConstructor
public class UpdateUserRoleRequest {

    /**
     * 변경할 권한
     * - USER: 일반 사용자
     * - ADMIN: 관리자
     */
    @NotNull(message = "권한값을 입력해주세요.")
    private UserRole role;

    public UpdateUserRoleRequest(UserRole role) {
        this.role = role;
    }
}





