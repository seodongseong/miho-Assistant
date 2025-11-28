package com.mihoassistant.domain.user;

import com.mihoassistant.domain.common.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * 사용자 엔티티
 * 
 * Miho Assistant 회원 정보를 저장
 */
@Entity
@Table(
    name = "users",
    indexes = {
        @Index(name = "idx_user_email", columnList = "email", unique = true),
        @Index(name = "idx_user_nickname", columnList = "nickname"),
        @Index(name = "idx_user_status", columnList = "status"),
        @Index(name = "idx_user_role", columnList = "role")
    }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class User extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false, length = 50)
    private String nickname;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private UserRole role = UserRole.USER;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private UserStatus status = UserStatus.ACTIVE;

    @Column(length = 500)
    private String profileImageUrl;

    private LocalDateTime lastLoginAt;

    @Column(nullable = false)
    @Builder.Default
    private Integer loginCount = 0;

    // ==================== 비즈니스 메서드 ====================

    /**
     * 로그인 시 호출 - 마지막 로그인 시간 및 카운트 업데이트
     */
    public void recordLogin() {
        this.lastLoginAt = LocalDateTime.now();
        this.loginCount = (this.loginCount == null ? 0 : this.loginCount) + 1;
    }

    /**
     * 프로필 정보 수정
     */
    public void updateProfile(String nickname, String profileImageUrl) {
        if (nickname != null && !nickname.isBlank()) {
            this.nickname = nickname;
        }
        if (profileImageUrl != null) {
            this.profileImageUrl = profileImageUrl;
        }
    }

    /**
     * 비밀번호 변경
     */
    public void changePassword(String encodedPassword) {
        this.password = encodedPassword;
    }

    /**
     * 계정 상태 변경
     */
    public void changeStatus(UserStatus newStatus) {
        this.status = newStatus;
    }

    /**
     * 역할 변경 (관리자 전용)
     */
    public void changeRole(UserRole newRole) {
        this.role = newRole;
    }

    /**
     * 계정 활성화 여부
     */
    public boolean isActive() {
        return this.status == UserStatus.ACTIVE;
    }

    /**
     * 관리자 여부
     */
    public boolean isAdmin() {
        return this.role == UserRole.ADMIN;
    }
}


