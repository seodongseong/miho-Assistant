import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@contexts/AuthContext';
import { Button } from '@components/common';
import { ROUTES } from '@constants';
import './Dashboard.css';

/**
 * Dashboard 페이지
 * 로그인한 사용자의 메인 대시보드
 */
function Dashboard() {
  const { currentUser, isAdmin, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  // Mock 데이터 (나중에 API로 대체)
  const stats = {
    loginCount: 42,
    joinedDays: Math.floor((new Date() - new Date('2024-01-15')) / (1000 * 60 * 60 * 24)),
    lastLogin: '2분 전',
  };

  const recentActivities = [
    { id: 1, type: 'login', message: '로그인 성공', time: '방금 전', icon: '🔐' },
    { id: 2, type: 'profile', message: '프로필 조회', time: '5분 전', icon: '👤' },
    { id: 3, type: 'login', message: '로그인 성공', time: '어제', icon: '🔐' },
    { id: 4, type: 'signup', message: '회원가입 완료', time: '2024-01-15', icon: '🎉' },
  ];

  const quickActions = [
    { id: 'profile', icon: '👤', label: '프로필 수정', desc: '닉네임, 프로필 이미지 변경' },
    { id: 'password', icon: '🔑', label: '비밀번호 변경', desc: '계정 보안 강화' },
    { id: 'notifications', icon: '🔔', label: '알림 설정', desc: '이메일, 푸시 알림 관리' },
    { id: 'download', icon: '📥', label: '앱 다운로드', desc: '데스크탑 앱 설치' },
  ];

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="dashboard-page">
      {/* 배경 효과 */}
      <div className="dashboard-bg">
        <div className="dashboard-bg-gradient dashboard-bg-gradient--1"></div>
        <div className="dashboard-bg-gradient dashboard-bg-gradient--2"></div>
      </div>

      <div className="dashboard-container">
        {/* 헤더 */}
        <header className="dashboard-header">
          <div className="dashboard-welcome">
            <div className="welcome-avatar">
              <span className="avatar-text">
                {currentUser?.nickname?.charAt(0)?.toUpperCase() || 'U'}
              </span>
              <span className="avatar-status"></span>
            </div>
            <div className="welcome-text">
              <h1 className="dashboard-title">
                안녕하세요, <span className="highlight">{currentUser?.nickname}</span>님!
              </h1>
              <p className="dashboard-subtitle">
                오늘도 Miho Assistant와 함께 생산적인 하루 보내세요 ✨
              </p>
            </div>
          </div>
          <div className="dashboard-header-actions">
            <span className={`role-badge ${isAdmin ? 'admin' : 'user'}`}>
              {isAdmin ? '👑 관리자' : '👤 회원'}
            </span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              로그아웃
            </Button>
          </div>
        </header>

        {/* 탭 네비게이션 */}
        <nav className="dashboard-tabs">
          <button 
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <span className="tab-icon">📊</span>
            개요
          </button>
          <button 
            className={`tab-btn ${activeTab === 'activity' ? 'active' : ''}`}
            onClick={() => setActiveTab('activity')}
          >
            <span className="tab-icon">📋</span>
            활동 기록
          </button>
          <button 
            className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <span className="tab-icon">⚙️</span>
            설정
          </button>
          {isAdmin && (
            <Link to={ROUTES.ADMIN_USERS} className="tab-btn tab-admin">
              <span className="tab-icon">👥</span>
              회원 관리
            </Link>
          )}
        </nav>

        {/* 메인 콘텐츠 */}
        <main className="dashboard-main">
          {activeTab === 'overview' && (
            <>
              {/* 통계 카드 */}
              <section className="stats-section">
                <div className="stat-card glass-effect">
                  <div className="stat-icon">🔐</div>
                  <div className="stat-content">
                    <span className="stat-value">{stats.loginCount}</span>
                    <span className="stat-label">총 로그인</span>
                  </div>
                </div>
                <div className="stat-card glass-effect">
                  <div className="stat-icon">📅</div>
                  <div className="stat-content">
                    <span className="stat-value">{stats.joinedDays}</span>
                    <span className="stat-label">가입 일수</span>
                  </div>
                </div>
                <div className="stat-card glass-effect">
                  <div className="stat-icon">⏰</div>
                  <div className="stat-content">
                    <span className="stat-value">{stats.lastLogin}</span>
                    <span className="stat-label">마지막 로그인</span>
                  </div>
                </div>
                <div className="stat-card glass-effect">
                  <div className="stat-icon">{isAdmin ? '👑' : '⭐'}</div>
                  <div className="stat-content">
                    <span className="stat-value">{isAdmin ? 'ADMIN' : 'USER'}</span>
                    <span className="stat-label">계정 등급</span>
                  </div>
                </div>
              </section>

              {/* 프로필 & 빠른 액션 */}
              <div className="dashboard-grid">
                {/* 프로필 카드 */}
                <section className="profile-card glass-effect">
                  <div className="profile-header">
                    <h2 className="section-title">
                      <span className="title-icon">👤</span>
                      내 프로필
                    </h2>
                    <button className="edit-btn">
                      <span>수정</span>
                    </button>
                  </div>
                  <div className="profile-content">
                    <div className="profile-avatar-large">
                      <span className="avatar-text-large">
                        {currentUser?.nickname?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    </div>
                    <div className="profile-info">
                      <div className="info-row">
                        <span className="info-label">이메일</span>
                        <span className="info-value">{currentUser?.email}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">닉네임</span>
                        <span className="info-value">{currentUser?.nickname}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">역할</span>
                        <span className={`info-badge ${isAdmin ? 'admin' : 'user'}`}>
                          {isAdmin ? '관리자' : '일반 회원'}
                        </span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">상태</span>
                        <span className="info-badge active">활성</span>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 빠른 액션 */}
                <section className="quick-actions glass-effect">
                  <h2 className="section-title">
                    <span className="title-icon">⚡</span>
                    빠른 메뉴
                  </h2>
                  <div className="actions-grid">
                    {quickActions.map((action) => (
                      <button key={action.id} className="action-item">
                        <span className="action-icon">{action.icon}</span>
                        <div className="action-text">
                          <span className="action-label">{action.label}</span>
                          <span className="action-desc">{action.desc}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              </div>

              {/* 최근 활동 미리보기 */}
              <section className="activity-preview glass-effect">
                <div className="section-header">
                  <h2 className="section-title">
                    <span className="title-icon">📋</span>
                    최근 활동
                  </h2>
                  <button 
                    className="view-all-btn"
                    onClick={() => setActiveTab('activity')}
                  >
                    전체 보기 →
                  </button>
                </div>
                <div className="activity-list">
                  {recentActivities.slice(0, 3).map((activity) => (
                    <div key={activity.id} className="activity-item">
                      <span className="activity-icon">{activity.icon}</span>
                      <div className="activity-content">
                        <span className="activity-message">{activity.message}</span>
                        <span className="activity-time">{activity.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === 'activity' && (
            <section className="activity-full glass-effect">
              <h2 className="section-title">
                <span className="title-icon">📋</span>
                전체 활동 기록
              </h2>
              <div className="activity-timeline">
                {recentActivities.map((activity, index) => (
                  <div key={activity.id} className="timeline-item">
                    <div className="timeline-marker">
                      <span className="marker-icon">{activity.icon}</span>
                      {index < recentActivities.length - 1 && <div className="timeline-line"></div>}
                    </div>
                    <div className="timeline-content">
                      <span className="timeline-message">{activity.message}</span>
                      <span className="timeline-time">{activity.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'settings' && (
            <section className="settings-section glass-effect">
              <h2 className="section-title">
                <span className="title-icon">⚙️</span>
                계정 설정
              </h2>
              <div className="settings-list">
                <div className="settings-item">
                  <div className="settings-info">
                    <span className="settings-icon">👤</span>
                    <div className="settings-text">
                      <span className="settings-label">프로필 정보</span>
                      <span className="settings-desc">닉네임, 프로필 이미지 수정</span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">수정</Button>
                </div>
                <div className="settings-item">
                  <div className="settings-info">
                    <span className="settings-icon">🔑</span>
                    <div className="settings-text">
                      <span className="settings-label">비밀번호 변경</span>
                      <span className="settings-desc">계정 보안을 위해 주기적으로 변경하세요</span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">변경</Button>
                </div>
                <div className="settings-item">
                  <div className="settings-info">
                    <span className="settings-icon">🔔</span>
                    <div className="settings-text">
                      <span className="settings-label">알림 설정</span>
                      <span className="settings-desc">이메일, 푸시 알림 관리</span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">설정</Button>
                </div>
                <div className="settings-item danger">
                  <div className="settings-info">
                    <span className="settings-icon">🚪</span>
                    <div className="settings-text">
                      <span className="settings-label">계정 탈퇴</span>
                      <span className="settings-desc">모든 데이터가 삭제됩니다</span>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="danger-btn">탈퇴</Button>
                </div>
              </div>
            </section>
          )}
        </main>

        {/* 푸터 */}
        <footer className="dashboard-footer">
          <Link to={ROUTES.HOME} className="footer-link">
            ← 홈으로 돌아가기
          </Link>
        </footer>
      </div>
    </div>
  );
}

export default Dashboard;
