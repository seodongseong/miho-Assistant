package com.mihoassistant.api.admin.dto.response;

import lombok.Builder;
import lombok.Getter;

/**
 * 관리자용 회원 통계 응답 DTO
 */
@Getter
@Builder
public class AdminStatsResponse {

    /**
     * 전체 회원 수
     */
    private long totalUsers;

    /**
     * 활성 회원 수
     */
    private long activeUsers;

    /**
     * 비활성 회원 수
     */
    private long inactiveUsers;

    /**
     * 정지된 회원 수
     */
    private long suspendedUsers;

    /**
     * 관리자 수
     */
    private long adminCount;

    /**
     * 일반 사용자 수
     */
    private long userCount;

    /**
     * 오늘 가입한 회원 수
     */
    private long newUsersToday;

    /**
     * 이번 주 가입한 회원 수
     */
    private long newUsersThisWeek;

    /**
     * 이번 달 가입한 회원 수
     */
    private long newUsersThisMonth;
}





