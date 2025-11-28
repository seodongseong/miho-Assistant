package com.mihoassistant.api.google.controller;

import com.mihoassistant.api.google.dto.GoogleCalendarEventsResponse;
import com.mihoassistant.api.google.service.GoogleCalendarService;
import com.mihoassistant.api.google.service.GoogleOAuth2TokenService;
import com.mihoassistant.common.response.ApiResponse;
import com.mihoassistant.security.JwtUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.Map;

/**
 * Google Calendar API 컨트롤러
 * Google 캘린더 연동 및 이벤트 조회 엔드포인트 제공
 */
@Tag(name = "Google Calendar", description = "Google 캘린더 연동 API")
@Slf4j
@RestController
@RequestMapping("/api/google")
@RequiredArgsConstructor
public class GoogleCalendarController {

    private final GoogleCalendarService googleCalendarService;
    private final GoogleOAuth2TokenService googleOAuth2TokenService;

    @Value("${app.cors.allowed-origins:http://localhost:5173}")
    private String frontendUrl;

    // ==================== OAuth2 연동 ====================

    /**
     * Google 캘린더 연동 시작
     * 프론트엔드에서 이 URL을 받아서 리다이렉트하면 Google 로그인 화면으로 이동
     */
    @Operation(summary = "연동 URL 조회", description = "Google 캘린더 연동을 위한 OAuth2 URL을 반환합니다.")
    @GetMapping("/calendar/auth-url")
    public ResponseEntity<ApiResponse<Map<String, String>>> getAuthorizationUrl(Authentication authentication) {
        Long userId = getUserId(authentication);
        String authUrl = googleOAuth2TokenService.generateAuthorizationUrl(userId);

        Map<String, String> result = Map.of(
                "authUrl", authUrl,
                "description", "이 URL로 브라우저를 열면 Google 로그인 화면으로 이동합니다."
        );

        log.info("Google OAuth2 인증 URL 생성 - userId: {}", userId);
        return ResponseEntity.ok(ApiResponse.success("인증 URL 조회 성공", result));
    }

    /**
     * Google OAuth2 콜백 처리
     * Google 로그인 후 리다이렉트되는 엔드포인트
     */
    @GetMapping("/oauth2/callback")
    public void handleOAuth2Callback(
            @RequestParam(required = false) String code,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String error,
            HttpServletResponse response
    ) throws IOException {
        String baseRedirectUrl = frontendUrl.split(",")[0] + "/dashboard";

        if (error != null) {
            log.error("Google OAuth2 인증 실패 - error: {}", error);
            response.sendRedirect(baseRedirectUrl + "?google_error=" + error);
            return;
        }

        if (code == null || state == null) {
            log.error("Google OAuth2 콜백 - 필수 파라미터 누락 (code: {}, state: {})", code, state);
            response.sendRedirect(baseRedirectUrl + "?google_error=invalid_callback");
            return;
        }

        try {
            Long userId = Long.parseLong(state);
            googleOAuth2TokenService.exchangeCodeForToken(code, userId);
            
            log.info("Google OAuth2 연동 성공 - userId: {}", userId);
            response.sendRedirect(baseRedirectUrl + "?google_linked=true");
            
        } catch (NumberFormatException e) {
            log.error("Google OAuth2 콜백 - 잘못된 state 값: {}", state);
            response.sendRedirect(baseRedirectUrl + "?google_error=invalid_state");
        } catch (Exception e) {
            log.error("Google OAuth2 토큰 교환 실패", e);
            response.sendRedirect(baseRedirectUrl + "?google_error=token_exchange_failed");
        }
    }

    // ==================== 캘린더 API ====================

    /**
     * Google 캘린더 이벤트 목록 조회
     * primary 캘린더의 이벤트를 조회합니다.
     */
    @Operation(summary = "캘린더 이벤트 조회", description = "연동된 Google 캘린더의 이벤트 목록을 조회합니다.")
    @GetMapping("/calendar/events")
    public ResponseEntity<ApiResponse<GoogleCalendarEventsResponse>> getCalendarEvents(
            Authentication authentication,
            @RequestParam(required = false) String pageToken
    ) {
        Long userId = getUserId(authentication);
        log.info("Google 캘린더 이벤트 조회 요청 - userId: {}", userId);

        GoogleCalendarEventsResponse response = googleCalendarService.getPrimaryCalendarEvents(userId, pageToken);
        return ResponseEntity.ok(ApiResponse.success("캘린더 이벤트 조회 성공", response));
    }

    /**
     * Google 캘린더 연동 상태 확인
     */
    @Operation(summary = "연동 상태 확인", description = "Google 캘린더 연동 여부를 확인합니다.")
    @GetMapping("/calendar/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCalendarStatus(Authentication authentication) {
        Long userId = getUserId(authentication);
        boolean isLinked = googleOAuth2TokenService.isLinked(userId);

        Map<String, Object> status = Map.of(
                "linked", isLinked,
                "provider", "google",
                "scope", "calendar.readonly"
        );

        String message = isLinked ? "Google 캘린더가 연동되어 있습니다." : "Google 캘린더가 연동되지 않았습니다.";
        log.info("Google 캘린더 상태 조회 - userId: {}, linked: {}", userId, isLinked);
        return ResponseEntity.ok(ApiResponse.success(message, status));
    }

    /**
     * Google 캘린더 연동 해제
     */
    @Operation(summary = "연동 해제", description = "Google 캘린더 연동을 해제합니다.")
    @DeleteMapping("/calendar/disconnect")
    public ResponseEntity<ApiResponse<Void>> disconnectGoogleCalendar(Authentication authentication) {
        Long userId = getUserId(authentication);
        googleOAuth2TokenService.revokeToken(userId);

        log.info("Google 캘린더 연동 해제 - userId: {}", userId);
        return ResponseEntity.ok(ApiResponse.success("Google 캘린더 연동이 해제되었습니다.", null));
    }

    // ==================== Helper ====================

    /**
     * Authentication에서 사용자 ID를 추출합니다.
     */
    private Long getUserId(Authentication authentication) {
        if (authentication.getPrincipal() instanceof JwtUserPrincipal principal) {
            return principal.getId();
        }
        throw new IllegalStateException("인증 정보에서 사용자 ID를 찾을 수 없습니다.");
    }
}
