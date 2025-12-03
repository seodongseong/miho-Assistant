package com.mihoassistant.config.security;

import org.springframework.security.core.annotation.AuthenticationPrincipal;

import java.lang.annotation.*;

/**
 * 현재 인증된 사용자 정보를 주입받기 위한 커스텀 어노테이션
 * 
 * 사용 예:
 * <pre>
 * @GetMapping("/me")
 * public ResponseEntity<?> getMyProfile(@CurrentUser JwtUserPrincipal user) {
 *     return ResponseEntity.ok(userService.findById(user.getUserId()));
 * }
 * </pre>
 */
@Target({ElementType.PARAMETER, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Documented
@AuthenticationPrincipal
public @interface CurrentUser {
}





