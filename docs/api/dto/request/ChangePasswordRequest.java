package com.mihoassistant.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 비밀번호 변경 요청 DTO
 * PUT /api/users/me/password
 */
@Getter
@NoArgsConstructor
public class ChangePasswordRequest {

    /**
     * 현재 비밀번호
     * - 필수 입력
     */
    @NotBlank(message = "현재 비밀번호를 입력해주세요.")
    private String currentPassword;

    /**
     * 새 비밀번호
     * - 필수 입력
     * - 8~50자
     * - 대문자, 소문자, 숫자 포함
     */
    @NotBlank(message = "새 비밀번호를 입력해주세요.")
    @Size(min = 8, max = 50, message = "비밀번호는 8자 이상 50자 이하여야 합니다.")
    @Pattern(
        regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$",
        message = "비밀번호는 대문자, 소문자, 숫자를 포함해야 합니다."
    )
    private String newPassword;

    public ChangePasswordRequest(String currentPassword, String newPassword) {
        this.currentPassword = currentPassword;
        this.newPassword = newPassword;
    }
}





