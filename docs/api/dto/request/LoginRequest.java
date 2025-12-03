package com.mihoassistant.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 로그인 요청 DTO
 * POST /api/auth/login
 */
@Getter
@NoArgsConstructor
public class LoginRequest {

    /**
     * 이메일
     * - 필수 입력
     * - 이메일 형식
     */
    @NotBlank(message = "이메일을 입력해주세요.")
    @Email(message = "유효한 이메일 주소를 입력해주세요.")
    private String email;

    /**
     * 비밀번호
     * - 필수 입력
     */
    @NotBlank(message = "비밀번호를 입력해주세요.")
    private String password;

    public LoginRequest(String email, String password) {
        this.email = email;
        this.password = password;
    }
}





