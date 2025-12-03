package com.mihoassistant.service;

import com.mihoassistant.domain.User;
import com.mihoassistant.domain.UserRole;
import com.mihoassistant.domain.UserStatus;
import com.mihoassistant.dto.request.UpdateUserRoleRequest;
import com.mihoassistant.dto.request.UpdateUserStatusRequest;
import com.mihoassistant.dto.request.UserSearchRequest;
import com.mihoassistant.dto.response.AdminStatsResponse;
import com.mihoassistant.dto.response.AdminUserResponse;
import com.mihoassistant.dto.response.PageResponse;
import com.mihoassistant.exception.BusinessException;
import com.mihoassistant.exception.ErrorCode;
import com.mihoassistant.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.TemporalAdjusters;

/**
 * 관리자 기능 서비스
 * 회원 목록 조회, 상태/권한 변경 등 관리자 전용 기능 처리
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminService {

    private final UserRepository userRepository;

    // ==================== 회원 목록 조회 ====================

    /**
     * 회원 목록 조회 (페이징, 검색, 필터)
     * 
     * @param searchRequest 검색 조건
     * @param pageable 페이징 정보
     * @return 페이징된 회원 목록
     */
    public PageResponse<AdminUserResponse> findAllUsers(
            UserSearchRequest searchRequest,
            Pageable pageable
    ) {
        Page<User> userPage;

        if (searchRequest.hasSearch()) {
            // 검색어가 있는 경우
            userPage = findUsersWithSearch(searchRequest, pageable);
        } else if (searchRequest.hasStatusFilter() || searchRequest.hasRoleFilter()) {
            // 필터만 있는 경우
            userPage = findUsersWithFilter(searchRequest, pageable);
        } else {
            // 전체 조회
            userPage = userRepository.findAll(pageable);
        }

        return PageResponse.from(userPage, AdminUserResponse::from);
    }

    /**
     * 검색어로 회원 조회
     */
    private Page<User> findUsersWithSearch(UserSearchRequest request, Pageable pageable) {
        String search = "%" + request.getSearch() + "%";

        if (request.hasStatusFilter() && request.hasRoleFilter()) {
            return userRepository.findByEmailLikeOrNicknameLikeAndStatusAndRole(
                    search, search, request.getStatus(), request.getRole(), pageable);
        } else if (request.hasStatusFilter()) {
            return userRepository.findByEmailLikeOrNicknameLikeAndStatus(
                    search, search, request.getStatus(), pageable);
        } else if (request.hasRoleFilter()) {
            return userRepository.findByEmailLikeOrNicknameLikeAndRole(
                    search, search, request.getRole(), pageable);
        } else {
            return userRepository.findByEmailLikeOrNicknameLike(search, search, pageable);
        }
    }

    /**
     * 필터로 회원 조회
     */
    private Page<User> findUsersWithFilter(UserSearchRequest request, Pageable pageable) {
        if (request.hasStatusFilter() && request.hasRoleFilter()) {
            return userRepository.findByStatusAndRole(
                    request.getStatus(), request.getRole(), pageable);
        } else if (request.hasStatusFilter()) {
            return userRepository.findByStatus(request.getStatus(), pageable);
        } else {
            return userRepository.findByRole(request.getRole(), pageable);
        }
    }

    // ==================== 회원 상세 조회 ====================

    /**
     * 회원 상세 정보 조회
     * 
     * @param userId 사용자 ID
     * @return 회원 상세 정보
     */
    public AdminUserResponse findUserById(Long userId) {
        User user = findUserOrThrow(userId);
        return AdminUserResponse.from(user);
    }

    // ==================== 회원 상태 변경 ====================

    /**
     * 회원 상태 변경 (ACTIVE/INACTIVE)
     * 
     * @param userId 대상 사용자 ID
     * @param request 상태 변경 요청
     * @param adminUserId 관리자 ID (본인 변경 방지)
     * @return 변경된 회원 정보
     */
    @Transactional
    public AdminUserResponse updateUserStatus(
            Long userId,
            UpdateUserStatusRequest request,
            Long adminUserId
    ) {
        // 본인 상태 변경 방지
        if (userId.equals(adminUserId)) {
            throw new BusinessException(ErrorCode.CANNOT_CHANGE_OWN_STATUS);
        }

        User user = findUserOrThrow(userId);
        UserStatus previousStatus = user.getStatus();

        user.updateStatus(request.getStatus());
        User savedUser = userRepository.save(user);

        log.info("회원 상태 변경: userId={}, {} -> {}, reason={}, by={}",
                userId, previousStatus, request.getStatus(), 
                request.getReason(), adminUserId);

        return AdminUserResponse.from(savedUser);
    }

    // ==================== 회원 권한 변경 ====================

    /**
     * 회원 권한 변경 (USER/ADMIN)
     * 
     * @param userId 대상 사용자 ID
     * @param request 권한 변경 요청
     * @param adminUserId 관리자 ID
     * @return 변경된 회원 정보
     */
    @Transactional
    public AdminUserResponse updateUserRole(
            Long userId,
            UpdateUserRoleRequest request,
            Long adminUserId
    ) {
        // 본인 권한 변경 방지
        if (userId.equals(adminUserId)) {
            throw new BusinessException(ErrorCode.CANNOT_CHANGE_OWN_ROLE);
        }

        User user = findUserOrThrow(userId);
        UserRole previousRole = user.getRole();

        user.updateRole(request.getRole());
        User savedUser = userRepository.save(user);

        log.info("회원 권한 변경: userId={}, {} -> {}, by={}",
                userId, previousRole, request.getRole(), adminUserId);

        return AdminUserResponse.from(savedUser);
    }

    // ==================== 회원 삭제 ====================

    /**
     * 회원 삭제 (Soft Delete)
     * 
     * @param userId 대상 사용자 ID
     * @param adminUserId 관리자 ID
     */
    @Transactional
    public void deleteUser(Long userId, Long adminUserId) {
        // 본인 삭제 방지
        if (userId.equals(adminUserId)) {
            throw new BusinessException(ErrorCode.CANNOT_DELETE_SELF);
        }

        User user = findUserOrThrow(userId);
        user.softDelete();
        userRepository.save(user);

        log.info("회원 삭제: userId={}, by={}", userId, adminUserId);
    }

    // ==================== 통계 ====================

    /**
     * 관리자 대시보드용 통계 조회
     * 
     * @return 회원 통계 정보
     */
    public AdminStatsResponse getStats() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfToday = LocalDate.now().atStartOfDay();
        LocalDateTime startOfWeek = LocalDate.now()
                .with(TemporalAdjusters.previousOrSame(java.time.DayOfWeek.MONDAY))
                .atStartOfDay();
        LocalDateTime startOfMonth = LocalDate.now()
                .with(TemporalAdjusters.firstDayOfMonth())
                .atStartOfDay();

        return AdminStatsResponse.builder()
                .totalUsers(userRepository.count())
                .activeUsers(userRepository.countByStatus(UserStatus.ACTIVE))
                .inactiveUsers(userRepository.countByStatus(UserStatus.INACTIVE))
                .adminCount(userRepository.countByRole(UserRole.ADMIN))
                .newUsersToday(userRepository.countByCreatedAtAfter(startOfToday))
                .newUsersThisWeek(userRepository.countByCreatedAtAfter(startOfWeek))
                .newUsersThisMonth(userRepository.countByCreatedAtAfter(startOfMonth))
                .build();
    }

    // ==================== 유틸리티 ====================

    /**
     * 사용자 조회 또는 예외 발생
     */
    private User findUserOrThrow(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
    }
}





