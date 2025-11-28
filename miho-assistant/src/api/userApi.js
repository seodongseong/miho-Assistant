import axiosInstance from './axiosInstance';

/**
 * 사용자 관련 API 모듈
 * 사용자 정보 조회, 수정, 프로필 관리 등
 */

const USER_ENDPOINTS = {
  ME: '/users/me',
  STATS: '/users/me/stats',
  UPDATE_PROFILE: '/users/me',
  UPDATE_PASSWORD: '/users/me/password',
  DELETE_ACCOUNT: '/users/me',
};

/**
 * 현재 로그인한 사용자 정보 조회
 * @returns {Promise<Object>} 사용자 정보
 */
export const getCurrentUser = async () => {
  const response = await axiosInstance.get(USER_ENDPOINTS.ME);
  return response.data;
};

/**
 * 사용자 통계 조회 (대시보드용)
 * @returns {Promise<Object>} 사용자 통계 정보
 */
export const getUserStats = async () => {
  const response = await axiosInstance.get(USER_ENDPOINTS.STATS);
  return response.data;
};

/**
 * 사용자 프로필 업데이트
 * @param {Object} profileData - 업데이트할 프로필 정보
 * @param {string} profileData.nickname - 닉네임
 * @param {string} profileData.profileImage - 프로필 이미지 URL
 * @returns {Promise<Object>} 업데이트된 사용자 정보
 */
export const updateProfile = async ({ nickname, profileImage }) => {
  const response = await axiosInstance.patch(USER_ENDPOINTS.UPDATE_PROFILE, {
    nickname,
    profileImage,
  });
  return response.data;
};

/**
 * 비밀번호 변경
 * @param {Object} passwordData - 비밀번호 변경 정보
 * @param {string} passwordData.currentPassword - 현재 비밀번호
 * @param {string} passwordData.newPassword - 새 비밀번호
 * @returns {Promise<void>}
 */
export const updatePassword = async ({ currentPassword, newPassword }) => {
  await axiosInstance.put(USER_ENDPOINTS.UPDATE_PASSWORD, {
    currentPassword,
    newPassword,
  });
};

/**
 * 계정 삭제
 * @param {string} password - 확인용 비밀번호
 * @returns {Promise<void>}
 */
export const deleteAccount = async (password) => {
  await axiosInstance.delete(USER_ENDPOINTS.DELETE_ACCOUNT, {
    data: { password },
  });
};

export default {
  getCurrentUser,
  getUserStats,
  updateProfile,
  updatePassword,
  deleteAccount,
};


