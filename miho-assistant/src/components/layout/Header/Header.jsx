import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@contexts/AuthContext';
import { ROUTES } from '@constants';
import styles from './Header.module.css';

/**
 * Header 컴포넌트
 * 사이트 전체에서 사용되는 공통 네비게이션 헤더
 * 로그인 상태에 따라 다른 메뉴와 버튼을 표시
 */
function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const currentLocation = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, currentUser, logout } = useAuth();

  const getNavigationLinks = () => {
    const baseLinks = [{ path: ROUTES.HOME, label: '홈' }];
    
    if (isAuthenticated) {
      baseLinks.push({ path: ROUTES.DASHBOARD, label: '대시보드' });
      
      if (isAdmin) {
        baseLinks.push({ path: ROUTES.ADMIN_USERS, label: '회원 관리' });
      }
    }
    
    return baseLinks;
  };

  const navigationLinks = getNavigationLinks();

  const isActiveLink = (path) => {
    if (path === '/') {
      return currentLocation.pathname === '/';
    }
    return currentLocation.pathname.startsWith(path);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    closeMobileMenu();
    navigate(ROUTES.HOME);
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* 로고 영역 */}
        <Link to={ROUTES.HOME} className={styles.logo} onClick={closeMobileMenu}>
          <span className={styles.logoIcon}>✦</span>
          <span className={styles.logoText}>Miho Assistant</span>
        </Link>

        {/* 데스크탑 네비게이션 */}
        <nav className={styles.desktopNav}>
          <ul className={styles.navList}>
            {navigationLinks.map((link) => (
              <li key={link.path}>
                <Link
                  to={link.path}
                  className={`${styles.navLink} ${isActiveLink(link.path) ? styles.active : ''}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* 인증 버튼 영역 */}
        <div className={styles.authButtons}>
          {isAuthenticated ? (
            <>
              <div className={styles.userInfo}>
                <span className={styles.userAvatar}>
                  {currentUser?.nickname?.charAt(0) || '?'}
                </span>
                <span className={styles.userNickname}>{currentUser?.nickname}</span>
                {isAdmin && <span className={styles.adminBadge}>ADMIN</span>}
              </div>
              <button onClick={handleLogout} className={styles.logoutBtn}>
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link to={ROUTES.LOGIN} className={styles.loginBtn}>
                로그인
              </Link>
              <Link to={ROUTES.SIGNUP} className={styles.signupBtn}>
                시작하기
              </Link>
            </>
          )}
        </div>

        {/* 모바일 메뉴 토글 버튼 */}
        <button
          className={`${styles.mobileToggle} ${isMobileMenuOpen ? styles.open : ''}`}
          onClick={toggleMobileMenu}
          aria-label="메뉴 열기/닫기"
          aria-expanded={isMobileMenuOpen}
        >
          <span className={styles.hamburgerLine}></span>
          <span className={styles.hamburgerLine}></span>
          <span className={styles.hamburgerLine}></span>
        </button>

        {/* 모바일 네비게이션 */}
        <nav className={`${styles.mobileNav} ${isMobileMenuOpen ? styles.open : ''}`}>
          <ul className={styles.mobileNavList}>
            {navigationLinks.map((link) => (
              <li key={link.path}>
                <Link
                  to={link.path}
                  className={`${styles.mobileNavLink} ${isActiveLink(link.path) ? styles.active : ''}`}
                  onClick={closeMobileMenu}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            
            <li className={styles.mobileAuthSection}>
              {isAuthenticated ? (
                <>
                  <div className={styles.mobileUserInfo}>
                    <span className={`${styles.userAvatar} ${styles.mobile}`}>
                      {currentUser?.nickname?.charAt(0) || '?'}
                    </span>
                    <span className={styles.mobileUserDetails}>
                      <span className={styles.mobileUserNickname}>{currentUser?.nickname}</span>
                      <span className={styles.mobileUserEmail}>{currentUser?.email}</span>
                    </span>
                    {isAdmin && <span className={`${styles.adminBadge} ${styles.mobile}`}>ADMIN</span>}
                  </div>
                  <button 
                    onClick={handleLogout} 
                    className={`${styles.mobileAuthLink} ${styles.logout}`}
                  >
                    로그아웃
                  </button>
                </>
              ) : (
                <>
                  <Link to={ROUTES.LOGIN} className={styles.mobileAuthLink} onClick={closeMobileMenu}>
                    로그인
                  </Link>
                  <Link to={ROUTES.SIGNUP} className={`${styles.mobileAuthLink} ${styles.primary}`} onClick={closeMobileMenu}>
                    시작하기
                  </Link>
                </>
              )}
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Header;





