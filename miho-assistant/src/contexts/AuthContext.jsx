import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { USER_ROLES, STORAGE_KEYS, storage } from '@constants';
import * as authApi from '@api/authApi';
import { getCurrentUser } from '@api/userApi';
import { tokenManager } from '@api/axiosInstance';

/**
 * 인증 컨텍스트
 * 앱 전체에서 인증 상태를 관리하고 공유
 */
const AuthContext = createContext(null);

/**
 * 인증 상태를 사용하기 위한 커스텀 훅
 * @returns {Object} 인증 관련 상태와 함수들
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth는 AuthProvider 내부에서만 사용할 수 있습니다.');
  }
  return context;
}

/**
 * AuthProvider 컴포넌트
 * 인증 상태를 관리하고 하위 컴포넌트에 제공
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - 자식 컴포넌트
 */
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  /**
   * 앱 초기화 시 저장된 인증 정보 복원
   */
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // 토큰이 있으면 서버에서 사용자 정보 조회
        if (tokenManager.hasToken()) {
          const response = await getCurrentUser();
          const userData = response.data;
          setCurrentUser(userData);
          storage.set(STORAGE_KEYS.USER, userData);
        } else {
          // 토큰이 없으면 로컬 스토리지에서 복원 시도
          const savedUser = storage.get(STORAGE_KEYS.USER);
          if (savedUser) {
            setCurrentUser(savedUser);
          }
        }
      } catch (error) {
        console.error('인증 정보 복원 실패:', error);
        // 토큰이 유효하지 않으면 모두 삭제
        tokenManager.clearTokens();
        storage.remove(STORAGE_KEYS.USER);
      } finally {
        setIsAuthLoading(false);
      }
    };

    initializeAuth();
  }, []);

  /**
   * 로그인 처리
   * 실제 백엔드 API 호출
   */
  const login = async ({ email, password }) => {
    try {
      const { user } = await authApi.login({ email, password });
      setCurrentUser(user);
      storage.set(STORAGE_KEYS.USER, user);
      return user;
    } catch (error) {
      const errorMessage = error.message || '로그인에 실패했습니다.';
      throw new Error(errorMessage);
    }
  };

  /**
   * 로그아웃 처리
   */
  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.warn('로그아웃 API 호출 실패:', error);
    } finally {
      setCurrentUser(null);
      storage.remove(STORAGE_KEYS.USER);
      tokenManager.clearTokens();
    }
  };

  /**
   * 회원가입 처리
   * 실제 백엔드 API 호출
   */
  const signup = async ({ email, password, nickname }) => {
    try {
      const { user } = await authApi.signup({ email, password, nickname });
      setCurrentUser(user);
      storage.set(STORAGE_KEYS.USER, user);
      return user;
    } catch (error) {
      const errorMessage = error.message || '회원가입에 실패했습니다.';
      throw new Error(errorMessage);
    }
  };

  /**
   * 현재 사용자가 특정 역할을 가지고 있는지 확인
   */
  const hasRole = (requiredRole) => {
    if (!currentUser) return false;
    
    // ADMIN은 모든 권한 보유
    if (currentUser.role === USER_ROLES.ADMIN) return true;
    
    // USER는 USER 권한만 보유
    if (currentUser.role === USER_ROLES.USER) {
      return requiredRole === USER_ROLES.USER;
    }
    
    return false;
  };

  const isAuthenticated = !!currentUser;
  const isAdmin = currentUser?.role === USER_ROLES.ADMIN;

  const contextValue = useMemo(() => ({
    currentUser,
    isAuthenticated,
    isAdmin,
    isAuthLoading,
    login,
    logout,
    signup,
    hasRole,
  }), [currentUser, isAuthLoading]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
