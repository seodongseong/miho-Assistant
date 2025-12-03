package com.mihoassistant.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mihoassistant.common.response.ApiResponse;
import com.mihoassistant.common.response.ErrorCode;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * 인가 실패 처리 (403 Forbidden)
 * 
 * 인증은 되었으나 권한이 없는 리소스에 접근할 때 호출
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAccessDeniedHandler implements AccessDeniedHandler {

    private final ObjectMapper objectMapper;

    @Override
    public void handle(
            HttpServletRequest request,
            HttpServletResponse response,
            AccessDeniedException accessDeniedException
    ) throws IOException {
        
        log.warn("접근 거부 - URI: {}, Message: {}", 
                request.getRequestURI(), 
                accessDeniedException.getMessage());

        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");

        ApiResponse<Void> errorResponse = ApiResponse.error(
                ErrorCode.FORBIDDEN,
                "접근 권한이 없습니다. 관리자에게 문의해주세요."
        );

        response.getWriter().write(objectMapper.writeValueAsString(errorResponse));
    }
}





