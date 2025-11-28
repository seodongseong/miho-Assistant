/**
 * API 모듈 중앙 관리
 * 모든 API 함수들을 한 곳에서 export
 */

// Axios 인스턴스 및 토큰 관리
export { default as axiosInstance, tokenManager } from './axiosInstance';

// 인증 API
export { default as authApi } from './authApi';
export {
  signup,
  login,
  logout,
  refreshToken,
  checkEmailAvailability,
  checkNicknameAvailability,
  isAuthenticated,
} from './authApi';

// 사용자 API
export { default as userApi } from './userApi';
export {
  getCurrentUser,
  updateProfile,
  updatePassword,
  deleteAccount,
} from './userApi';

// 관리자 API
export { default as adminApi } from './adminApi';
export {
  getUsers,
  getUserDetail,
  updateUserStatus,
  updateUserRole,
  deleteUser,
  getStats,
} from './adminApi';

// Google Calendar API
export { default as googleCalendarApi } from './googleCalendarApi';
export {
  getGoogleCalendarStatus,
  getGoogleAuthUrl,
  startGoogleCalendarAuth,
  getGoogleCalendarEvents,
  disconnectGoogleCalendar,
  formatDateTime,
  formatEventDuration,
} from './googleCalendarApi';
