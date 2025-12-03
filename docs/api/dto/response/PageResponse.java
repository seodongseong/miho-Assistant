package com.mihoassistant.dto.response;

import lombok.Builder;
import lombok.Getter;
import org.springframework.data.domain.Page;

import java.util.List;
import java.util.function.Function;

/**
 * 페이징 응답 DTO
 * 페이징 처리된 목록 조회 시 사용
 * 
 * @param <T> 컨텐츠 타입
 */
@Getter
@Builder
public class PageResponse<T> {

    /**
     * 페이지 컨텐츠 목록
     */
    private final List<T> content;

    /**
     * 페이지 메타데이터
     */
    private final PageMetadata page;

    // ==================== 정적 팩토리 메서드 ====================

    /**
     * Spring Data Page를 PageResponse로 변환
     */
    public static <T> PageResponse<T> from(Page<T> page) {
        return PageResponse.<T>builder()
                .content(page.getContent())
                .page(PageMetadata.from(page))
                .build();
    }

    /**
     * Spring Data Page를 변환 함수와 함께 PageResponse로 변환
     */
    public static <T, R> PageResponse<R> from(Page<T> page, Function<T, R> converter) {
        List<R> convertedContent = page.getContent().stream()
                .map(converter)
                .toList();

        return PageResponse.<R>builder()
                .content(convertedContent)
                .page(PageMetadata.from(page))
                .build();
    }

    /**
     * 페이지 메타데이터
     */
    @Getter
    @Builder
    public static class PageMetadata {
        /**
         * 현재 페이지 번호 (0부터 시작)
         */
        private final int number;

        /**
         * 페이지 크기
         */
        private final int size;

        /**
         * 전체 요소 수
         */
        private final long totalElements;

        /**
         * 전체 페이지 수
         */
        private final int totalPages;

        /**
         * 첫 페이지 여부
         */
        private final boolean first;

        /**
         * 마지막 페이지 여부
         */
        private final boolean last;

        /**
         * 다음 페이지 존재 여부
         */
        private final boolean hasNext;

        /**
         * 이전 페이지 존재 여부
         */
        private final boolean hasPrevious;

        public static <T> PageMetadata from(Page<T> page) {
            return PageMetadata.builder()
                    .number(page.getNumber())
                    .size(page.getSize())
                    .totalElements(page.getTotalElements())
                    .totalPages(page.getTotalPages())
                    .first(page.isFirst())
                    .last(page.isLast())
                    .hasNext(page.hasNext())
                    .hasPrevious(page.hasPrevious())
                    .build();
        }
    }
}





