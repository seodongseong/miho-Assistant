package com.mihoassistant.dto.response;

import lombok.Builder;
import lombok.Getter;

/**
 * 관리자 통계 응답 DTO
 * GET /api/admin/stats
 */
@Getter
@Builder
public class AdminStatsResponse {

    /**
     * 전체 회원 수
     */
    private final long totalUsers;

    /**
     * 활성 회원 수
     */
    private final long activeUsers;

    /**
     * 비활성 회원 수
     */
    private final long inactiveUsers;

    /**
     * 관리자 수
     */
    private final long adminCount;

    /**
     * 오늘 가입한 회원 수
     */
    private final long newUsersToday;

    /**
     * 이번 주 가입한 회원 수
     */
    private final long newUsersThisWeek;

    /**
     * 이번 달 가입한 회원 수
     */
    private final long newUsersThisMonth;
}





