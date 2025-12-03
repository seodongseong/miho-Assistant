package com.mihoassistant;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * Miho Assistant 백엔드 애플리케이션 메인 클래스
 * 
 * @author Miho Team
 * @since 1.0.0
 */
@SpringBootApplication
@EnableJpaAuditing
public class MihoAssistantApplication {

    public static void main(String[] args) {
        SpringApplication.run(MihoAssistantApplication.class, args);
    }
}





