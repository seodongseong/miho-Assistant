package com.mihoassistant.api.admin.dto.response;

import lombok.Builder;
import lombok.Getter;
import org.springframework.data.domain.Page;

import java.util.List;

/**
 * 페이징 응답 래퍼 DTO
 * 
 * Spring Data의 Page 객체를 클라이언트 친화적인 형태로 변환
 */
@Getter
@Builder
public class PageResponse<T> {

    /**
     * 데이터 목록
     */
    private List<T> content;

    /**
     * 페이지 정보
     */
    private PageInfo page;

    @Getter
    @Builder
    public static class PageInfo {
        private int number;          // 현재 페이지 (0부터)
        private int size;            // 페이지 크기
        private long totalElements;  // 전체 항목 수
        private int totalPages;      // 전체 페이지 수
        private boolean first;       // 첫 페이지 여부
        private boolean last;        // 마지막 페이지 여부
        private boolean hasNext;     // 다음 페이지 존재 여부
        private boolean hasPrevious; // 이전 페이지 존재 여부
    }

    /**
     * Spring Data Page를 PageResponse로 변환
     */
    public static <T> PageResponse<T> from(Page<T> page) {
        return PageResponse.<T>builder()
                .content(page.getContent())
                .page(PageInfo.builder()
                        .number(page.getNumber())
                        .size(page.getSize())
                        .totalElements(page.getTotalElements())
                        .totalPages(page.getTotalPages())
                        .first(page.isFirst())
                        .last(page.isLast())
                        .hasNext(page.hasNext())
                        .hasPrevious(page.hasPrevious())
                        .build())
                .build();
    }

    /**
     * 변환된 컨텐츠로 PageResponse 생성
     * 
     * @param page 원본 Page
     * @param content 변환된 컨텐츠 리스트
     */
    public static <T, R> PageResponse<R> from(Page<T> page, List<R> content) {
        return PageResponse.<R>builder()
                .content(content)
                .page(PageInfo.builder()
                        .number(page.getNumber())
                        .size(page.getSize())
                        .totalElements(page.getTotalElements())
                        .totalPages(page.getTotalPages())
                        .first(page.isFirst())
                        .last(page.isLast())
                        .hasNext(page.hasNext())
                        .hasPrevious(page.hasPrevious())
                        .build())
                .build();
    }
}





