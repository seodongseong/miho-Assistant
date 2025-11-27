import { Link, useLocation } from 'react-router-dom';
import { Button } from '@components/common';
import { ROUTES } from '@constants';
import './Unauthorized.css';

/**
 * Unauthorized 페이지
 * 권한이 없는 페이지에 접근 시도했을 때 표시되는 페이지
 */
function Unauthorized() {
  const location = useLocation();
  const errorMessage = location.state?.error || '이 페이지에 접근할 권한이 없습니다.';

  return (
    <div className="unauthorized-page">
      <div className="unauthorized-container glass-effect">
        <div className="unauthorized-icon">🚫</div>
        <h1 className="unauthorized-title">접근 권한 없음</h1>
        <p className="unauthorized-message">{errorMessage}</p>
        
        <div className="unauthorized-actions">
          <Link to={ROUTES.DASHBOARD}>
            <Button variant="primary">대시보드로 이동</Button>
          </Link>
          <Link to={ROUTES.HOME}>
            <Button variant="outline">홈으로 이동</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Unauthorized;
