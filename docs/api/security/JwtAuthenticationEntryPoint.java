package com.mihoassistant.config.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mihoassistant.dto.response.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * JWT 인증 실패 시 처리를 담당하는 EntryPoint
 * 
 * 인증되지 않은 사용자가 보호된 리소스에 접근할 때 호출됨
 * 401 Unauthorized 응답 반환
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationEntryPoint implements AuthenticationEntryPoint {

    private final ObjectMapper objectMapper;

    @Override
    public void commence(
            HttpServletRequest request,
            HttpServletResponse response,
            AuthenticationException authException
    ) throws IOException {

        log.warn("인증 실패 - URI: {}, Message: {}", 
                request.getRequestURI(), 
                authException.getMessage());

        response.setStatus(HttpStatus.UNAUTHORIZED.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());

        ApiResponse<Void> errorResponse = ApiResponse.error(
                "AUTH_REQUIRED",
                "인증이 필요합니다. 로그인 후 다시 시도해주세요."
        );

        response.getWriter().write(objectMapper.writeValueAsString(errorResponse));
    }
}





