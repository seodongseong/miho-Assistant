package com.mihoassistant.dto.response;

import lombok.Builder;
import lombok.Getter;

/**
 * 중복 확인 응답 DTO
 * GET /api/auth/check-email, GET /api/auth/check-nickname 에서 사용
 */
@Getter
@Builder
public class CheckAvailabilityResponse {

    /**
     * 확인한 값 (이메일 또는 닉네임)
     */
    private final String value;

    /**
     * 필드 타입 (email 또는 nickname)
     */
    private final String field;

    /**
     * 사용 가능 여부
     */
    private final boolean available;

    /**
     * 메시지
     */
    private final String message;

    // ==================== 정적 팩토리 메서드 ====================

    /**
     * 이메일 중복 확인 응답
     */
    public static CheckAvailabilityResponse forEmail(String email, boolean available) {
        return CheckAvailabilityResponse.builder()
                .value(email)
                .field("email")
                .available(available)
                .message(available ? "사용 가능한 이메일입니다." : "이미 사용 중인 이메일입니다.")
                .build();
    }

    /**
     * 닉네임 중복 확인 응답
     */
    public static CheckAvailabilityResponse forNickname(String nickname, boolean available) {
        return CheckAvailabilityResponse.builder()
                .value(nickname)
                .field("nickname")
                .available(available)
                .message(available ? "사용 가능한 닉네임입니다." : "이미 사용 중인 닉네임입니다.")
                .build();
    }
}





