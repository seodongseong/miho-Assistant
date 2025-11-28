package com.mihoassistant.common.response;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

/**
 * Miho Assistant 에러 코드 정의
 * 
 * 코드 체계:
 * - AUTH_XXX: 인증 관련
 * - USER_XXX: 사용자 관련
 * - ADMIN_XXX: 관리자 관련
 * - COMMON_XXX: 공통
 */
@Getter
@RequiredArgsConstructor
public enum ErrorCode {

    // ==================== 공통 (COMMON) ====================
    INTERNAL_SERVER_ERROR("COMMON_001", "서버 오류가 발생했습니다.", HttpStatus.INTERNAL_SERVER_ERROR),
    INVALID_REQUEST("COMMON_002", "잘못된 요청입니다.", HttpStatus.BAD_REQUEST),
    RESOURCE_NOT_FOUND("COMMON_003", "요청한 리소스를 찾을 수 없습니다.", HttpStatus.NOT_FOUND),
    METHOD_NOT_ALLOWED("COMMON_004", "허용되지 않은 HTTP 메서드입니다.", HttpStatus.METHOD_NOT_ALLOWED),
    VALIDATION_FAILED("COMMON_005", "입력값 검증에 실패했습니다.", HttpStatus.BAD_REQUEST),

    // ==================== 인증 (AUTH) ====================
    UNAUTHORIZED("AUTH_001", "인증이 필요합니다.", HttpStatus.UNAUTHORIZED),
    FORBIDDEN("AUTH_002", "접근 권한이 없습니다.", HttpStatus.FORBIDDEN),
    INVALID_TOKEN("AUTH_003", "유효하지 않은 토큰입니다.", HttpStatus.UNAUTHORIZED),
    EXPIRED_TOKEN("AUTH_004", "만료된 토큰입니다.", HttpStatus.UNAUTHORIZED),
    LOGIN_FAILED("AUTH_005", "이메일 또는 비밀번호가 올바르지 않습니다.", HttpStatus.UNAUTHORIZED),
    ACCOUNT_DISABLED("AUTH_006", "비활성화된 계정입니다. 관리자에게 문의하세요.", HttpStatus.FORBIDDEN),

    // ==================== 사용자 (USER) ====================
    USER_NOT_FOUND("USER_001", "사용자를 찾을 수 없습니다.", HttpStatus.NOT_FOUND),
    DUPLICATE_EMAIL("USER_002", "이미 사용 중인 이메일입니다.", HttpStatus.CONFLICT),
    DUPLICATE_NICKNAME("USER_003", "이미 사용 중인 닉네임입니다.", HttpStatus.CONFLICT),
    INVALID_PASSWORD("USER_004", "현재 비밀번호가 올바르지 않습니다.", HttpStatus.BAD_REQUEST),
    SAME_PASSWORD("USER_005", "새 비밀번호는 현재 비밀번호와 달라야 합니다.", HttpStatus.BAD_REQUEST),
    INACTIVE_USER("USER_006", "비활성화된 계정입니다.", HttpStatus.FORBIDDEN),

    // ==================== 관리자 (ADMIN) ====================
    CANNOT_MODIFY_SELF("ADMIN_001", "자신의 계정은 수정할 수 없습니다.", HttpStatus.BAD_REQUEST),
    CANNOT_DELETE_ADMIN("ADMIN_002", "관리자 계정은 삭제할 수 없습니다.", HttpStatus.BAD_REQUEST),
    LAST_ADMIN_CANNOT_CHANGE("ADMIN_003", "마지막 관리자의 권한은 변경할 수 없습니다.", HttpStatus.BAD_REQUEST),

    // ==================== Google Calendar (GOOGLE) ====================
    GOOGLE_CALENDAR_NOT_LINKED("GOOGLE_001", "Google 캘린더가 연동되지 않았습니다. 먼저 연동해주세요.", HttpStatus.BAD_REQUEST),
    GOOGLE_TOKEN_EXPIRED("GOOGLE_002", "Google 인증이 만료되었습니다. 다시 연동해주세요.", HttpStatus.UNAUTHORIZED),
    GOOGLE_CALENDAR_API_ERROR("GOOGLE_003", "Google Calendar API 호출 중 오류가 발생했습니다.", HttpStatus.INTERNAL_SERVER_ERROR),
    GOOGLE_AUTH_FAILED("GOOGLE_004", "Google 인증에 실패했습니다.", HttpStatus.UNAUTHORIZED),
    GOOGLE_OAUTH_NOT_LINKED("GOOGLE_005", "Google 계정이 연동되지 않았습니다.", HttpStatus.BAD_REQUEST),
    GOOGLE_OAUTH_TOKEN_NOT_FOUND("GOOGLE_006", "Google 토큰을 찾을 수 없습니다. 다시 연동해주세요.", HttpStatus.UNAUTHORIZED),
    GOOGLE_API_CALL_FAILED("GOOGLE_007", "Google API 호출에 실패했습니다.", HttpStatus.INTERNAL_SERVER_ERROR);

    private final String code;
    private final String message;
    private final HttpStatus httpStatus;
}


