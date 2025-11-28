package com.mihoassistant.config;

import com.mihoassistant.domain.user.User;
import com.mihoassistant.domain.user.UserRepository;
import com.mihoassistant.domain.user.UserRole;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * 개발 환경 초기 데이터 생성기
 * 테스트용 관리자/일반 사용자 계정 자동 생성
 */
@Slf4j
@Component
@Profile("dev")  // 개발 환경에서만 실행
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        createTestAccounts();
    }

    private void createTestAccounts() {
        // 관리자 계정 생성
        if (!userRepository.existsByEmail("admin@miho.com")) {
            User admin = User.builder()
                    .email("admin@miho.com")
                    .password(passwordEncoder.encode("password"))
                    .nickname("관리자")
                    .role(UserRole.ADMIN)
                    .build();
            userRepository.save(admin);
            log.info("✅ 테스트 관리자 계정 생성: admin@miho.com / password");
        }

        // 일반 사용자 계정 생성
        if (!userRepository.existsByEmail("user@miho.com")) {
            User user = User.builder()
                    .email("user@miho.com")
                    .password(passwordEncoder.encode("password"))
                    .nickname("일반사용자")
                    .role(UserRole.USER)
                    .build();
            userRepository.save(user);
            log.info("✅ 테스트 사용자 계정 생성: user@miho.com / password");
        }

        log.info("====================================");
        log.info("📋 테스트 계정 정보:");
        log.info("  관리자: admin@miho.com / password");
        log.info("  사용자: user@miho.com / password");
        log.info("====================================");
    }
}
