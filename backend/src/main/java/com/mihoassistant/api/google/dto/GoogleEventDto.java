package com.mihoassistant.api.google.dto;

import lombok.Builder;
import lombok.Getter;

/**
 * Google Calendar 이벤트 DTO
 * Google Calendar API 응답에서 필요한 필드만 추출
 */
@Getter
@Builder
public class GoogleEventDto {

    /**
     * 이벤트 고유 ID
     */
    private String id;

    /**
     * 이벤트 제목
     */
    private String summary;

    /**
     * 이벤트 설명 (선택)
     */
    private String description;

    /**
     * 시작 시간 (dateTime 또는 date)
     */
    private String start;

    /**
     * 종료 시간 (dateTime 또는 date)
     */
    private String end;

    /**
     * 이벤트 위치 (선택)
     */
    private String location;

    /**
     * 이벤트 상태 (confirmed, tentative, cancelled)
     */
    private String status;
}

