package com.mihoassistant.api.user.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

/**
 * 사용자 통계 응답 DTO
 * 대시보드에 표시할 사용자 통계 정보
 */
@Getter
@Builder
public class UserStatsResponse {

    private Integer loginCount;          // 총 로그인 횟수
    private Long joinedDays;             // 가입 일수
    private LocalDateTime lastLoginAt;   // 마지막 로그인 시간
    private String role;                 // 사용자 역할
    private LocalDateTime createdAt;     // 가입일

    public static UserStatsResponse of(Integer loginCount, Long joinedDays, LocalDateTime lastLoginAt, String role, LocalDateTime createdAt) {
        return UserStatsResponse.builder()
                .loginCount(loginCount)
                .joinedDays(joinedDays)
                .lastLoginAt(lastLoginAt)
                .role(role)
                .createdAt(createdAt)
                .build();
    }
}

