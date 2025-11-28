package com.mihoassistant.api.user.service;

import com.mihoassistant.api.user.dto.response.UserResponse;
import com.mihoassistant.api.user.dto.response.UserStatsResponse;
import com.mihoassistant.common.exception.BusinessException;
import com.mihoassistant.common.response.ErrorCode;
import com.mihoassistant.domain.user.User;
import com.mihoassistant.domain.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

/**
 * 사용자 서비스
 * 사용자 정보 조회, 수정 등 처리
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;

    /**
     * 현재 로그인한 사용자 정보 조회
     */
    public UserResponse getCurrentUser(Long userId) {
        User user = findUserById(userId);
        return UserResponse.from(user);
    }

    /**
     * 사용자 통계 조회 (대시보드용)
     */
    public UserStatsResponse getUserStats(Long userId) {
        User user = findUserById(userId);

        // 가입 일수 계산
        long joinedDays = ChronoUnit.DAYS.between(user.getCreatedAt(), LocalDateTime.now());

        return UserStatsResponse.of(
                user.getLoginCount() != null ? user.getLoginCount() : 0,
                joinedDays,
                user.getLastLoginAt(),
                user.getRole().name(),
                user.getCreatedAt()
        );
    }

    /**
     * ID로 사용자 조회
     */
    private User findUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
    }
}

