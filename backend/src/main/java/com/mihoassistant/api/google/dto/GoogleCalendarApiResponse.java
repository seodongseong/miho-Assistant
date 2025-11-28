package com.mihoassistant.api.google.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Google Calendar API 원본 응답 매핑용 DTO
 * https://www.googleapis.com/calendar/v3/calendars/primary/events 응답 구조
 */
@Getter
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class GoogleCalendarApiResponse {

    private String kind;
    private String etag;
    private String summary;
    private String description;
    private String timeZone;
    private String accessRole;
    private String nextPageToken;
    private List<Item> items;

    /**
     * Google Calendar 이벤트 아이템
     */
    @Getter
    @NoArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Item {
        private String kind;
        private String etag;
        private String id;
        private String status;
        private String htmlLink;
        private String summary;
        private String description;
        private String location;
        private EventDateTime start;
        private EventDateTime end;
    }

    /**
     * 이벤트 시작/종료 시간
     */
    @Getter
    @NoArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class EventDateTime {
        /**
         * 시간이 지정된 이벤트 (예: 2024-01-15T10:00:00+09:00)
         */
        private String dateTime;

        /**
         * 종일 이벤트 (예: 2024-01-15)
         */
        private String date;

        /**
         * 타임존
         */
        private String timeZone;

        /**
         * dateTime 또는 date 중 유효한 값 반환
         */
        public String getEffectiveDateTime() {
            return dateTime != null ? dateTime : date;
        }
    }
}

