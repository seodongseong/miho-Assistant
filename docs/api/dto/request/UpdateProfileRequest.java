package com.mihoassistant.dto.request;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 프로필 수정 요청 DTO
 * PATCH /api/users/me
 */
@Getter
@NoArgsConstructor
public class UpdateProfileRequest {

    /**
     * 닉네임 (변경 시에만 입력)
     * - 2~20자
     * - 한글, 영문, 숫자만 허용
     */
    @Size(min = 2, max = 20, message = "닉네임은 2자 이상 20자 이하여야 합니다.")
    @Pattern(
        regexp = "^[가-힣a-zA-Z0-9]+$",
        message = "닉네임은 한글, 영문, 숫자만 사용 가능합니다."
    )
    private String nickname;

    /**
     * 프로필 이미지 URL
     * - 최대 500자
     */
    @Size(max = 500, message = "프로필 이미지 URL은 500자 이하여야 합니다.")
    private String profileImage;

    public UpdateProfileRequest(String nickname, String profileImage) {
        this.nickname = nickname;
        this.profileImage = profileImage;
    }
}





