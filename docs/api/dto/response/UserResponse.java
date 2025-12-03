package com.mihoassistant.dto.response;

import com.mihoassistant.domain.User;
import com.mihoassistant.domain.UserRole;
import com.mihoassistant.domain.UserStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

/**
 * 사용자 정보 응답 DTO
 * GET /api/users/me 등에서 사용
 */
@Getter
@Builder
public class UserResponse {

    /**
     * 사용자 ID
     */
    private final Long id;

    /**
     * 이메일
     */
    private final String email;

    /**
     * 닉네임
     */
    private final String nickname;

    /**
     * 프로필 이미지 URL
     */
    private final String profileImage;

    /**
     * 권한
     */
    private final UserRole role;

    /**
     * 상태
     */
    private final UserStatus status;

    /**
     * 계정 생성일시
     */
    private final LocalDateTime createdAt;

    /**
     * 마지막 로그인 일시
     */
    private final LocalDateTime lastLoginAt;

    // ==================== 정적 팩토리 메서드 ====================

    /**
     * User 엔티티를 UserResponse로 변환
     */
    public static UserResponse from(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .nickname(user.getNickname())
                .profileImage(user.getProfileImage())
                .role(user.getRole())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .lastLoginAt(user.getLastLoginAt())
                .build();
    }

    /**
     * 간략한 정보만 포함하는 응답 (목록 조회용)
     */
    public static UserResponse summary(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .nickname(user.getNickname())
                .profileImage(user.getProfileImage())
                .role(user.getRole())
                .status(user.getStatus())
                .build();
    }
}





