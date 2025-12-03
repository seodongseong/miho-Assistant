package com.mihoassistant.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

import java.time.LocalDateTime;

/**
 * User 엔티티
 * 회원 정보를 관리하는 핵심 엔티티
 * 
 * 주요 기능:
 * - 회원 가입/로그인 정보 관리
 * - 권한(Role) 관리 (USER, ADMIN)
 * - 계정 상태(Status) 관리
 * - Soft Delete 지원
 * - Auditing (생성일, 수정일, 로그인일)
 */
@Entity
@Table(
    name = "users",
    indexes = {
        @Index(name = "idx_users_role", columnList = "role"),
        @Index(name = "idx_users_status", columnList = "status"),
        @Index(name = "idx_users_created_at", columnList = "createdAt"),
        @Index(name = "idx_users_last_login_at", columnList = "lastLoginAt"),
        @Index(name = "idx_users_status_role", columnList = "status, role")
    },
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_users_email", columnNames = "email"),
        @UniqueConstraint(name = "uq_users_nickname", columnNames = "nickname")
    }
)
@SQLDelete(sql = "UPDATE users SET deleted_at = NOW(), status = 'DELETED' WHERE id = ?")
@SQLRestriction("deleted_at IS NULL")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 이메일 (로그인 ID로 사용)
     * - 유일해야 함
     * - 이메일 형식 검증 필요
     */
    @Column(nullable = false, unique = true, length = 255)
    private String email;

    /**
     * 비밀번호 (BCrypt 암호화)
     * - 최소 8자 이상
     * - 대소문자, 숫자 포함 권장
     */
    @Column(nullable = false, length = 255)
    private String password;

    /**
     * 닉네임 (표시용)
     * - 유일해야 함
     * - 2~20자
     * - 한글, 영문, 숫자만 허용
     */
    @Column(nullable = false, unique = true, length = 50)
    private String nickname;

    /**
     * 프로필 이미지 URL
     */
    @Column(length = 500)
    private String profileImage;

    /**
     * 사용자 권한
     * - USER: 일반 사용자
     * - ADMIN: 관리자
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private UserRole role = UserRole.USER;

    /**
     * 계정 상태
     * - ACTIVE: 활성
     * - INACTIVE: 비활성 (이메일 미인증)
     * - SUSPENDED: 정지
     * - DELETED: 삭제됨
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private UserStatus status = UserStatus.ACTIVE;

    /**
     * 계정 생성일시
     */
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * 정보 수정일시
     */
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    /**
     * 마지막 로그인 일시
     */
    @Column
    private LocalDateTime lastLoginAt;

    /**
     * 삭제일시 (Soft Delete)
     */
    @Column
    private LocalDateTime deletedAt;

    // ==================== 생명주기 콜백 ====================

    /**
     * 엔티티 생성 전 자동 설정
     */
    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * 엔티티 수정 전 자동 설정
     */
    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // ==================== 비즈니스 메서드 ====================

    /**
     * 비밀번호 변경
     * @param encodedPassword BCrypt로 인코딩된 새 비밀번호
     */
    public void changePassword(String encodedPassword) {
        this.password = encodedPassword;
    }

    /**
     * 닉네임 변경
     * @param nickname 새 닉네임
     */
    public void changeNickname(String nickname) {
        this.nickname = nickname;
    }

    /**
     * 프로필 이미지 변경
     * @param profileImage 새 프로필 이미지 URL
     */
    public void changeProfileImage(String profileImage) {
        this.profileImage = profileImage;
    }

    /**
     * 마지막 로그인 시간 갱신
     */
    public void updateLastLoginAt() {
        this.lastLoginAt = LocalDateTime.now();
    }

    /**
     * 계정 상태 변경
     * @param status 새 상태
     */
    public void changeStatus(UserStatus status) {
        this.status = status;
    }

    /**
     * 권한 변경
     * @param role 새 권한
     */
    public void changeRole(UserRole role) {
        this.role = role;
    }

    /**
     * 활성 상태 여부 확인
     */
    public boolean isActive() {
        return this.status == UserStatus.ACTIVE;
    }

    /**
     * 관리자 여부 확인
     */
    public boolean isAdmin() {
        return this.role == UserRole.ADMIN;
    }

    /**
     * 계정 활성화
     */
    public void activate() {
        this.status = UserStatus.ACTIVE;
    }

    /**
     * 계정 비활성화
     */
    public void deactivate() {
        this.status = UserStatus.INACTIVE;
    }

    /**
     * 계정 정지
     */
    public void suspend() {
        this.status = UserStatus.SUSPENDED;
    }
}





