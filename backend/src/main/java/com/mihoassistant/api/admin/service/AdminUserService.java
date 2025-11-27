package com.mihoassistant.api.admin.service;

import com.mihoassistant.api.admin.dto.request.UpdateUserRoleRequest;
import com.mihoassistant.api.admin.dto.request.UpdateUserStatusRequest;
import com.mihoassistant.api.admin.dto.request.UserSearchRequest;
import com.mihoassistant.api.admin.dto.response.AdminStatsResponse;
import com.mihoassistant.api.admin.dto.response.AdminUserDetailResponse;
import com.mihoassistant.api.admin.dto.response.AdminUserResponse;
import com.mihoassistant.api.admin.dto.response.PageResponse;
import com.mihoassistant.common.exception.BusinessException;
import com.mihoassistant.common.response.ErrorCode;
import com.mihoassistant.domain.user.User;
import com.mihoassistant.domain.user.UserRepository;
import com.mihoassistant.domain.user.UserRole;
import com.mihoassistant.domain.user.UserStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 관리자 회원 관리 서비스
 * 
 * 회원 조회, 상태 변경, 역할 변경, 삭제 등의 기능 제공
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminUserService {

    private final UserRepository userRepository;

    // ==================== 회원 조회 ====================

    /**
     * 회원 목록 조회 (페이징, 검색, 필터링)
     */
    public PageResponse<AdminUserResponse> searchUsers(UserSearchRequest request) {
        Pageable pageable = createPageable(request);

        Page<User> userPage = userRepository.searchUsers(
                request.getStatus(),
                request.getRole(),
                request.getSearch(),
                pageable
        );

        List<AdminUserResponse> content = userPage.getContent().stream()
                .map(AdminUserResponse::from)
                .toList();

        log.debug("회원 검색 완료 - 총 {}건, 페이지 {}/{}",
                userPage.getTotalElements(),
                request.getPage() + 1,
                userPage.getTotalPages());

        return PageResponse.from(userPage, content);
    }

    /**
     * 회원 상세 조회
     */
    public AdminUserDetailResponse getUserDetail(Long userId, Long adminId) {
        User user = findUserById(userId);
        return AdminUserDetailResponse.from(user, adminId);
    }

    // ==================== 회원 상태 변경 ====================

    /**
     * 회원 상태 변경 (활성/비활성/정지)
     */
    @Transactional
    public AdminUserResponse updateUserStatus(Long userId, Long adminId, UpdateUserStatusRequest request) {
        // 본인 계정은 변경 불가
        validateNotSelf(userId, adminId, "상태");

        User user = findUserById(userId);
        UserStatus previousStatus = user.getStatus();

        user.changeStatus(request.getStatus());

        log.info("회원 상태 변경 - userId: {}, {} → {}, 사유: {}, 관리자: {}",
                userId, previousStatus, request.getStatus(), request.getReason(), adminId);

        return AdminUserResponse.from(user);
    }

    // ==================== 회원 역할 변경 ====================

    /**
     * 회원 역할 변경 (USER/ADMIN)
     */
    @Transactional
    public AdminUserResponse updateUserRole(Long userId, Long adminId, UpdateUserRoleRequest request) {
        // 본인 계정은 변경 불가
        validateNotSelf(userId, adminId, "역할");

        User user = findUserById(userId);
        UserRole previousRole = user.getRole();

        // 마지막 관리자의 역할 변경 방지
        if (user.isAdmin() && request.getRole() == UserRole.USER) {
            long adminCount = userRepository.countAdmins();
            if (adminCount <= 1) {
                throw new BusinessException(ErrorCode.LAST_ADMIN_CANNOT_CHANGE);
            }
        }

        user.changeRole(request.getRole());

        log.info("회원 역할 변경 - userId: {}, {} → {}, 관리자: {}",
                userId, previousRole, request.getRole(), adminId);

        return AdminUserResponse.from(user);
    }

    // ==================== 회원 삭제 ====================

    /**
     * 회원 삭제 (Soft Delete - 상태를 DELETED로 변경)
     */
    @Transactional
    public void deleteUser(Long userId, Long adminId) {
        // 본인 계정은 삭제 불가
        validateNotSelf(userId, adminId, "삭제");

        User user = findUserById(userId);

        // 관리자 계정은 삭제 불가
        if (user.isAdmin()) {
            throw new BusinessException(ErrorCode.CANNOT_DELETE_ADMIN);
        }

        user.changeStatus(UserStatus.DELETED);

        log.info("회원 삭제 (soft delete) - userId: {}, 관리자: {}", userId, adminId);
    }

    // ==================== 통계 ====================

    /**
     * 회원 통계 조회
     */
    public AdminStatsResponse getStats() {
        long totalUsers = userRepository.count();
        long activeUsers = userRepository.countByStatus(UserStatus.ACTIVE);
        long inactiveUsers = userRepository.countByStatus(UserStatus.INACTIVE);
        long suspendedUsers = userRepository.countByStatus(UserStatus.SUSPENDED);
        long adminCount = userRepository.countByRole(UserRole.ADMIN);
        long userCount = userRepository.countByRole(UserRole.USER);

        // 기간별 신규 가입자 (createdAt 기준)
        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime weekStart = LocalDate.now().minusDays(7).atStartOfDay();
        LocalDateTime monthStart = LocalDate.now().minusDays(30).atStartOfDay();

        long newUsersToday = countUsersCreatedAfter(todayStart);
        long newUsersThisWeek = countUsersCreatedAfter(weekStart);
        long newUsersThisMonth = countUsersCreatedAfter(monthStart);

        return AdminStatsResponse.builder()
                .totalUsers(totalUsers)
                .activeUsers(activeUsers)
                .inactiveUsers(inactiveUsers)
                .suspendedUsers(suspendedUsers)
                .adminCount(adminCount)
                .userCount(userCount)
                .newUsersToday(newUsersToday)
                .newUsersThisWeek(newUsersThisWeek)
                .newUsersThisMonth(newUsersThisMonth)
                .build();
    }

    // ==================== 유틸리티 메서드 ====================

    /**
     * ID로 사용자 조회 (없으면 예외)
     */
    private User findUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
    }

    /**
     * 본인 계정 수정 시도 방지
     */
    private void validateNotSelf(Long targetUserId, Long adminId, String action) {
        if (targetUserId.equals(adminId)) {
            throw new BusinessException(
                    ErrorCode.CANNOT_MODIFY_SELF,
                    String.format("본인 계정의 %s을(를) 변경할 수 없습니다.", action)
            );
        }
    }

    /**
     * Pageable 객체 생성
     */
    private Pageable createPageable(UserSearchRequest request) {
        String[] sortParams = request.getSort().split(",");
        String sortField = sortParams[0];
        Sort.Direction direction = sortParams.length > 1 && sortParams[1].equalsIgnoreCase("asc")
                ? Sort.Direction.ASC
                : Sort.Direction.DESC;

        return PageRequest.of(
                request.getValidatedPage(),
                request.getValidatedSize(),
                Sort.by(direction, sortField)
        );
    }

    /**
     * 특정 날짜 이후 가입한 사용자 수
     */
    private long countUsersCreatedAfter(LocalDateTime dateTime) {
        return userRepository.countByCreatedAtAfter(dateTime);
    }
}

