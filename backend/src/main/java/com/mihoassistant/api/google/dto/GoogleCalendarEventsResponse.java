package com.mihoassistant.api.google.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

/**
 * Google Calendar 이벤트 목록 응답 DTO
 */
@Getter
@Builder
public class GoogleCalendarEventsResponse {

    /**
     * 이벤트 목록
     */
    private List<GoogleEventDto> events;

    /**
     * 총 이벤트 수
     */
    private int totalCount;

    /**
     * 다음 페이지 토큰 (페이징용)
     */
    private String nextPageToken;

    /**
     * 캘린더 타임존
     */
    private String timeZone;

    public static GoogleCalendarEventsResponse of(List<GoogleEventDto> events, String nextPageToken, String timeZone) {
        return GoogleCalendarEventsResponse.builder()
                .events(events)
                .totalCount(events.size())
                .nextPageToken(nextPageToken)
                .timeZone(timeZone)
                .build();
    }
}

