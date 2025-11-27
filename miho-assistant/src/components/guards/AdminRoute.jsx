import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@contexts/AuthContext';
import { LoadingSpinner } from '@components/common';
import { ROUTES, USER_ROLES } from '@constants';

/**
 * AdminRoute 컴포넌트
 * ADMIN 권한을 가진 사용자만 접근할 수 있는 라우트를 보호
 * 
 * 동작:
 * - 인증 로딩 중: 로딩 스피너 표시
 * - 미인증 상태: 로그인 페이지로 리다이렉트
 * - USER 권한: 대시보드로 리다이렉트 (권한 부족)
 * - ADMIN 권한: 자식 컴포넌트 렌더링
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - 보호할 자식 컴포넌트
 */
function AdminRoute({ children }) {
  const { isAuthenticated, isAuthLoading, hasRole } = useAuth();
  const currentLocation = useLocation();

  if (isAuthLoading) {
    return <LoadingSpinner message="권한 확인 중..." fullScreen />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate 
        to={ROUTES.LOGIN} 
        state={{ from: currentLocation.pathname }} 
        replace 
      />
    );
  }

  if (!hasRole(USER_ROLES.ADMIN)) {
    return (
      <Navigate 
        to={ROUTES.DASHBOARD} 
        state={{ 
          error: '관리자 권한이 필요한 페이지입니다.',
          from: currentLocation.pathname 
        }} 
        replace 
      />
    );
  }

  return children;
}

export default AdminRoute;
