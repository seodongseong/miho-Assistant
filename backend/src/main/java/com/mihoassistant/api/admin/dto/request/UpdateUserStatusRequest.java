package com.mihoassistant.api.admin.dto.request;

import com.mihoassistant.domain.user.UserStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 회원 상태 변경 요청 DTO
 */
@Getter
@NoArgsConstructor
public class UpdateUserStatusRequest {

    @NotNull(message = "상태는 필수입니다.")
    private UserStatus status;

    /**
     * 변경 사유 (선택)
     */
    private String reason;
}





