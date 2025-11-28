import axios from 'axios';

/**
 * Axios 인스턴스 설정
 * JWT/세션 기반 인증을 지원하는 HTTP 클라이언트
 */

// 환경변수에서 API 기본 URL 가져오기
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8090/api';

// 토큰 키 상수
const ACCESS_TOKEN_KEY = 'miho_access_token';
const REFRESH_TOKEN_KEY = 'miho_refresh_token';

/**
 * Axios 인스턴스 생성
 */
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
  // 쿠키 기반 세션 인증을 위해 credentials 포함
  withCredentials: true,
});

/**
 * 토큰 관리 유틸리티
 */
export const tokenManager = {
  /**
   * Access Token 가져오기
   */
  getAccessToken: () => {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  /**
   * Access Token 저장
   */
  setAccessToken: (token) => {
    if (token) {
      localStorage.setItem(ACCESS_TOKEN_KEY, token);
    }
  },

  /**
   * Refresh Token 가져오기
   */
  getRefreshToken: () => {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  /**
   * Refresh Token 저장
   */
  setRefreshToken: (token) => {
    if (token) {
      localStorage.setItem(REFRESH_TOKEN_KEY, token);
    }
  },

  /**
   * 모든 토큰 저장
   */
  setTokens: ({ accessToken, refreshToken }) => {
    tokenManager.setAccessToken(accessToken);
    tokenManager.setRefreshToken(refreshToken);
  },

  /**
   * 모든 토큰 삭제
   */
  clearTokens: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },

  /**
   * 토큰 존재 여부 확인
   */
  hasToken: () => {
    return !!localStorage.getItem(ACCESS_TOKEN_KEY);
  },
};

/**
 * 토큰 갱신 상태 관리
 * 동시에 여러 요청이 토큰 갱신을 시도하는 것을 방지
 */
let isRefreshing = false;
let refreshSubscribers = [];

/**
 * 토큰 갱신 완료 후 대기 중인 요청들에게 알림
 */
const onTokenRefreshed = (newAccessToken) => {
  refreshSubscribers.forEach((callback) => callback(newAccessToken));
  refreshSubscribers = [];
};

/**
 * 토큰 갱신 실패 시 대기 중인 요청들에게 에러 알림
 */
const onTokenRefreshFailed = (error) => {
  refreshSubscribers.forEach((callback) => callback(null, error));
  refreshSubscribers = [];
};

/**
 * 토큰 갱신 대기열에 요청 추가
 */
const addRefreshSubscriber = (callback) => {
  refreshSubscribers.push(callback);
};

/**
 * 토큰 갱신 요청
 */
const refreshAccessToken = async () => {
  const refreshToken = tokenManager.getRefreshToken();
  
  if (!refreshToken) {
    throw new Error('Refresh token not found');
  }

  const response = await axios.post(
    `${API_BASE_URL}/auth/refresh`,
    { refreshToken },
    { withCredentials: true }
  );

  const { accessToken, refreshToken: newRefreshToken } = response.data;
  
  tokenManager.setTokens({
    accessToken,
    refreshToken: newRefreshToken || refreshToken,
  });

  return accessToken;
};

/**
 * ========================================
 * Request Interceptor
 * 요청 전 처리 - 인증 토큰 추가
 * ========================================
 */
axiosInstance.interceptors.request.use(
  (config) => {
    // Access Token이 있으면 Authorization 헤더에 추가
    const accessToken = tokenManager.getAccessToken();
    
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    // 개발 환경에서 요청 로깅
    if (import.meta.env.DEV) {
      console.log(`🚀 [API Request] ${config.method?.toUpperCase()} ${config.url}`);
    }

    return config;
  },
  (error) => {
    console.error('❌ [Request Error]', error);
    return Promise.reject(error);
  }
);

/**
 * ========================================
 * Response Interceptor
 * 응답 후 처리 - 에러 핸들링 및 토큰 갱신
 * ========================================
 */
axiosInstance.interceptors.response.use(
  // 성공 응답 처리
  (response) => {
    // 개발 환경에서 응답 로깅
    if (import.meta.env.DEV) {
      console.log(`✅ [API Response] ${response.config.method?.toUpperCase()} ${response.config.url}`, response.status);
    }

    return response;
  },

  // 에러 응답 처리
  async (error) => {
    const originalRequest = error.config;

    // 네트워크 에러 처리
    if (!error.response) {
      console.error('❌ [Network Error] 서버에 연결할 수 없습니다.');
      return Promise.reject({
        message: '서버에 연결할 수 없습니다. 네트워크 상태를 확인해주세요.',
        code: 'NETWORK_ERROR',
        originalError: error,
      });
    }

    const { status, data } = error.response;

    // 개발 환경에서 에러 로깅
    if (import.meta.env.DEV) {
      console.error(`❌ [API Error] ${originalRequest.method?.toUpperCase()} ${originalRequest.url}`, status, data);
    }

    // 401 Unauthorized - 토큰 만료 처리
    if (status === 401 && !originalRequest._retry) {
      // 로그인/회원가입 요청은 토큰 갱신 시도하지 않음
      if (originalRequest.url?.includes('/auth/login') || 
          originalRequest.url?.includes('/auth/signup') ||
          originalRequest.url?.includes('/auth/refresh')) {
        return Promise.reject(createApiError(status, data));
      }

      // 이미 토큰 갱신 중이면 대기열에 추가
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          addRefreshSubscriber((newToken, refreshError) => {
            if (refreshError) {
              reject(refreshError);
            } else if (newToken) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              resolve(axiosInstance(originalRequest));
            }
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const newAccessToken = await refreshAccessToken();
        
        isRefreshing = false;
        onTokenRefreshed(newAccessToken);

        // 원래 요청 재시도
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;
        onTokenRefreshFailed(refreshError);
        
        // 토큰 갱신 실패 - 로그아웃 처리
        tokenManager.clearTokens();
        
        // 로그인 페이지로 리다이렉트 (이벤트 발생)
        window.dispatchEvent(new CustomEvent('auth:logout', {
          detail: { reason: 'token_expired' }
        }));

        return Promise.reject(createApiError(401, {
          message: '인증이 만료되었습니다. 다시 로그인해주세요.',
        }));
      }
    }

    // 403 Forbidden - 권한 부족
    if (status === 403) {
      window.dispatchEvent(new CustomEvent('auth:forbidden', {
        detail: { url: originalRequest.url }
      }));
    }

    // 500 Server Error
    if (status >= 500) {
      return Promise.reject(createApiError(status, {
        message: '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
      }));
    }

    return Promise.reject(createApiError(status, data));
  }
);

/**
 * API 에러 객체 생성
 */
function createApiError(status, data) {
  return {
    status,
    message: data?.message || getDefaultErrorMessage(status),
    code: data?.code || `ERROR_${status}`,
    errors: data?.errors || [],
    originalData: data,
  };
}

/**
 * 상태 코드별 기본 에러 메시지
 */
function getDefaultErrorMessage(status) {
  const messages = {
    400: '잘못된 요청입니다.',
    401: '인증이 필요합니다.',
    403: '접근 권한이 없습니다.',
    404: '요청한 리소스를 찾을 수 없습니다.',
    409: '요청이 충돌했습니다.',
    422: '처리할 수 없는 요청입니다.',
    429: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.',
    500: '서버 오류가 발생했습니다.',
    502: '서버 게이트웨이 오류입니다.',
    503: '서버가 일시적으로 이용 불가능합니다.',
  };

  return messages[status] || '알 수 없는 오류가 발생했습니다.';
}

export default axiosInstance;


