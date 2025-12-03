/**
 * 애플리케이션 라우트 상수
 */
export const ROUTES = {
  // 공개 페이지
  HOME: '/',
  UNAUTHORIZED: '/unauthorized',
  
  // 인증 페이지 (비로그인)
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  
  // 보호된 페이지 (로그인 필수)
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  
  // 관리자 페이지 (ADMIN 권한 필수)
  ADMIN: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_STATS: '/admin/stats',
};

/**
 * 경로별 메타 정보
 */
export const ROUTE_META = {
  [ROUTES.HOME]: {
    title: '홈',
    requireAuth: false,
    requireAdmin: false,
  },
  [ROUTES.LOGIN]: {
    title: '로그인',
    requireAuth: false,
    guestOnly: true,
  },
  [ROUTES.SIGNUP]: {
    title: '회원가입',
    requireAuth: false,
    guestOnly: true,
  },
  [ROUTES.DASHBOARD]: {
    title: '대시보드',
    requireAuth: true,
    requireAdmin: false,
  },
  [ROUTES.ADMIN_USERS]: {
    title: '회원 관리',
    requireAuth: true,
    requireAdmin: true,
  },
};

export default ROUTES;





