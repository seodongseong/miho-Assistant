import axiosInstance from './axiosInstance';

/**
 * 관리자 API 모듈
 * 회원 관리, 통계 조회 등 관리자 전용 기능
 */

const ADMIN_ENDPOINTS = {
  USERS: '/admin/users',
  USER_DETAIL: (userId) => `/admin/users/${userId}`,
  USER_STATUS: (userId) => `/admin/users/${userId}/status`,
  USER_ROLE: (userId) => `/admin/users/${userId}/role`,
  STATS: '/admin/stats',
};

/**
 * 회원 목록 조회
 * @param {Object} params - 조회 파라미터
 * @param {number} params.page - 페이지 번호 (0부터 시작)
 * @param {number} params.size - 페이지 크기
 * @param {string} params.sort - 정렬 기준 (예: 'createdAt,desc')
 * @param {string} params.search - 검색어 (이메일, 닉네임)
 * @param {string} params.status - 상태 필터 ('ACTIVE' | 'INACTIVE')
 * @param {string} params.role - 역할 필터 ('USER' | 'ADMIN')
 * @returns {Promise<Object>} 페이징된 회원 목록
 */
export const getUsers = async ({
  page = 0,
  size = 20,
  sort = 'createdAt,desc',
  search = '',
  status = '',
  role = '',
} = {}) => {
  const response = await axiosInstance.get(ADMIN_ENDPOINTS.USERS, {
    params: {
      page,
      size,
      sort,
      ...(search && { search }),
      ...(status && { status }),
      ...(role && { role }),
    },
  });
  return response.data;
};

/**
 * 회원 상세 정보 조회
 * @param {number} userId - 사용자 ID
 * @returns {Promise<Object>} 사용자 상세 정보
 */
export const getUserDetail = async (userId) => {
  const response = await axiosInstance.get(ADMIN_ENDPOINTS.USER_DETAIL(userId));
  return response.data;
};

/**
 * 회원 상태 변경 (활성/비활성)
 * @param {number} userId - 사용자 ID
 * @param {string} status - 변경할 상태 ('ACTIVE' | 'INACTIVE')
 * @param {string} reason - 변경 사유 (선택)
 * @returns {Promise<Object>} 업데이트된 사용자 정보
 */
export const updateUserStatus = async (userId, status, reason = '') => {
  const response = await axiosInstance.patch(ADMIN_ENDPOINTS.USER_STATUS(userId), {
    status,
    ...(reason && { reason }),
  });
  return response.data;
};

/**
 * 회원 역할 변경
 * @param {number} userId - 사용자 ID
 * @param {string} role - 변경할 역할 ('USER' | 'ADMIN')
 * @returns {Promise<Object>} 업데이트된 사용자 정보
 */
export const updateUserRole = async (userId, role) => {
  const response = await axiosInstance.patch(ADMIN_ENDPOINTS.USER_ROLE(userId), {
    role,
  });
  return response.data;
};

/**
 * 회원 삭제 (관리자)
 * @param {number} userId - 사용자 ID
 * @returns {Promise<void>}
 */
export const deleteUser = async (userId) => {
  await axiosInstance.delete(ADMIN_ENDPOINTS.USER_DETAIL(userId));
};

/**
 * 관리자 통계 조회
 * @returns {Promise<Object>} 시스템 통계 정보
 */
export const getStats = async () => {
  const response = await axiosInstance.get(ADMIN_ENDPOINTS.STATS);
  return response.data;
};

export default {
  getUsers,
  getUserDetail,
  updateUserStatus,
  updateUserRole,
  deleteUser,
  getStats,
};

