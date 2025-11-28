package com.mihoassistant.api.google.service;

import com.mihoassistant.common.exception.BusinessException;
import com.mihoassistant.common.response.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Google OAuth2 토큰 관리 서비스
 * 
 * - 인증 URL 생성
 * - Authorization Code를 Access Token으로 교환
 * - 토큰 임시 저장 (실제 운영 시 DB 저장 권장)
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class GoogleOAuth2TokenService {

    private final WebClient webClient;

    @Value("${spring.security.oauth2.client.registration.google.client-id}")
    private String clientId;

    @Value("${spring.security.oauth2.client.registration.google.client-secret}")
    private String clientSecret;

    @Value("${spring.security.oauth2.client.registration.google.redirect-uri:http://localhost:8090/api/google/oauth2/callback}")
    private String redirectUri;

    @Value("${spring.security.oauth2.client.registration.google.scope:openid profile email https://www.googleapis.com/auth/calendar.readonly}")
    private String scope;

    private static final String GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
    private static final String GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";

    /**
     * 사용자별 Access Token 저장 (임시 메모리 저장소)
     * 실제 운영 환경에서는 DB 또는 Redis에 저장해야 합니다.
     */
    private final Map<Long, TokenInfo> userTokenStorage = new ConcurrentHashMap<>();

    /**
     * Google OAuth2 인증 URL을 생성합니다.
     *
     * @param userId 사용자 ID (state 파라미터로 전달)
     * @return 인증 URL
     */
    public String generateAuthorizationUrl(Long userId) {
        String encodedRedirectUri = URLEncoder.encode(redirectUri, StandardCharsets.UTF_8);
        String encodedScope = URLEncoder.encode(scope.replace(",", " ").trim(), StandardCharsets.UTF_8);
        
        return GOOGLE_AUTH_URL +
                "?client_id=" + clientId +
                "&redirect_uri=" + encodedRedirectUri +
                "&response_type=code" +
                "&scope=" + encodedScope +
                "&access_type=offline" +
                "&prompt=consent" +
                "&state=" + userId;
    }

    /**
     * Authorization Code를 Access Token으로 교환합니다.
     *
     * @param code Authorization Code
     * @param userId 사용자 ID
     * @return Access Token
     */
    public String exchangeCodeForToken(String code, Long userId) {
        log.info("Google OAuth2 토큰 교환 시작 - userId: {}", userId);

        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("code", code);
        formData.add("client_id", clientId);
        formData.add("client_secret", clientSecret);
        formData.add("redirect_uri", redirectUri);
        formData.add("grant_type", "authorization_code");

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> response = webClient.post()
                    .uri(GOOGLE_TOKEN_URL)
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromFormData(formData))
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            if (response == null) {
                throw new BusinessException(ErrorCode.GOOGLE_API_CALL_FAILED, "토큰 응답이 비어있습니다.");
            }

            String accessToken = (String) response.get("access_token");
            String refreshToken = (String) response.get("refresh_token");
            Integer expiresIn = (Integer) response.get("expires_in");

            if (accessToken == null) {
                log.error("토큰 교환 실패 - 응답: {}", response);
                throw new BusinessException(ErrorCode.GOOGLE_API_CALL_FAILED, "Access Token을 받지 못했습니다.");
            }

            // 토큰 저장
            TokenInfo tokenInfo = new TokenInfo(
                    accessToken,
                    refreshToken,
                    System.currentTimeMillis() + (expiresIn != null ? expiresIn * 1000L : 3600000L)
            );
            userTokenStorage.put(userId, tokenInfo);

            log.info("Google OAuth2 토큰 교환 성공 - userId: {}", userId);
            return accessToken;

        } catch (Exception e) {
            log.error("Google OAuth2 토큰 교환 실패", e);
            throw new BusinessException(ErrorCode.GOOGLE_API_CALL_FAILED, "토큰 교환 실패: " + e.getMessage());
        }
    }

    /**
     * 사용자의 Access Token을 가져옵니다.
     *
     * @param userId 사용자 ID
     * @return Access Token
     */
    public String getAccessToken(Long userId) {
        TokenInfo tokenInfo = userTokenStorage.get(userId);
        
        if (tokenInfo == null) {
            throw new BusinessException(ErrorCode.GOOGLE_OAUTH_NOT_LINKED, "Google 계정이 연동되지 않았습니다.");
        }

        // 토큰 만료 확인 (5분 여유)
        if (tokenInfo.expiresAt < System.currentTimeMillis() + 300000) {
            if (tokenInfo.refreshToken != null) {
                return refreshAccessToken(userId, tokenInfo.refreshToken);
            } else {
                userTokenStorage.remove(userId);
                throw new BusinessException(ErrorCode.GOOGLE_OAUTH_TOKEN_NOT_FOUND, "토큰이 만료되었습니다. 다시 연동해주세요.");
            }
        }

        return tokenInfo.accessToken;
    }

    /**
     * Refresh Token을 사용하여 Access Token을 갱신합니다.
     */
    private String refreshAccessToken(Long userId, String refreshToken) {
        log.info("Google Access Token 갱신 시작 - userId: {}", userId);

        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("client_id", clientId);
        formData.add("client_secret", clientSecret);
        formData.add("refresh_token", refreshToken);
        formData.add("grant_type", "refresh_token");

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> response = webClient.post()
                    .uri(GOOGLE_TOKEN_URL)
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromFormData(formData))
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            if (response == null || response.get("access_token") == null) {
                throw new BusinessException(ErrorCode.GOOGLE_API_CALL_FAILED, "토큰 갱신 실패");
            }

            String newAccessToken = (String) response.get("access_token");
            Integer expiresIn = (Integer) response.get("expires_in");

            // 토큰 업데이트
            TokenInfo tokenInfo = new TokenInfo(
                    newAccessToken,
                    refreshToken,
                    System.currentTimeMillis() + (expiresIn != null ? expiresIn * 1000L : 3600000L)
            );
            userTokenStorage.put(userId, tokenInfo);

            log.info("Google Access Token 갱신 성공 - userId: {}", userId);
            return newAccessToken;

        } catch (Exception e) {
            log.error("Google Access Token 갱신 실패", e);
            userTokenStorage.remove(userId);
            throw new BusinessException(ErrorCode.GOOGLE_OAUTH_TOKEN_NOT_FOUND, "토큰 갱신 실패. 다시 연동해주세요.");
        }
    }

    /**
     * 사용자의 Google 연동을 해제합니다.
     */
    public void revokeToken(Long userId) {
        userTokenStorage.remove(userId);
        log.info("Google 연동 해제 - userId: {}", userId);
    }

    /**
     * 사용자의 Google 연동 상태를 확인합니다.
     */
    public boolean isLinked(Long userId) {
        TokenInfo tokenInfo = userTokenStorage.get(userId);
        return tokenInfo != null && tokenInfo.expiresAt > System.currentTimeMillis();
    }

    /**
     * 토큰 정보를 담는 내부 클래스
     */
    private record TokenInfo(String accessToken, String refreshToken, long expiresAt) {}
}

