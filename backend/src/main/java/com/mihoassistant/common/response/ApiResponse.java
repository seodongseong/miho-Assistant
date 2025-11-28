package com.mihoassistant.common.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

/**
 * 통합 API 응답 래퍼
 * 
 * 모든 API 응답의 일관된 형식 제공
 * 
 * 성공 응답 예시:
 * {
 *   "success": true,
 *   "data": { ... },
 *   "timestamp": "2024-01-01T12:00:00"
 * }
 * 
 * 실패 응답 예시:
 * {
 *   "success": false,
 *   "error": {
 *     "code": "AUTH_001",
 *     "message": "인증에 실패했습니다."
 *   },
 *   "timestamp": "2024-01-01T12:00:00"
 * }
 */
@Getter
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {

    private final boolean success;
    private final String message;
    private final T data;
    private final ErrorDetail error;
    private final LocalDateTime timestamp;

    // ==================== 성공 응답 ====================

    public static <T> ApiResponse<T> success(T data) {
        return new ApiResponse<>(true, null, data, null, LocalDateTime.now());
    }

    public static <T> ApiResponse<T> success(String message, T data) {
        return new ApiResponse<>(true, message, data, null, LocalDateTime.now());
    }

    public static ApiResponse<Void> success() {
        return new ApiResponse<>(true, null, null, null, LocalDateTime.now());
    }

    public static ApiResponse<Void> success(String message) {
        return new ApiResponse<>(true, message, null, null, LocalDateTime.now());
    }

    // ==================== 실패 응답 ====================

    public static <T> ApiResponse<T> error(ErrorCode errorCode) {
        return new ApiResponse<>(
                false,
                null,
                null, 
                new ErrorDetail(errorCode.getCode(), errorCode.getMessage()),
                LocalDateTime.now()
        );
    }

    public static <T> ApiResponse<T> error(ErrorCode errorCode, String customMessage) {
        return new ApiResponse<>(
                false,
                null,
                null, 
                new ErrorDetail(errorCode.getCode(), customMessage),
                LocalDateTime.now()
        );
    }

    public static <T> ApiResponse<T> error(String code, String message) {
        return new ApiResponse<>(
                false,
                null,
                null, 
                new ErrorDetail(code, message),
                LocalDateTime.now()
        );
    }

    // ==================== 에러 상세 정보 ====================

    @Getter
    @AllArgsConstructor
    public static class ErrorDetail {
        private final String code;
        private final String message;
    }
}


