import axiosInstance, { tokenManager } from './axiosInstance';

/**
 * 인증 관련 API 모듈
 * 회원가입, 로그인, 로그아웃, 토큰 갱신 등
 */

const AUTH_ENDPOINTS = {
  SIGNUP: '/auth/signup',
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  REFRESH: '/auth/refresh',
  CHECK_EMAIL: '/auth/check-email',
  CHECK_NICKNAME: '/auth/check-nickname',
};

/**
 * 회원가입
 * @param {Object} userData - 회원가입 정보
 * @param {string} userData.email - 이메일
 * @param {string} userData.password - 비밀번호
 * @param {string} userData.nickname - 닉네임
 * @returns {Promise<Object>} 생성된 사용자 정보
 */
export const signup = async ({ email, password, nickname }) => {
  const response = await axiosInstance.post(AUTH_ENDPOINTS.SIGNUP, {
    email,
    password,
    nickname,
  });

  // 백엔드 응답: { success, message, data: { id, email, nickname, role, status, accessToken, refreshToken } }
  const authData = response.data.data;
  const { accessToken, refreshToken, ...userData } = authData;
  
  if (accessToken) {
    tokenManager.setTokens({ accessToken, refreshToken });
  }

  return { user: userData, accessToken, refreshToken };
};

/**
 * 로그인
 * @param {Object} credentials - 로그인 정보
 * @param {string} credentials.email - 이메일
 * @param {string} credentials.password - 비밀번호
 * @returns {Promise<Object>} 사용자 정보 및 토큰
 */
export const login = async ({ email, password }) => {
  const response = await axiosInstance.post(AUTH_ENDPOINTS.LOGIN, {
    email,
    password,
  });

  // 백엔드 응답: { success, message, data: { id, email, nickname, role, status, accessToken, refreshToken } }
  const authData = response.data.data;
  const { accessToken, refreshToken, ...userData } = authData;
  
  // 토큰 저장
  tokenManager.setTokens({ accessToken, refreshToken });

  return { user: userData, accessToken, refreshToken };
};

/**
 * 로그아웃
 * @returns {Promise<void>}
 */
export const logout = async () => {
  try {
    // 서버에 로그아웃 요청 (세션/토큰 무효화)
    await axiosInstance.post(AUTH_ENDPOINTS.LOGOUT);
  } catch (error) {
    // 로그아웃 실패해도 클라이언트 토큰은 삭제
    console.warn('로그아웃 API 호출 실패:', error);
  } finally {
    // 클라이언트 토큰 삭제
    tokenManager.clearTokens();
  }
};

/**
 * 토큰 갱신
 * @returns {Promise<Object>} 새로운 토큰
 */
export const refreshToken = async () => {
  const currentRefreshToken = tokenManager.getRefreshToken();
  
  if (!currentRefreshToken) {
    throw new Error('Refresh token not found');
  }

  const response = await axiosInstance.post(AUTH_ENDPOINTS.REFRESH, {
    refreshToken: currentRefreshToken,
  });

  const { accessToken, refreshToken: newRefreshToken } = response.data;
  
  tokenManager.setTokens({
    accessToken,
    refreshToken: newRefreshToken || currentRefreshToken,
  });

  return { accessToken, refreshToken: newRefreshToken };
};

/**
 * 이메일 중복 확인
 * @param {string} email - 확인할 이메일
 * @returns {Promise<boolean>} 사용 가능 여부
 */
export const checkEmailAvailability = async (email) => {
  const response = await axiosInstance.get(AUTH_ENDPOINTS.CHECK_EMAIL, {
    params: { email },
  });
  
  // 백엔드 응답: { success, message, data: boolean }
  return response.data.data;
};

/**
 * 닉네임 중복 확인
 * @param {string} nickname - 확인할 닉네임
 * @returns {Promise<boolean>} 사용 가능 여부
 */
export const checkNicknameAvailability = async (nickname) => {
  const response = await axiosInstance.get(AUTH_ENDPOINTS.CHECK_NICKNAME, {
    params: { nickname },
  });
  
  // 백엔드 응답: { success, message, data: boolean }
  return response.data.data;
};

/**
 * 현재 로그인 상태 확인
 * @returns {boolean} 토큰 존재 여부
 */
export const isAuthenticated = () => {
  return tokenManager.hasToken();
};

export default {
  signup,
  login,
  logout,
  refreshToken,
  checkEmailAvailability,
  checkNicknameAvailability,
  isAuthenticated,
};


