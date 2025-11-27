import { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAdminUsers, useAdminStats } from '@hooks/useAdminUsers';
import { useAuth } from '@contexts/AuthContext';
import { ROUTES } from '@constants';
import './AdminPages.css';

/**
 * AdminUsers 페이지
 * 관리자 전용 회원 관리 페이지
 * - 회원 목록 조회 (페이징)
 * - 회원 검색/필터
 * - 회원 상태/권한 변경
 */
function AdminUsers() {
  const { currentUser } = useAuth();
  
  const {
    userList,
    pageInfo,
    filters,
    isLoading,
    error,
    processingUserId,
    hasActiveFilters,
    handleStatusChange,
    handleRoleChange,
    handleDeleteUser,
    handlePageChange,
    handleSearchChange,
    handleStatusFilterChange,
    handleRoleFilterChange,
    resetFilters,
  } = useAdminUsers();

  const { stats } = useAdminStats();

  // ==================== 로컬 상태 ====================
  
  const [searchInput, setSearchInput] = useState('');
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    type: '',
    userId: null,
    userName: '',
    currentValue: '',
    newValue: '',
  });
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [selectedUser, setSelectedUser] = useState(null);

  // ==================== 디바운스 검색 ====================
  
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      handleSearchChange(searchInput);
    }, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchInput, handleSearchChange]);

  // ==================== 토스트 ====================
  
  const showToast = useCallback((message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  }, []);

  // ==================== 토글 핸들러 (직접 변경) ====================

  const handleStatusToggle = useCallback(async (user) => {
    if (processingUserId || user.id === currentUser?.id) return;
    
    const newStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const result = await handleStatusChange(user.id, newStatus);
    
    if (result?.success) {
      showToast(result.message, 'success');
    } else {
      showToast(result?.message || '상태 변경에 실패했습니다.', 'error');
    }
  }, [processingUserId, currentUser?.id, handleStatusChange, showToast]);

  // ==================== 모달 핸들러 ====================

  const openRoleModal = useCallback((user) => {
    const newRole = user.role === 'USER' ? 'ADMIN' : 'USER';
    setConfirmModal({
      isOpen: true,
      type: 'role',
      userId: user.id,
      userName: user.nickname,
      currentValue: user.role,
      newValue: newRole,
    });
  }, []);

  const openDeleteModal = useCallback((user) => {
    setConfirmModal({
      isOpen: true,
      type: 'delete',
      userId: user.id,
      userName: user.nickname,
      currentValue: '',
      newValue: '',
    });
  }, []);

  const openDetailModal = useCallback((user) => {
    setSelectedUser(user);
  }, []);

  const closeModal = useCallback(() => {
    setConfirmModal({
      isOpen: false,
      type: '',
      userId: null,
      userName: '',
      currentValue: '',
      newValue: '',
    });
  }, []);

  const closeDetailModal = useCallback(() => {
    setSelectedUser(null);
  }, []);

  const confirmAction = useCallback(async () => {
    const { type, userId, newValue } = confirmModal;
    let result;

    switch (type) {
      case 'role':
        result = await handleRoleChange(userId, newValue);
        break;
      case 'delete':
        result = await handleDeleteUser(userId);
        break;
      default:
        return;
    }

    if (result?.success) {
      showToast(result.message, 'success');
    } else {
      showToast(result?.message || '작업에 실패했습니다.', 'error');
    }

    closeModal();
  }, [confirmModal, handleRoleChange, handleDeleteUser, showToast, closeModal]);

  // ==================== 렌더링 헬퍼 ====================

  const renderStatusToggle = (user) => {
    const isActive = user.status === 'ACTIVE';
    const isProcessing = processingUserId === user.id;
    const isSelf = user.id === currentUser?.id;

    return (
      <button
        className={`status-toggle ${isActive ? 'active' : 'inactive'} ${isProcessing ? 'processing' : ''}`}
        onClick={() => handleStatusToggle(user)}
        disabled={isProcessing || isSelf}
        title={isSelf ? '본인 상태는 변경할 수 없습니다' : isActive ? '비활성화하기' : '활성화하기'}
      >
        <span className="toggle-track">
          <span className="toggle-thumb" />
        </span>
        <span className="toggle-label">{isActive ? '활성' : '비활성'}</span>
      </button>
    );
  };

  const renderRoleBadge = (role) => (
    <span className={`role-badge role-${role.toLowerCase()}`}>
      {role === 'ADMIN' ? '👑 관리자' : '👤 사용자'}
    </span>
  );

  const renderPagination = () => {
    if (pageInfo.totalPages <= 1) return null;

    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(0, pageInfo.number - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(pageInfo.totalPages - 1, startPage + maxVisiblePages - 1);

    if (endPage - startPage < maxVisiblePages - 1) {
      startPage = Math.max(0, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          className={`pagination-button ${pageInfo.number === i ? 'active' : ''}`}
          onClick={() => handlePageChange(i)}
          disabled={isLoading}
        >
          {i + 1}
        </button>
      );
    }

    return (
      <div className="pagination">
        <button
          className="pagination-button"
          onClick={() => handlePageChange(0)}
          disabled={pageInfo.first || isLoading}
        >
          «
        </button>
        <button
          className="pagination-button"
          onClick={() => handlePageChange(pageInfo.number - 1)}
          disabled={pageInfo.first || isLoading}
        >
          ‹
        </button>
        {pages}
        <button
          className="pagination-button"
          onClick={() => handlePageChange(pageInfo.number + 1)}
          disabled={pageInfo.last || isLoading}
        >
          ›
        </button>
        <button
          className="pagination-button"
          onClick={() => handlePageChange(pageInfo.totalPages - 1)}
          disabled={pageInfo.last || isLoading}
        >
          »
        </button>
      </div>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // ==================== 렌더 ====================

  return (
    <div className="admin-page">
      <div className="admin-container">
        {/* 헤더 */}
        <header className="admin-header">
          <div className="admin-header-content">
            <h1 className="admin-title">👥 회원 관리</h1>
            <p className="admin-subtitle">
              시스템에 등록된 회원들을 관리합니다
            </p>
          </div>
          <span className="admin-badge">ADMIN</span>
        </header>

        {/* 통계 카드 */}
        {stats && (
          <div className="stats-grid">
            <div className="stat-card glass-effect">
              <span className="stat-icon">👥</span>
              <div className="stat-content">
                <span className="stat-value">{stats.totalUsers}</span>
                <span className="stat-label">전체 회원</span>
              </div>
            </div>
            <div className="stat-card glass-effect stat-active">
              <span className="stat-icon">✅</span>
              <div className="stat-content">
                <span className="stat-value">{stats.activeUsers}</span>
                <span className="stat-label">활성 회원</span>
              </div>
            </div>
            <div className="stat-card glass-effect stat-inactive">
              <span className="stat-icon">⛔</span>
              <div className="stat-content">
                <span className="stat-value">{stats.inactiveUsers}</span>
                <span className="stat-label">비활성 회원</span>
              </div>
            </div>
            <div className="stat-card glass-effect stat-new">
              <span className="stat-icon">🆕</span>
              <div className="stat-content">
                <span className="stat-value">{stats.newUsersToday}</span>
                <span className="stat-label">오늘 가입</span>
              </div>
            </div>
          </div>
        )}

        {/* 개발 모드 배너 */}
        <div className="dev-mode-banner glass-effect">
          <span className="dev-icon">🛠️</span>
          <div className="dev-content">
            <p className="dev-title">개발 모드</p>
            <p className="dev-text">
              현재 <strong>Mock 데이터</strong>를 사용 중입니다. 
              백엔드 연동 시 <code>useAdminUsers.js</code>의 <code>USE_MOCK_DATA</code>를 <code>false</code>로 변경하세요.
            </p>
          </div>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="admin-error-banner">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* 컨텐츠 */}
        <div className="admin-content">
          {/* 툴바 */}
          <div className="admin-toolbar glass-effect">
            <div className="toolbar-search">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="이메일 또는 닉네임으로 검색..."
                className="search-input"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              {searchInput && (
                <button className="search-clear" onClick={() => setSearchInput('')}>
                  ✕
                </button>
              )}
            </div>
            <div className="toolbar-filters">
              <select
                className="filter-select"
                value={filters.status}
                onChange={(e) => handleStatusFilterChange(e.target.value)}
              >
                <option value="">전체 상태</option>
                <option value="ACTIVE">✅ 활성</option>
                <option value="INACTIVE">⛔ 비활성</option>
              </select>
              <select
                className="filter-select"
                value={filters.role}
                onChange={(e) => handleRoleFilterChange(e.target.value)}
              >
                <option value="">전체 역할</option>
                <option value="USER">👤 USER</option>
                <option value="ADMIN">👑 ADMIN</option>
              </select>
              {hasActiveFilters && (
                <button className="filter-reset" onClick={resetFilters}>
                  ↺ 초기화
                </button>
              )}
            </div>
          </div>

          {/* 테이블 */}
          <div className="admin-table-wrapper glass-effect">
            {isLoading ? (
              <div className="table-loading">
                <div className="loading-spinner" />
                <span>회원 목록을 불러오는 중...</span>
              </div>
            ) : userList.length === 0 ? (
              <div className="table-empty">
                <span className="empty-icon">🔍</span>
                <p className="empty-title">
                  {hasActiveFilters ? '검색 결과가 없습니다' : '등록된 회원이 없습니다'}
                </p>
                <p className="empty-desc">
                  {hasActiveFilters && '다른 검색어나 필터를 시도해보세요'}
                </p>
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>이메일</th>
                    <th>닉네임</th>
                    <th>역할</th>
                    <th>상태</th>
                    <th>가입일</th>
                    <th>작업</th>
                  </tr>
                </thead>
                <tbody>
                  {userList.map((user) => (
                    <tr 
                      key={user.id} 
                      className={`
                        ${processingUserId === user.id ? 'processing' : ''}
                        ${user.id === currentUser?.id ? 'self-row' : ''}
                      `}
                    >
                      <td className="id-cell">
                        <span className="id-badge">#{user.id}</span>
                      </td>
                      <td className="email-cell">
                        <span className="email-text">{user.email}</span>
                        {user.id === currentUser?.id && (
                          <span className="me-badge">나</span>
                        )}
                      </td>
                      <td className="nickname-cell">
                        <button 
                          className="nickname-button"
                          onClick={() => openDetailModal(user)}
                        >
                          {user.nickname}
                        </button>
                      </td>
                      <td>{renderRoleBadge(user.role)}</td>
                      <td>{renderStatusToggle(user)}</td>
                      <td className="date-cell">{formatDate(user.createdAt)}</td>
                      <td className="action-cell">
                        {user.id !== currentUser?.id ? (
                          <div className="action-buttons">
                            <button
                              className="action-btn role-btn"
                              onClick={() => openRoleModal(user)}
                              disabled={processingUserId === user.id}
                              title="권한 변경"
                            >
                              🔑
                            </button>
                            <button
                              className="action-btn delete-btn"
                              onClick={() => openDeleteModal(user)}
                              disabled={processingUserId === user.id}
                              title="삭제"
                            >
                              🗑️
                            </button>
                          </div>
                        ) : (
                          <span className="self-badge-small">본인</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* 페이지 정보 & 페이지네이션 */}
          {!isLoading && userList.length > 0 && (
            <div className="table-footer">
              <span className="page-info">
                총 <strong>{pageInfo.totalElements}</strong>명 중{' '}
                <strong>
                  {pageInfo.number * pageInfo.size + 1}-
                  {Math.min((pageInfo.number + 1) * pageInfo.size, pageInfo.totalElements)}
                </strong>
                명 표시
              </span>
              {renderPagination()}
            </div>
          )}
        </div>

        {/* 홈으로 돌아가기 */}
        <div className="admin-back">
          <Link to={ROUTES.DASHBOARD} className="back-link">
            ← 대시보드로 돌아가기
          </Link>
        </div>
      </div>

      {/* 회원 상세 모달 */}
      {selectedUser && (
        <div className="modal-overlay" onClick={closeDetailModal}>
          <div className="modal-content detail-modal glass-effect" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeDetailModal}>✕</button>
            <div className="detail-header">
              <div className="detail-avatar">
                {selectedUser.profileImage ? (
                  <img src={selectedUser.profileImage} alt={selectedUser.nickname} />
                ) : (
                  <span className="avatar-placeholder">
                    {selectedUser.nickname.charAt(0)}
                  </span>
                )}
              </div>
              <div className="detail-info">
                <h3 className="detail-name">{selectedUser.nickname}</h3>
                <p className="detail-email">{selectedUser.email}</p>
              </div>
            </div>
            <div className="detail-body">
              <div className="detail-row">
                <span className="detail-label">ID</span>
                <span className="detail-value">#{selectedUser.id}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">역할</span>
                <span className="detail-value">{renderRoleBadge(selectedUser.role)}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">상태</span>
                <span className={`detail-status status-${selectedUser.status.toLowerCase()}`}>
                  {selectedUser.status === 'ACTIVE' ? '✅ 활성' : '⛔ 비활성'}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">가입일</span>
                <span className="detail-value">{formatDateTime(selectedUser.createdAt)}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">최근 로그인</span>
                <span className="detail-value">{formatDateTime(selectedUser.lastLoginAt)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 확인 모달 */}
      {confirmModal.isOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content glass-effect" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">
              {confirmModal.type === 'role' && '🔑 권한 변경 확인'}
              {confirmModal.type === 'delete' && '🗑️ 회원 삭제 확인'}
            </h3>
            <div className="modal-body">
              {confirmModal.type === 'role' && (
                <p>
                  <strong>{confirmModal.userName}</strong>님의 권한을{' '}
                  <span className="highlight">{confirmModal.currentValue}</span>에서{' '}
                  <span className="highlight">{confirmModal.newValue}</span>로 변경하시겠습니까?
                </p>
              )}
              {confirmModal.type === 'delete' && (
                <p>
                  <strong>{confirmModal.userName}</strong>님을 정말 삭제하시겠습니까?
                  <br />
                  <span className="warning-text">⚠️ 이 작업은 되돌릴 수 없습니다.</span>
                </p>
              )}
            </div>
            <div className="modal-actions">
              <button className="modal-button cancel" onClick={closeModal}>
                취소
              </button>
              <button
                className={`modal-button confirm ${confirmModal.type === 'delete' ? 'danger' : ''}`}
                onClick={confirmAction}
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 토스트 */}
      {toast.show && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' ? '✅' : '⚠️'} {toast.message}
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
