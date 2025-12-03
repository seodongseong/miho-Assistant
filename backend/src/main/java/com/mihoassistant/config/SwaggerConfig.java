package com.mihoassistant.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * Swagger/OpenAPI 설정
 * 
 * API 문서 자동 생성 및 JWT 인증 지원
 */
@Configuration
public class SwaggerConfig {

    @Value("${server.port:8080}")
    private int serverPort;

    @Bean
    public OpenAPI openAPI() {
        String securitySchemeName = "Bearer Authentication";

        return new OpenAPI()
                // API 정보
                .info(apiInfo())
                
                // 서버 목록
                .servers(List.of(
                        new Server()
                                .url("http://localhost:" + serverPort)
                                .description("로컬 개발 서버"),
                        new Server()
                                .url("https://api.miho-assistant.com")
                                .description("운영 서버")
                ))
                
                // JWT 인증 설정
                .addSecurityItem(new SecurityRequirement().addList(securitySchemeName))
                .components(new Components()
                        .addSecuritySchemes(securitySchemeName,
                                new SecurityScheme()
                                        .name(securitySchemeName)
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                                        .description("JWT Access Token을 입력하세요. (Bearer 접두사 불필요)")
                        )
                );
    }

    private Info apiInfo() {
        return new Info()
                .title("Miho Assistant API")
                .version("1.0.0")
                .description("""
                        ## Miho Assistant 백엔드 API 문서
                        
                        ### 인증
                        - 대부분의 API는 JWT 토큰 인증이 필요합니다.
                        - 로그인 후 발급받은 Access Token을 사용하세요.
                        
                        ### 역할 (Role)
                        - **USER**: 일반 사용자
                        - **ADMIN**: 관리자
                        
                        ### 에러 코드
                        - **AUTH_XXX**: 인증 관련 에러
                        - **USER_XXX**: 사용자 관련 에러
                        - **ADMIN_XXX**: 관리자 관련 에러
                        - **COMMON_XXX**: 공통 에러
                        """)
                .contact(new Contact()
                        .name("Miho Team")
                        .email("support@miho-assistant.com")
                        .url("https://github.com/miho-assistant"))
                .license(new License()
                        .name("MIT License")
                        .url("https://opensource.org/licenses/MIT"));
    }
}





