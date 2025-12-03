package com.mihoassistant.security;

import org.springframework.security.core.annotation.AuthenticationPrincipal;

import java.lang.annotation.*;

/**
 * 현재 인증된 사용자 주입 어노테이션
 * 
 * 컨트롤러에서 현재 로그인한 사용자 정보를 쉽게 가져올 수 있음
 * 
 * 사용 예시:
 * <pre>
 * @GetMapping("/me")
 * public UserResponse getMyInfo(@CurrentUser JwtUserPrincipal user) {
 *     return userService.getUserById(user.getId());
 * }
 * </pre>
 */
@Target({ElementType.PARAMETER, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Documented
@AuthenticationPrincipal
public @interface CurrentUser {
}





