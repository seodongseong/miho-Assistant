package com.mihoassistant.repository;

import com.mihoassistant.domain.User;
import com.mihoassistant.domain.UserRole;
import com.mihoassistant.domain.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * User Repository
 * 회원 데이터 접근 레이어
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // ==================== 기본 조회 ====================

    /**
     * 이메일로 사용자 조회
     * @param email 이메일
     * @return 사용자 (Optional)
     */
    Optional<User> findByEmail(String email);

    /**
     * 닉네임으로 사용자 조회
     * @param nickname 닉네임
     * @return 사용자 (Optional)
     */
    Optional<User> findByNickname(String nickname);

    // ==================== 존재 여부 확인 ====================

    /**
     * 이메일 존재 여부 확인
     * @param email 이메일
     * @return 존재 여부
     */
    boolean existsByEmail(String email);

    /**
     * 닉네임 존재 여부 확인
     * @param nickname 닉네임
     * @return 존재 여부
     */
    boolean existsByNickname(String nickname);

    // ==================== 상태/권한별 조회 ====================

    /**
     * 상태별 사용자 목록 조회
     * @param status 상태
     * @param pageable 페이징 정보
     * @return 페이징된 사용자 목록
     */
    Page<User> findByStatus(UserStatus status, Pageable pageable);

    /**
     * 권한별 사용자 목록 조회
     * @param role 권한
     * @param pageable 페이징 정보
     * @return 페이징된 사용자 목록
     */
    Page<User> findByRole(UserRole role, Pageable pageable);

    /**
     * 상태 및 권한별 사용자 목록 조회
     * @param status 상태
     * @param role 권한
     * @param pageable 페이징 정보
     * @return 페이징된 사용자 목록
     */
    Page<User> findByStatusAndRole(UserStatus status, UserRole role, Pageable pageable);

    // ==================== 검색 ====================

    /**
     * 이메일 또는 닉네임으로 검색
     * @param email 이메일 검색어
     * @param nickname 닉네임 검색어
     * @param pageable 페이징 정보
     * @return 페이징된 사용자 목록
     */
    @Query("SELECT u FROM User u WHERE " +
           "u.email LIKE %:email% OR u.nickname LIKE %:nickname%")
    Page<User> searchByEmailOrNickname(
        @Param("email") String email,
        @Param("nickname") String nickname,
        Pageable pageable
    );

    /**
     * 관리자용 회원 검색 (상태, 권한 필터 포함)
     * @param search 검색어 (이메일/닉네임)
     * @param status 상태 필터 (nullable)
     * @param role 권한 필터 (nullable)
     * @param pageable 페이징 정보
     * @return 페이징된 사용자 목록
     */
    @Query("SELECT u FROM User u WHERE " +
           "(:search IS NULL OR u.email LIKE %:search% OR u.nickname LIKE %:search%) AND " +
           "(:status IS NULL OR u.status = :status) AND " +
           "(:role IS NULL OR u.role = :role)")
    Page<User> searchUsers(
        @Param("search") String search,
        @Param("status") UserStatus status,
        @Param("role") UserRole role,
        Pageable pageable
    );

    // ==================== 통계 ====================

    /**
     * 상태별 회원 수 조회
     * @param status 상태
     * @return 회원 수
     */
    long countByStatus(UserStatus status);

    /**
     * 권한별 회원 수 조회
     * @param role 권한
     * @return 회원 수
     */
    long countByRole(UserRole role);

    /**
     * 특정 기간 내 가입한 회원 수 조회
     * @param startDate 시작일
     * @param endDate 종료일
     * @return 회원 수
     */
    @Query("SELECT COUNT(u) FROM User u WHERE u.createdAt BETWEEN :startDate AND :endDate")
    long countByCreatedAtBetween(
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate
    );

    /**
     * 특정 기간 내 로그인한 회원 수 조회
     * @param startDate 시작일
     * @param endDate 종료일
     * @return 회원 수
     */
    @Query("SELECT COUNT(u) FROM User u WHERE u.lastLoginAt BETWEEN :startDate AND :endDate")
    long countByLastLoginAtBetween(
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate
    );

    // ==================== 업데이트 ====================

    /**
     * 마지막 로그인 시간 업데이트
     * @param userId 사용자 ID
     * @param lastLoginAt 로그인 시간
     */
    @Modifying
    @Query("UPDATE User u SET u.lastLoginAt = :lastLoginAt WHERE u.id = :userId")
    void updateLastLoginAt(
        @Param("userId") Long userId,
        @Param("lastLoginAt") LocalDateTime lastLoginAt
    );

    /**
     * 상태 일괄 업데이트
     * @param userIds 사용자 ID 목록
     * @param status 변경할 상태
     */
    @Modifying
    @Query("UPDATE User u SET u.status = :status WHERE u.id IN :userIds")
    void updateStatusByIds(
        @Param("userIds") Iterable<Long> userIds,
        @Param("status") UserStatus status
    );
}





