package com.mihoassistant.api.user.controller;

import com.mihoassistant.api.user.dto.response.UserResponse;
import com.mihoassistant.api.user.dto.response.UserStatsResponse;
import com.mihoassistant.api.user.service.UserService;
import com.mihoassistant.common.response.ApiResponse;
import com.mihoassistant.security.CurrentUser;
import com.mihoassistant.security.JwtUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 사용자 API 컨트롤러
 * 로그인한 사용자의 정보 조회/수정 엔드포인트 제공
 */
@Tag(name = "User", description = "사용자 관련 API")
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    /**
     * 현재 로그인한 사용자 정보 조회
     */
    @Operation(summary = "내 정보 조회", description = "현재 로그인한 사용자의 정보를 조회합니다.")
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUser(@CurrentUser JwtUserPrincipal currentUser) {
        UserResponse response = userService.getCurrentUser(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /**
     * 사용자 통계 조회 (대시보드용)
     */
    @Operation(summary = "내 통계 조회", description = "대시보드에 표시할 사용자 통계를 조회합니다.")
    @GetMapping("/me/stats")
    public ResponseEntity<ApiResponse<UserStatsResponse>> getUserStats(@CurrentUser JwtUserPrincipal currentUser) {
        UserStatsResponse response = userService.getUserStats(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}

