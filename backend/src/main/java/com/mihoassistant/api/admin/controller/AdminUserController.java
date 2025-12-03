package com.mihoassistant.api.admin.controller;

import com.mihoassistant.api.admin.dto.request.UpdateUserRoleRequest;
import com.mihoassistant.api.admin.dto.request.UpdateUserStatusRequest;
import com.mihoassistant.api.admin.dto.request.UserSearchRequest;
import com.mihoassistant.api.admin.dto.response.AdminStatsResponse;
import com.mihoassistant.api.admin.dto.response.AdminUserDetailResponse;
import com.mihoassistant.api.admin.dto.response.AdminUserResponse;
import com.mihoassistant.api.admin.dto.response.PageResponse;
import com.mihoassistant.api.admin.service.AdminUserService;
import com.mihoassistant.common.response.ApiResponse;
import com.mihoassistant.domain.user.UserRole;
import com.mihoassistant.domain.user.UserStatus;
import com.mihoassistant.security.CurrentUser;
import com.mihoassistant.security.JwtUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * 관리자 회원 관리 API 컨트롤러
 * 
 * 모든 API는 ADMIN 권한 필요
 * 
 * 기능:
 * - 회원 목록 조회 (페이징, 검색, 필터링)
 * - 회원 상세 조회
 * - 회원 상태 변경
 * - 회원 역할 변경
 * - 회원 삭제 (Soft Delete)
 * - 회원 통계
 */
@Tag(name = "Admin - Users", description = "관리자 회원 관리 API")
@Slf4j
@RestController
@RequestMapping("/api/v1/admin/users")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    private final AdminUserService adminUserService;

    // ==================== 회원 조회 ====================

    /**
     * 회원 목록 조회
     */
    @Operation(summary = "회원 목록 조회", description = "페이징, 검색, 필터링이 가능한 회원 목록을 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<AdminUserResponse>>> getUsers(
            @Parameter(description = "검색어 (이메일/닉네임)")
            @RequestParam(required = false) String search,

            @Parameter(description = "상태 필터")
            @RequestParam(required = false) UserStatus status,

            @Parameter(description = "역할 필터")
            @RequestParam(required = false) UserRole role,

            @Parameter(description = "페이지 번호 (0부터)")
            @RequestParam(defaultValue = "0") int page,

            @Parameter(description = "페이지 크기")
            @RequestParam(defaultValue = "10") int size,

            @Parameter(description = "정렬 기준 (예: createdAt,desc)")
            @RequestParam(defaultValue = "createdAt,desc") String sort
    ) {
        log.debug("회원 목록 조회 요청 - page: {}, size: {}, search: {}, status: {}, role: {}",
                page, size, search, status, role);

        UserSearchRequest request = UserSearchRequest.builder()
                .search(search)
                .status(status)
                .role(role)
                .page(page)
                .size(size)
                .sort(sort)
                .build();

        PageResponse<AdminUserResponse> response = adminUserService.searchUsers(request);

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /**
     * 회원 상세 조회
     */
    @Operation(summary = "회원 상세 조회", description = "특정 회원의 상세 정보를 조회합니다.")
    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<AdminUserDetailResponse>> getUserDetail(
            @Parameter(description = "사용자 ID")
            @PathVariable Long userId,

            @CurrentUser JwtUserPrincipal admin
    ) {
        log.debug("회원 상세 조회 요청 - userId: {}, 관리자: {}", userId, admin.getId());

        AdminUserDetailResponse response = adminUserService.getUserDetail(userId, admin.getId());

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    // ==================== 회원 상태 변경 ====================

    /**
     * 회원 상태 변경
     */
    @Operation(summary = "회원 상태 변경", description = "회원의 상태(ACTIVE/INACTIVE/SUSPENDED)를 변경합니다.")
    @PatchMapping("/{userId}/status")
    public ResponseEntity<ApiResponse<AdminUserResponse>> updateUserStatus(
            @Parameter(description = "사용자 ID")
            @PathVariable Long userId,

            @Valid @RequestBody UpdateUserStatusRequest request,

            @CurrentUser JwtUserPrincipal admin
    ) {
        log.info("회원 상태 변경 요청 - userId: {}, newStatus: {}, 관리자: {}",
                userId, request.getStatus(), admin.getId());

        AdminUserResponse response = adminUserService.updateUserStatus(userId, admin.getId(), request);

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    // ==================== 회원 역할 변경 ====================

    /**
     * 회원 역할 변경
     */
    @Operation(summary = "회원 역할 변경", description = "회원의 역할(USER/ADMIN)을 변경합니다.")
    @PatchMapping("/{userId}/role")
    public ResponseEntity<ApiResponse<AdminUserResponse>> updateUserRole(
            @Parameter(description = "사용자 ID")
            @PathVariable Long userId,

            @Valid @RequestBody UpdateUserRoleRequest request,

            @CurrentUser JwtUserPrincipal admin
    ) {
        log.info("회원 역할 변경 요청 - userId: {}, newRole: {}, 관리자: {}",
                userId, request.getRole(), admin.getId());

        AdminUserResponse response = adminUserService.updateUserRole(userId, admin.getId(), request);

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    // ==================== 회원 삭제 ====================

    /**
     * 회원 삭제 (Soft Delete)
     */
    @Operation(summary = "회원 삭제", description = "회원을 삭제합니다. (Soft Delete - 상태를 DELETED로 변경)")
    @DeleteMapping("/{userId}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(
            @Parameter(description = "사용자 ID")
            @PathVariable Long userId,

            @CurrentUser JwtUserPrincipal admin
    ) {
        log.info("회원 삭제 요청 - userId: {}, 관리자: {}", userId, admin.getId());

        adminUserService.deleteUser(userId, admin.getId());

        return ResponseEntity.ok(ApiResponse.success());
    }

    // ==================== 통계 ====================

    /**
     * 회원 통계 조회
     */
    @Operation(summary = "회원 통계", description = "전체 회원 통계를 조회합니다.")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<AdminStatsResponse>> getStats() {
        log.debug("회원 통계 조회 요청");

        AdminStatsResponse response = adminUserService.getStats();

        return ResponseEntity.ok(ApiResponse.success(response));
    }
}





