package com.mihoassistant.dto.request;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 회원가입 요청 DTO
 * POST /api/auth/signup
 */
@Getter
@NoArgsConstructor
public class SignupRequest {

    /**
     * 이메일 (로그인 ID로 사용)
     * - 필수 입력
     * - 이메일 형식
     * - 최대 255자
     */
    @NotBlank(message = "이메일을 입력해주세요.")
    @Email(message = "유효한 이메일 주소를 입력해주세요.")
    @Size(max = 255, message = "이메일은 255자 이하여야 합니다.")
    private String email;

    /**
     * 비밀번호
     * - 필수 입력
     * - 8~50자
     * - 대문자, 소문자, 숫자 포함
     */
    @NotBlank(message = "비밀번호를 입력해주세요.")
    @Size(min = 8, max = 50, message = "비밀번호는 8자 이상 50자 이하여야 합니다.")
    @Pattern(
        regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$",
        message = "비밀번호는 대문자, 소문자, 숫자를 포함해야 합니다."
    )
    private String password;

    /**
     * 닉네임 (표시용)
     * - 필수 입력
     * - 2~20자
     * - 한글, 영문, 숫자만 허용
     */
    @NotBlank(message = "닉네임을 입력해주세요.")
    @Size(min = 2, max = 20, message = "닉네임은 2자 이상 20자 이하여야 합니다.")
    @Pattern(
        regexp = "^[가-힣a-zA-Z0-9]+$",
        message = "닉네임은 한글, 영문, 숫자만 사용 가능합니다."
    )
    private String nickname;

    public SignupRequest(String email, String password, String nickname) {
        this.email = email;
        this.password = password;
        this.nickname = nickname;
    }
}





