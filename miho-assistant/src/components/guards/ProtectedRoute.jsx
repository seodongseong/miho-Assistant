import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@contexts/AuthContext';
import { LoadingSpinner } from '@components/common';
import { ROUTES } from '@constants';

/**
 * ProtectedRoute 컴포넌트
 * 로그인한 사용자만 접근할 수 있는 라우트를 보호
 * 
 * 동작:
 * - 인증 로딩 중: 로딩 스피너 표시
 * - 미인증 상태: 로그인 페이지로 리다이렉트 (원래 경로 저장)
 * - 인증된 상태: 자식 컴포넌트 렌더링
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - 보호할 자식 컴포넌트
 */
function ProtectedRoute({ children }) {
  const { isAuthenticated, isAuthLoading } = useAuth();
  const currentLocation = useLocation();

  if (isAuthLoading) {
    return <LoadingSpinner message="인증 확인 중..." fullScreen />;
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

  return children;
}

export default ProtectedRoute;
