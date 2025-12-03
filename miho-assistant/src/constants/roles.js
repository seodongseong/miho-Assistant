/**
 * 사용자 역할 상수
 */
export const USER_ROLES = {
  GUEST: 'GUEST',
  USER: 'USER',
  ADMIN: 'ADMIN',
};

/**
 * 역할별 권한 레벨 (숫자가 높을수록 높은 권한)
 */
export const ROLE_LEVELS = {
  [USER_ROLES.GUEST]: 0,
  [USER_ROLES.USER]: 1,
  [USER_ROLES.ADMIN]: 2,
};

/**
 * 역할 한글명
 */
export const ROLE_LABELS = {
  [USER_ROLES.GUEST]: '비회원',
  [USER_ROLES.USER]: '사용자',
  [USER_ROLES.ADMIN]: '관리자',
};

/**
 * 역할 권한 비교
 * @param {string} userRole - 사용자 역할
 * @param {string} requiredRole - 필요한 역할
 * @returns {boolean} 권한 충족 여부
 */
export function hasRequiredRole(userRole, requiredRole) {
  return ROLE_LEVELS[userRole] >= ROLE_LEVELS[requiredRole];
}

export default USER_ROLES;





