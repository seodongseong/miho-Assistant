package com.mihoassistant.domain.user;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * 사용자 Repository
 * 
 * User 엔티티에 대한 데이터 액세스 레이어
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // ==================== 기본 조회 ====================

    /**
     * 이메일로 사용자 조회
     */
    Optional<User> findByEmail(String email);

    /**
     * 닉네임으로 사용자 조회
     */
    Optional<User> findByNickname(String nickname);

    /**
     * 이메일로 활성 사용자 조회 (로그인용)
     */
    @Query("SELECT u FROM User u WHERE u.email = :email AND u.status = 'ACTIVE'")
    Optional<User> findActiveUserByEmail(@Param("email") String email);

    // ==================== 존재 여부 확인 ====================

    /**
     * 이메일 중복 확인
     */
    boolean existsByEmail(String email);

    /**
     * 닉네임 중복 확인
     */
    boolean existsByNickname(String nickname);

    // ==================== 관리자용 조회 ====================

    /**
     * 상태별 사용자 조회 (페이징)
     */
    Page<User> findByStatus(UserStatus status, Pageable pageable);

    /**
     * 역할별 사용자 조회 (페이징)
     */
    Page<User> findByRole(UserRole role, Pageable pageable);

    /**
     * 검색어로 사용자 조회 (이메일 또는 닉네임)
     */
    @Query("SELECT u FROM User u WHERE " +
           "LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(u.nickname) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<User> searchByKeyword(@Param("keyword") String keyword, Pageable pageable);

    /**
     * 복합 조건 검색 (상태, 역할, 검색어)
     */
    @Query("SELECT u FROM User u WHERE " +
           "(:status IS NULL OR u.status = :status) AND " +
           "(:role IS NULL OR u.role = :role) AND " +
           "(:keyword IS NULL OR :keyword = '' OR " +
           "  LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "  LOWER(u.nickname) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<User> searchUsers(
            @Param("status") UserStatus status,
            @Param("role") UserRole role,
            @Param("keyword") String keyword,
            Pageable pageable
    );

    // ==================== 통계 ====================

    /**
     * 상태별 사용자 수
     */
    long countByStatus(UserStatus status);

    /**
     * 역할별 사용자 수
     */
    long countByRole(UserRole role);

    /**
     * 관리자 수
     */
    @Query("SELECT COUNT(u) FROM User u WHERE u.role = 'ADMIN'")
    long countAdmins();

    /**
     * 특정 날짜 이후 가입한 사용자 수
     */
    @Query("SELECT COUNT(u) FROM User u WHERE u.createdAt >= :dateTime")
    long countByCreatedAtAfter(@Param("dateTime") LocalDateTime dateTime);

    /**
     * 특정 기간 내 가입한 사용자 수
     */
    @Query("SELECT COUNT(u) FROM User u WHERE u.createdAt BETWEEN :startDate AND :endDate")
    long countByCreatedAtBetween(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );

    /**
     * 특정 날짜 이후 로그인한 사용자 수 (활성 사용자 측정용)
     */
    @Query("SELECT COUNT(u) FROM User u WHERE u.lastLoginAt >= :dateTime")
    long countByLastLoginAtAfter(@Param("dateTime") LocalDateTime dateTime);
}
