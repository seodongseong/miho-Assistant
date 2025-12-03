package com.mihoassistant.api.admin.dto.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.mihoassistant.domain.user.User;
import com.mihoassistant.domain.user.UserRole;
import com.mihoassistant.domain.user.UserStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

/**
 * 관리자용 회원 상세 정보 응답 DTO
 */
@Getter
@Builder
public class AdminUserDetailResponse {

    private Long id;
    private String email;
    private String nickname;
    private String profileImageUrl;
    private UserRole role;
    private UserStatus status;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime createdAt;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime lastLoginAt;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime updatedAt;

    // 추가 상세 정보
    private boolean canModify;
    private boolean canDelete;

    /**
     * User 엔티티를 AdminUserDetailResponse로 변환
     * 
     * @param user 사용자 엔티티
     * @param currentAdminId 현재 관리자 ID (본인 계정 수정 불가 판단용)
     */
    public static AdminUserDetailResponse from(User user, Long currentAdminId) {
        boolean isSelf = user.getId().equals(currentAdminId);
        
        return AdminUserDetailResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .nickname(user.getNickname())
                .profileImageUrl(user.getProfileImageUrl())
                .role(user.getRole())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .lastLoginAt(user.getLastLoginAt())
                .updatedAt(user.getUpdatedAt())
                .canModify(!isSelf)
                .canDelete(!isSelf && user.getRole() != UserRole.ADMIN)
                .build();
    }
}





