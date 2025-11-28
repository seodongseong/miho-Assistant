package com.mihoassistant.api.google.service;

import com.mihoassistant.api.google.dto.GoogleCalendarApiResponse;
import com.mihoassistant.api.google.dto.GoogleCalendarEventsResponse;
import com.mihoassistant.api.google.dto.GoogleEventDto;
import com.mihoassistant.common.exception.BusinessException;
import com.mihoassistant.common.response.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Google Calendar API 서비스
 * OAuth2 Access Token을 사용하여 Google Calendar API 호출
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class GoogleCalendarService {

    private static final String GOOGLE_CALENDAR_API_BASE_URL = "https://www.googleapis.com/calendar/v3";
    private static final String PRIMARY_CALENDAR_EVENTS_ENDPOINT = "/calendars/primary/events";

    private final GoogleOAuth2TokenService googleOAuth2TokenService;
    private final WebClient.Builder webClientBuilder;

    /**
     * 현재 로그인한 사용자의 Primary 캘린더 이벤트 목록 조회
     *
     * @param userId 사용자 ID
     * @param pageToken 페이지 토큰 (선택)
     * @return 캘린더 이벤트 목록
     */
    public GoogleCalendarEventsResponse getPrimaryCalendarEvents(Long userId, String pageToken) {
        // OAuth2 Access Token 획득
        String accessToken = googleOAuth2TokenService.getAccessToken(userId);

        // Google Calendar API 호출
        GoogleCalendarApiResponse apiResponse = fetchCalendarEvents(accessToken, pageToken);

        // DTO 변환
        List<GoogleEventDto> events = convertToEventDtoList(apiResponse);

        return GoogleCalendarEventsResponse.of(
                events,
                apiResponse.getNextPageToken(),
                apiResponse.getTimeZone()
        );
    }

    /**
     * Google Calendar API 호출하여 이벤트 목록 조회
     */
    private GoogleCalendarApiResponse fetchCalendarEvents(String accessToken, String pageToken) {
        try {
            WebClient webClient = webClientBuilder
                    .baseUrl(GOOGLE_CALENDAR_API_BASE_URL)
                    .defaultHeader("Authorization", "Bearer " + accessToken)
                    .build();

            WebClient.RequestHeadersSpec<?> request = webClient.get()
                    .uri(uriBuilder -> {
                        uriBuilder.path(PRIMARY_CALENDAR_EVENTS_ENDPOINT)
                                .queryParam("maxResults", 50)
                                .queryParam("singleEvents", true)
                                .queryParam("orderBy", "startTime");

                        if (pageToken != null && !pageToken.isBlank()) {
                            uriBuilder.queryParam("pageToken", pageToken);
                        }

                        return uriBuilder.build();
                    });

            GoogleCalendarApiResponse response = request
                    .retrieve()
                    .bodyToMono(GoogleCalendarApiResponse.class)
                    .block();

            if (response == null) {
                log.error("Google Calendar API 응답이 null입니다.");
                throw new BusinessException(ErrorCode.GOOGLE_CALENDAR_API_ERROR);
            }

            log.info("Google Calendar API 호출 성공 - 이벤트 수: {}",
                    response.getItems() != null ? response.getItems().size() : 0);

            return response;

        } catch (WebClientResponseException e) {
            log.error("Google Calendar API 호출 실패 - 상태: {}, 메시지: {}",
                    e.getStatusCode(), e.getResponseBodyAsString());

            if (e.getStatusCode().value() == 401) {
                throw new BusinessException(ErrorCode.GOOGLE_TOKEN_EXPIRED);
            }
            throw new BusinessException(ErrorCode.GOOGLE_CALENDAR_API_ERROR);

        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("Google Calendar API 호출 중 예외 발생", e);
            throw new BusinessException(ErrorCode.GOOGLE_CALENDAR_API_ERROR);
        }
    }

    /**
     * API 응답을 DTO 리스트로 변환
     */
    private List<GoogleEventDto> convertToEventDtoList(GoogleCalendarApiResponse apiResponse) {
        if (apiResponse.getItems() == null || apiResponse.getItems().isEmpty()) {
            return Collections.emptyList();
        }

        return apiResponse.getItems().stream()
                .map(this::convertToEventDto)
                .collect(Collectors.toList());
    }

    /**
     * 개별 이벤트 아이템을 DTO로 변환
     */
    private GoogleEventDto convertToEventDto(GoogleCalendarApiResponse.Item item) {
        return GoogleEventDto.builder()
                .id(item.getId())
                .summary(item.getSummary())
                .description(item.getDescription())
                .start(item.getStart() != null ? item.getStart().getEffectiveDateTime() : null)
                .end(item.getEnd() != null ? item.getEnd().getEffectiveDateTime() : null)
                .location(item.getLocation())
                .status(item.getStatus())
                .build();
    }
}
