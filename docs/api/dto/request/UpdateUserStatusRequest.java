package com.mihoassistant.dto.request;

import com.mihoassistant.domain.UserStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 회원 상태 변경 요청 DTO
 * PATCH /api/admin/users/{userId}/status
 */
@Getter
@NoArgsConstructor
public class UpdateUserStatusRequest {

    /**
     * 변경할 상태
     * - ACTIVE: 활성
     * - INACTIVE: 비활성
     */
    @NotNull(message = "상태값을 입력해주세요.")
    private UserStatus status;

    /**
     * 변경 사유 (선택)
     */
    private String reason;

    public UpdateUserStatusRequest(UserStatus status, String reason) {
        this.status = status;
        this.reason = reason;
    }
}





