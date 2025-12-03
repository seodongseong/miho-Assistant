package com.mihoassistant.controller;

import com.mihoassistant.config.security.CurrentUser;
import com.mihoassistant.config.security.JwtUserPrincipal;
import com.mihoassistant.domain.UserRole;
import com.mihoassistant.domain.UserStatus;
import com.mihoassistant.dto.request.UpdateUserRoleRequest;
import com.mihoassistant.dto.request.UpdateUserStatusRequest;
import com.mihoassistant.dto.request.UserSearchRequest;
import com.mihoassistant.dto.response.AdminStatsResponse;
import com.mihoassistant.dto.response.AdminUserResponse;
import com.mihoassistant.dto.response.ApiResponse;
import com.mihoassistant.dto.response.PageResponse;
import com.mihoassistant.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * 관리자 API 컨트롤러
 * 회원 관리 기능 (목록 조회, 상태/권한 변경 등)
 * 
 * 모든 엔드포인트는 ADMIN 권한 필요
 */
@Slf4j
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    // ==================== 회원 목록 조회 ====================

    /**
     * 회원 목록 조회 (페이징, 검색, 필터)
     * 
     * @param search 검색어 (이메일/닉네임)
     * @param status 상태 필터
     * @param role 권한 필터
     * @param pageable 페이징 정보
     * @return 페이징된 회원 목록
     */
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<PageResponse<AdminUserResponse>>> getAllUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) UserStatus status,
            @RequestParam(required = false) UserRole role,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC)
            Pageable pageable
    ) {
        log.debug("회원 목록 조회: search={}, status={}, role={}, page={}",
                search, status, role, pageable);

        UserSearchRequest searchRequest = UserSearchRequest.builder()
                .search(search)
                .status(status)
                .role(role)
                .build();

        PageResponse<AdminUserResponse> response = adminService.findAllUsers(searchRequest, pageable);

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    // ==================== 회원 상세 조회 ====================

    /**
     * 회원 상세 조회
     * 
     * @param userId 사용자 ID
     * @return 회원 상세 정보
     */
    @GetMapping("/users/{userId}")
    public ResponseEntity<ApiResponse<AdminUserResponse>> getUserById(
            @PathVariable Long userId
    ) {
        log.debug("회원 상세 조회: userId={}", userId);

        AdminUserResponse response = adminService.findUserById(userId);

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    // ==================== 회원 상태 변경 ====================

    /**
     * 회원 상태 변경 (ACTIVE/INACTIVE)
     * 
     * @param userId 대상 사용자 ID
     * @param request 상태 변경 요청
     * @param admin 현재 관리자 정보
     * @return 변경된 회원 정보
     */
    @PatchMapping("/users/{userId}/status")
    public ResponseEntity<ApiResponse<AdminUserResponse>> updateUserStatus(
            @PathVariable Long userId,
            @Valid @RequestBody UpdateUserStatusRequest request,
            @CurrentUser JwtUserPrincipal admin
    ) {
        log.info("회원 상태 변경 요청: userId={}, status={}, by={}",
                userId, request.getStatus(), admin.getUserId());

        AdminUserResponse response = adminService.updateUserStatus(
                userId, request, admin.getUserId());

        return ResponseEntity.ok(
                ApiResponse.success("회원 상태가 변경되었습니다.", response));
    }

    // ==================== 회원 권한 변경 ====================

    /**
     * 회원 권한 변경 (USER/ADMIN)
     * 
     * @param userId 대상 사용자 ID
     * @param request 권한 변경 요청
     * @param admin 현재 관리자 정보
     * @return 변경된 회원 정보
     */
    @PatchMapping("/users/{userId}/role")
    public ResponseEntity<ApiResponse<AdminUserResponse>> updateUserRole(
            @PathVariable Long userId,
            @Valid @RequestBody UpdateUserRoleRequest request,
            @CurrentUser JwtUserPrincipal admin
    ) {
        log.info("회원 권한 변경 요청: userId={}, role={}, by={}",
                userId, request.getRole(), admin.getUserId());

        AdminUserResponse response = adminService.updateUserRole(
                userId, request, admin.getUserId());

        return ResponseEntity.ok(
                ApiResponse.success("회원 권한이 변경되었습니다.", response));
    }

    // ==================== 회원 삭제 ====================

    /**
     * 회원 삭제 (Soft Delete)
     * 
     * @param userId 대상 사용자 ID
     * @param admin 현재 관리자 정보
     */
    @DeleteMapping("/users/{userId}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(
            @PathVariable Long userId,
            @CurrentUser JwtUserPrincipal admin
    ) {
        log.info("회원 삭제 요청: userId={}, by={}", userId, admin.getUserId());

        adminService.deleteUser(userId, admin.getUserId());

        return ResponseEntity.ok(ApiResponse.success("회원이 삭제되었습니다."));
    }

    // ==================== 통계 ====================

    /**
     * 관리자 대시보드용 통계 조회
     * 
     * @return 회원 통계 정보
     */
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<AdminStatsResponse>> getStats() {
        log.debug("관리자 통계 조회");

        AdminStatsResponse response = adminService.getStats();

        return ResponseEntity.ok(ApiResponse.success(response));
    }
}





