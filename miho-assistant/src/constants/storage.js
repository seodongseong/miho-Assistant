/**
 * LocalStorage 키 상수
 */
export const STORAGE_KEYS = {
  // 인증 관련
  ACCESS_TOKEN: 'miho_access_token',
  REFRESH_TOKEN: 'miho_refresh_token',
  USER: 'miho_user',
  
  // 설정 관련
  THEME: 'miho_theme',
  LOCALE: 'miho_locale',
  
  // 임시 저장
  DRAFT: 'miho_draft',
};

/**
 * Storage 유틸리티
 */
export const storage = {
  get: (key) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  },
  
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Storage set error:', error);
    }
  },
  
  remove: (key) => {
    localStorage.removeItem(key);
  },
  
  clear: () => {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });
  },
};

export default STORAGE_KEYS;





