import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { USER_ROLES, STORAGE_KEYS, storage } from '@constants';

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
    const initializeAuth = () => {
      try {
        const savedUser = storage.get(STORAGE_KEYS.USER);
        if (savedUser) {
          setCurrentUser(savedUser);
        }
      } catch (error) {
        console.error('인증 정보 복원 실패:', error);
        storage.remove(STORAGE_KEYS.USER);
      } finally {
        setIsAuthLoading(false);
      }
    };

    initializeAuth();
  }, []);

  /**
   * 로그인 처리
   * TODO: Phase 4에서 실제 API 호출로 대체 예정
   */
  const login = async ({ email, password }) => {
    // 개발용 Mock 로그인 로직
    const mockUsers = {
      'admin@miho.com': {
        id: 1,
        email: 'admin@miho.com',
        nickname: '관리자',
        role: USER_ROLES.ADMIN,
        status: 'ACTIVE',
      },
      'user@miho.com': {
        id: 2,
        email: 'user@miho.com',
        nickname: '일반사용자',
        role: USER_ROLES.USER,
        status: 'ACTIVE',
      },
    };

    if (mockUsers[email] && password === 'password') {
      const user = mockUsers[email];
      setCurrentUser(user);
      storage.set(STORAGE_KEYS.USER, user);
      return user;
    }

    throw new Error('이메일 또는 비밀번호가 올바르지 않습니다.');
  };

  /**
   * 로그아웃 처리
   */
  const logout = async () => {
    setCurrentUser(null);
    storage.remove(STORAGE_KEYS.USER);
    storage.remove(STORAGE_KEYS.ACCESS_TOKEN);
    storage.remove(STORAGE_KEYS.REFRESH_TOKEN);
  };

  /**
   * 회원가입 처리
   * TODO: Phase 4에서 실제 API 호출로 대체 예정
   */
  const signup = async ({ email, password, nickname }) => {
    const newUser = {
      id: Date.now(),
      email,
      nickname,
      role: USER_ROLES.USER,
      status: 'ACTIVE',
    };

    setCurrentUser(newUser);
    storage.set(STORAGE_KEYS.USER, newUser);
    return newUser;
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
