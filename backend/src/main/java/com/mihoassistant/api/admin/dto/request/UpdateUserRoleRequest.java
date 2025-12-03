package com.mihoassistant.api.admin.dto.request;

import com.mihoassistant.domain.user.UserRole;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 회원 권한 변경 요청 DTO
 */
@Getter
@NoArgsConstructor
public class UpdateUserRoleRequest {

    @NotNull(message = "역할은 필수입니다.")
    private UserRole role;
}





