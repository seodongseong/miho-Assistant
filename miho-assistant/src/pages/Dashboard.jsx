import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '@contexts/AuthContext';
import { Button } from '@components/common';
import { ROUTES } from '@constants';
import { getUserStats } from '@api/userApi';
import {
  getGoogleCalendarStatus,
  getGoogleCalendarEvents,
  startGoogleCalendarAuth,
  disconnectGoogleCalendar,
  formatEventDuration,
} from '@api/googleCalendarApi';
import './Dashboard.css';

/**
 * Dashboard 페이지
 * 로그인한 사용자의 메인 대시보드
 */
function Dashboard() {
  const { currentUser, isAdmin, logout } = useAuth();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    loginCount: 0,
    joinedDays: 0,
    lastLoginAt: null,
  });
  const [isLoading, setIsLoading] = useState(true);

  // Google Calendar 상태
  const [googleCalendar, setGoogleCalendar] = useState({
    isLinked: false,
    events: [],
    loading: false,
    error: null,
    statusLoading: true,
  });

  // URL 파라미터에서 Google 연동 결과 확인
  useEffect(() => {
    const googleLinked = searchParams.get('google_linked');
    const googleError = searchParams.get('google_error');

    if (googleLinked === 'true') {
      setGoogleCalendar(prev => ({ ...prev, isLinked: true }));
      // URL에서 파라미터 제거
      window.history.replaceState({}, '', window.location.pathname);
    } else if (googleError) {
      setGoogleCalendar(prev => ({
        ...prev,
        error: `Google 연동 실패: ${googleError}`,
      }));
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [searchParams]);

  // 사용자 통계 조회
  useEffect(() => {
    const fetchUserStats = async () => {
      try {
        const response = await getUserStats();
        const statsData = response.data;
        setStats({
          loginCount: statsData.loginCount || 0,
          joinedDays: statsData.joinedDays || 0,
          lastLoginAt: statsData.lastLoginAt,
        });
      } catch (error) {
        console.error('통계 조회 실패:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserStats();
  }, []);

  // Google Calendar 연동 상태 조회
  useEffect(() => {
    const checkGoogleCalendarStatus = async () => {
      try {
        const response = await getGoogleCalendarStatus();
        setGoogleCalendar(prev => ({
          ...prev,
          isLinked: response.data?.linked || false,
          statusLoading: false,
        }));
      } catch (error) {
        console.error('Google Calendar 상태 조회 실패:', error);
        setGoogleCalendar(prev => ({
          ...prev,
          isLinked: false,
          statusLoading: false,
        }));
      }
    };

    checkGoogleCalendarStatus();
  }, []);

  // Google Calendar 이벤트 조회
  const fetchGoogleCalendarEvents = useCallback(async () => {
    if (!googleCalendar.isLinked) return;

    setGoogleCalendar(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await getGoogleCalendarEvents();
      setGoogleCalendar(prev => ({
        ...prev,
        events: response.data?.events || [],
        loading: false,
      }));
    } catch (error) {
      console.error('Google Calendar 이벤트 조회 실패:', error);
      const errorMessage = error.message || '이벤트를 불러오는데 실패했습니다.';
      setGoogleCalendar(prev => ({
        ...prev,
        error: errorMessage,
        loading: false,
      }));
    }
  }, [googleCalendar.isLinked]);

  // 연동 완료 시 자동으로 이벤트 조회
  useEffect(() => {
    if (googleCalendar.isLinked && activeTab === 'calendar') {
      fetchGoogleCalendarEvents();
    }
  }, [googleCalendar.isLinked, activeTab, fetchGoogleCalendarEvents]);

  // Google Calendar 연동 시작
  const handleGoogleConnect = async () => {
    try {
      setGoogleCalendar(prev => ({ ...prev, loading: true, error: null }));
      await startGoogleCalendarAuth();
    } catch (error) {
      console.error('Google 연동 시작 실패:', error);
      setGoogleCalendar(prev => ({
        ...prev,
        error: 'Google 연동을 시작할 수 없습니다.',
        loading: false,
      }));
    }
  };

  // Google Calendar 연동 해제
  const handleGoogleDisconnect = async () => {
    if (!window.confirm('Google 캘린더 연동을 해제하시겠습니까?')) return;

    try {
      setGoogleCalendar(prev => ({ ...prev, loading: true }));
      await disconnectGoogleCalendar();
      setGoogleCalendar(prev => ({
        ...prev,
        isLinked: false,
        events: [],
        loading: false,
        error: null,
      }));
    } catch (error) {
      console.error('Google 연동 해제 실패:', error);
      setGoogleCalendar(prev => ({
        ...prev,
        error: '연동 해제에 실패했습니다.',
        loading: false,
      }));
    }
  };

  // 마지막 로그인 시간 포맷
  const formatLastLogin = (lastLoginAt) => {
    if (!lastLoginAt) return '정보 없음';
    
    const lastLogin = new Date(lastLoginAt);
    const now = new Date();
    const diffMinutes = Math.floor((now - lastLogin) / (1000 * 60));
    
    if (diffMinutes < 1) return '방금 전';
    if (diffMinutes < 60) return `${diffMinutes}분 전`;
    
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}시간 전`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}일 전`;
    
    return lastLogin.toLocaleDateString('ko-KR');
  };

  const recentActivities = [
    { id: 1, type: 'login', message: '로그인 성공', time: formatLastLogin(stats.lastLoginAt), icon: '🔐' },
    { id: 2, type: 'profile', message: '프로필 조회', time: '최근', icon: '👤' },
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
            className={`tab-btn ${activeTab === 'calendar' ? 'active' : ''}`}
            onClick={() => setActiveTab('calendar')}
          >
            <span className="tab-icon">📅</span>
            캘린더
            {googleCalendar.isLinked && <span className="tab-badge">연동됨</span>}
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
                    <span className="stat-value">{isLoading ? '-' : stats.loginCount}</span>
                    <span className="stat-label">총 로그인</span>
                  </div>
                </div>
                <div className="stat-card glass-effect">
                  <div className="stat-icon">📅</div>
                  <div className="stat-content">
                    <span className="stat-value">{isLoading ? '-' : stats.joinedDays}</span>
                    <span className="stat-label">가입 일수</span>
                  </div>
                </div>
                <div className="stat-card glass-effect">
                  <div className="stat-icon">⏰</div>
                  <div className="stat-content">
                    <span className="stat-value">{isLoading ? '-' : formatLastLogin(stats.lastLoginAt)}</span>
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

          {/* ==================== 캘린더 탭 ==================== */}
          {activeTab === 'calendar' && (
            <section className="calendar-section">
              {/* Google 캘린더 연동 카드 */}
              <div className="calendar-connect-card glass-effect">
                <div className="calendar-connect-header">
                  <div className="calendar-provider">
                    <span className="provider-icon">📅</span>
                    <div className="provider-info">
                      <h3 className="provider-name">Google Calendar</h3>
                      <p className="provider-desc">
                        {googleCalendar.isLinked 
                          ? '구글 캘린더가 연동되어 있습니다.'
                          : '구글 캘린더를 연동하여 일정을 확인하세요.'}
                      </p>
                    </div>
                  </div>
                  <div className="calendar-connect-status">
                    {googleCalendar.statusLoading ? (
                      <span className="status-badge loading">확인 중...</span>
                    ) : googleCalendar.isLinked ? (
                      <span className="status-badge connected">✓ 연동됨</span>
                    ) : (
                      <span className="status-badge disconnected">미연동</span>
                    )}
                  </div>
                </div>

                <div className="calendar-connect-actions">
                  {googleCalendar.isLinked ? (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={fetchGoogleCalendarEvents}
                        disabled={googleCalendar.loading}
                      >
                        {googleCalendar.loading ? '불러오는 중...' : '🔄 일정 새로고침'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleGoogleDisconnect}
                        disabled={googleCalendar.loading}
                        className="disconnect-btn"
                      >
                        연동 해제
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="primary"
                      size="md"
                      onClick={handleGoogleConnect}
                      disabled={googleCalendar.loading}
                      className="google-connect-btn"
                    >
                      {googleCalendar.loading ? (
                        '연동 중...'
                      ) : (
                        <>
                          <span className="btn-icon">🔗</span>
                          Google 캘린더 연동하기
                        </>
                      )}
                    </Button>
                  )}
                </div>

                {/* 에러 메시지 */}
                {googleCalendar.error && (
                  <div className="calendar-error">
                    <span className="error-icon">⚠️</span>
                    <span className="error-message">{googleCalendar.error}</span>
                    <button 
                      className="error-dismiss"
                      onClick={() => setGoogleCalendar(prev => ({ ...prev, error: null }))}
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>

              {/* 이벤트 목록 */}
              {googleCalendar.isLinked && (
                <div className="calendar-events-card glass-effect">
                  <div className="calendar-events-header">
                    <h3 className="section-title">
                      <span className="title-icon">📋</span>
                      다가오는 일정
                    </h3>
                    <span className="events-count">
                      {googleCalendar.events.length}개의 일정
                    </span>
                  </div>

                  <div className="calendar-events-list">
                    {googleCalendar.loading ? (
                      <div className="events-loading">
                        <div className="loading-spinner"></div>
                        <span>일정을 불러오는 중...</span>
                      </div>
                    ) : googleCalendar.events.length === 0 ? (
                      <div className="events-empty">
                        <span className="empty-icon">📭</span>
                        <p className="empty-text">다가오는 일정이 없습니다.</p>
                        <p className="empty-hint">Google 캘린더에 일정을 추가해보세요!</p>
                      </div>
                    ) : (
                      googleCalendar.events.map((event) => (
                        <div key={event.id} className="event-item">
                          <div className="event-indicator"></div>
                          <div className="event-content">
                            <h4 className="event-title">
                              {event.summary || '(제목 없음)'}
                            </h4>
                            <div className="event-details">
                              <span className="event-time">
                                🕐 {formatEventDuration(event.start, event.end)}
                              </span>
                              {event.location && (
                                <span className="event-location">
                                  📍 {event.location}
                                </span>
                              )}
                            </div>
                            {event.description && (
                              <p className="event-description">
                                {event.description.length > 100
                                  ? `${event.description.slice(0, 100)}...`
                                  : event.description}
                              </p>
                            )}
                          </div>
                          <div className="event-status">
                            <span className={`status-dot ${event.status}`}></span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* 연동 안내 (미연동 시) */}
              {!googleCalendar.isLinked && !googleCalendar.statusLoading && (
                <div className="calendar-guide glass-effect">
                  <h3 className="guide-title">📌 Google 캘린더 연동 안내</h3>
                  <ul className="guide-list">
                    <li>위의 "Google 캘린더 연동하기" 버튼을 클릭하세요.</li>
                    <li>Google 계정으로 로그인 후 권한을 허용해주세요.</li>
                    <li>연동이 완료되면 이 페이지에서 일정을 확인할 수 있습니다.</li>
                  </ul>
                  <p className="guide-note">
                    ℹ️ 캘린더 읽기 권한만 요청하며, 일정을 수정하거나 삭제하지 않습니다.
                  </p>
                </div>
              )}
            </section>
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
                    <span className="settings-icon">📅</span>
                    <div className="settings-text">
                      <span className="settings-label">Google 캘린더 연동</span>
                      <span className="settings-desc">
                        {googleCalendar.isLinked ? '연동됨' : '캘린더를 연동하여 일정을 관리하세요'}
                      </span>
                    </div>
                  </div>
                  <Button 
                    variant={googleCalendar.isLinked ? 'ghost' : 'outline'} 
                    size="sm"
                    onClick={() => setActiveTab('calendar')}
                  >
                    {googleCalendar.isLinked ? '관리' : '연동'}
                  </Button>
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
