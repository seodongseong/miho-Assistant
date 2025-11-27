import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Context Providers
import { AuthProvider } from '@contexts/AuthContext';

// Layout
import { Layout } from '@components/layout';

// Route Guards
import { ProtectedRoute, AdminRoute, GuestRoute } from '@components/guards';

// Constants
import { ROUTES } from '@constants';

// Pages
import Home from '@pages/Home';
import Login from '@pages/Login';
import Signup from '@pages/Signup';
import Dashboard from '@pages/Dashboard';
import AdminUsers from '@pages/AdminUsers';
import Unauthorized from '@pages/Unauthorized';

/**
 * App 컴포넌트
 * 애플리케이션의 라우팅 구조와 전역 Provider를 정의하는 최상위 컴포넌트
 * 
 * 라우팅 구조:
 * - / : 홈 (랜딩 페이지) - 누구나 접근 가능
 * - /login : 로그인 - 비로그인 사용자만 접근 (GuestRoute)
 * - /signup : 회원가입 - 비로그인 사용자만 접근 (GuestRoute)
 * - /dashboard : 사용자 대시보드 - 로그인 필수 (ProtectedRoute)
 * - /admin/users : 관리자 회원 관리 - ADMIN 권한 필수 (AdminRoute)
 * - /unauthorized : 권한 없음 페이지
 */
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Layout을 사용하는 모든 페이지 */}
          <Route path="/" element={<Layout />}>
            {/* 공개 페이지 - 누구나 접근 가능 */}
            <Route index element={<Home />} />
            <Route path={ROUTES.UNAUTHORIZED.slice(1)} element={<Unauthorized />} />
            
            {/* 게스트 전용 페이지 - 비로그인 사용자만 접근 */}
            <Route 
              path={ROUTES.LOGIN.slice(1)} 
              element={
                <GuestRoute>
                  <Login />
                </GuestRoute>
              } 
            />
            <Route 
              path={ROUTES.SIGNUP.slice(1)} 
              element={
                <GuestRoute>
                  <Signup />
                </GuestRoute>
              } 
            />
            
            {/* 보호된 페이지 - 로그인 필수 */}
            <Route 
              path={ROUTES.DASHBOARD.slice(1)} 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            
            {/* 관리자 전용 페이지 - ADMIN 권한 필수 */}
            <Route 
              path={ROUTES.ADMIN_USERS.slice(1)} 
              element={
                <AdminRoute>
                  <AdminUsers />
                </AdminRoute>
              } 
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
