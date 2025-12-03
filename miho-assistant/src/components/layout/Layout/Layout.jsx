import { Outlet } from 'react-router-dom';
import Header from '../Header';
import styles from './Layout.module.css';

/**
 * Layout 컴포넌트
 * 모든 페이지에서 공통으로 사용되는 레이아웃 구조
 * Header와 Footer를 포함하고, 중앙에 페이지 콘텐츠를 렌더링
 */
function Layout() {
  const currentYear = new Date().getFullYear();

  return (
    <div className={styles.wrapper}>
      <Header />
      
      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerContainer}>
          <div className={styles.footerBrand}>
            <span className={styles.footerLogo}>✦</span>
            <span className={styles.footerName}>Miho Assistant</span>
          </div>
          
          <div className={styles.footerLinks}>
            <a href="#" className={styles.footerLink}>이용약관</a>
            <a href="#" className={styles.footerLink}>개인정보처리방침</a>
            <a href="#" className={styles.footerLink}>문의하기</a>
          </div>
          
          <p className={styles.copyright}>
            © {currentYear} Miho Assistant. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Layout;





