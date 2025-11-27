import { useState, useEffect, useCallback, useMemo } from 'react';
import { getUsers, updateUserStatus, updateUserRole, deleteUser, getStats } from '@api/adminApi';

/**
 * 개발용 Mock 데이터 사용 여부
 * 백엔드가 준비되면 false로 변경
 */
const USE_MOCK_DATA = true;

/**
 * Mock 사용자 데이터 생성
 */
const generateMockUsers = () => {
  const roles = ['USER', 'ADMIN'];
  const statuses = ['ACTIVE', 'INACTIVE'];
  const nicknames = ['미호', '하늘', '바다', '구름', '별빛', '달빛', '햇살', '봄날', '가을', '겨울'];
  
  return Array.from({ length: 35 }, (_, index) => ({
    id: index + 1,
    email: `user${index + 1}@example.com`,
    nickname: `${nicknames[index % nicknames.length]}${index + 1}`,
    profileImage: null,
    role: index === 0 ? 'ADMIN' : roles[Math.random() > 0.9 ? 1 : 0],
    status: statuses[Math.random() > 0.85 ? 1 : 0],
    createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
    lastLoginAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
  }));
};

/**
 * Mock 통계 데이터
 */
const generateMockStats = (users) => ({
  totalUsers: users.length,
  activeUsers: users.filter(u => u.status === 'ACTIVE').length,
  inactiveUsers: users.filter(u => u.status === 'INACTIVE').length,
  adminCount: users.filter(u => u.role === 'ADMIN').length,
  newUsersToday: Math.floor(Math.random() * 5) + 1,
  newUsersThisWeek: Math.floor(Math.random() * 20) + 5,
  newUsersThisMonth: Math.floor(Math.random() * 50) + 15,
});

// Mock 데이터 저장소 (세션 유지)
let mockUsersStore = generateMockUsers();

/**
 * 관리자 회원 관리 훅
 * 회원 목록 조회, 검색, 필터, 페이징, 상태/권한 변경 기능
 */
export function useAdminUsers() {
  // ==================== 상태 ====================
  
  /** 회원 목록 */
  const [userList, setUserList] = useState([]);
  
  /** 페이징 정보 */
  const [pageInfo, setPageInfo] = useState({
    number: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true,
  });
  
  /** 필터/검색 조건 */
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    role: '',
    sort: 'createdAt,desc',
  });
  
  /** 로딩 상태 */
  const [isLoading, setIsLoading] = useState(false);
  
  /** 에러 상태 */
  const [error, setError] = useState(null);
  
  /** 작업 중인 사용자 ID (상태 변경 등) */
  const [processingUserId, setProcessingUserId] = useState(null);

  // ==================== Mock API 함수 ====================

  /**
   * Mock: 회원 목록 조회
   */
  const fetchUsersMock = useCallback(async (page = 0) => {
    // 로딩 시뮬레이션
    await new Promise(resolve => setTimeout(resolve, 300));

    let filteredUsers = [...mockUsersStore];

    // 검색 필터
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredUsers = filteredUsers.filter(
        user => 
          user.email.toLowerCase().includes(searchLower) ||
          user.nickname.toLowerCase().includes(searchLower)
      );
    }

    // 상태 필터
    if (filters.status) {
      filteredUsers = filteredUsers.filter(user => user.status === filters.status);
    }

    // 역할 필터
    if (filters.role) {
      filteredUsers = filteredUsers.filter(user => user.role === filters.role);
    }

    // 정렬
    const [sortField, sortDir] = filters.sort.split(',');
    filteredUsers.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sortDir === 'desc' ? -comparison : comparison;
    });

    // 페이징
    const totalElements = filteredUsers.length;
    const totalPages = Math.ceil(totalElements / pageInfo.size);
    const start = page * pageInfo.size;
    const end = start + pageInfo.size;
    const pagedUsers = filteredUsers.slice(start, end);

    return {
      success: true,
      data: {
        content: pagedUsers,
        page: {
          number: page,
          size: pageInfo.size,
          totalElements,
          totalPages,
          first: page === 0,
          last: page >= totalPages - 1,
          hasNext: page < totalPages - 1,
          hasPrevious: page > 0,
        },
      },
    };
  }, [filters, pageInfo.size]);

  /**
   * Mock: 상태 변경
   */
  const updateStatusMock = useCallback(async (userId, newStatus) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    mockUsersStore = mockUsersStore.map(user =>
      user.id === userId ? { ...user, status: newStatus } : user
    );

    return {
      success: true,
      message: `회원 상태가 ${newStatus === 'ACTIVE' ? '활성' : '비활성'}으로 변경되었습니다.`,
      data: mockUsersStore.find(u => u.id === userId),
    };
  }, []);

  /**
   * Mock: 권한 변경
   */
  const updateRoleMock = useCallback(async (userId, newRole) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    mockUsersStore = mockUsersStore.map(user =>
      user.id === userId ? { ...user, role: newRole } : user
    );

    return {
      success: true,
      message: `회원 권한이 ${newRole}로 변경되었습니다.`,
      data: mockUsersStore.find(u => u.id === userId),
    };
  }, []);

  /**
   * Mock: 회원 삭제
   */
  const deleteUserMock = useCallback(async (userId) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    mockUsersStore = mockUsersStore.filter(user => user.id !== userId);

    return { success: true };
  }, []);

  // ==================== API 호출 ====================

  /**
   * 회원 목록 조회
   */
  const fetchUsers = useCallback(async (page = 0) => {
    setIsLoading(true);
    setError(null);
    
    try {
      let response;
      
      if (USE_MOCK_DATA) {
        response = await fetchUsersMock(page);
      } else {
        response = await getUsers({
          page,
          size: pageInfo.size,
          ...filters,
        });
      }
      
      if (response.success) {
        setUserList(response.data.content);
        setPageInfo(response.data.page);
      }
    } catch (err) {
      setError(err.response?.data?.message || '회원 목록을 불러오는데 실패했습니다.');
      console.error('회원 목록 조회 실패:', err);
    } finally {
      setIsLoading(false);
    }
  }, [filters, pageInfo.size, fetchUsersMock]);

  /**
   * 회원 상태 변경 (ACTIVE/INACTIVE)
   */
  const handleStatusChange = useCallback(async (userId, newStatus, reason = '') => {
    setProcessingUserId(userId);
    setError(null);
    
    try {
      let response;
      
      if (USE_MOCK_DATA) {
        response = await updateStatusMock(userId, newStatus);
      } else {
        response = await updateUserStatus(userId, newStatus, reason);
      }
      
      if (response.success) {
        setUserList((prevList) =>
          prevList.map((user) =>
            user.id === userId ? { ...user, status: newStatus } : user
          )
        );
        return { success: true, message: response.message };
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || '상태 변경에 실패했습니다.';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setProcessingUserId(null);
    }
  }, [updateStatusMock]);

  /**
   * 회원 권한 변경 (USER/ADMIN)
   */
  const handleRoleChange = useCallback(async (userId, newRole) => {
    setProcessingUserId(userId);
    setError(null);
    
    try {
      let response;
      
      if (USE_MOCK_DATA) {
        response = await updateRoleMock(userId, newRole);
      } else {
        response = await updateUserRole(userId, newRole);
      }
      
      if (response.success) {
        setUserList((prevList) =>
          prevList.map((user) =>
            user.id === userId ? { ...user, role: newRole } : user
          )
        );
        return { success: true, message: response.message };
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || '권한 변경에 실패했습니다.';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setProcessingUserId(null);
    }
  }, [updateRoleMock]);

  /**
   * 회원 삭제
   */
  const handleDeleteUser = useCallback(async (userId) => {
    setProcessingUserId(userId);
    setError(null);
    
    try {
      if (USE_MOCK_DATA) {
        await deleteUserMock(userId);
      } else {
        await deleteUser(userId);
      }
      
      setUserList((prevList) => prevList.filter((user) => user.id !== userId));
      setPageInfo((prev) => ({
        ...prev,
        totalElements: prev.totalElements - 1,
      }));
      
      return { success: true, message: '회원이 삭제되었습니다.' };
    } catch (err) {
      const errorMessage = err.response?.data?.message || '회원 삭제에 실패했습니다.';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setProcessingUserId(null);
    }
  }, [deleteUserMock]);

  // ==================== 페이징 ====================

  const handlePageChange = useCallback((newPage) => {
    fetchUsers(newPage);
  }, [fetchUsers]);

  const handlePageSizeChange = useCallback((newSize) => {
    setPageInfo((prev) => ({ ...prev, size: newSize }));
  }, []);

  // ==================== 필터/검색 ====================

  const handleSearchChange = useCallback((searchValue) => {
    setFilters((prev) => ({ ...prev, search: searchValue }));
  }, []);

  const handleStatusFilterChange = useCallback((statusValue) => {
    setFilters((prev) => ({ ...prev, status: statusValue }));
  }, []);

  const handleRoleFilterChange = useCallback((roleValue) => {
    setFilters((prev) => ({ ...prev, role: roleValue }));
  }, []);

  const handleSortChange = useCallback((sortValue) => {
    setFilters((prev) => ({ ...prev, sort: sortValue }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      search: '',
      status: '',
      role: '',
      sort: 'createdAt,desc',
    });
  }, []);

  // ==================== 효과 ====================

  useEffect(() => {
    fetchUsers(0);
  }, [filters]);

  // ==================== 파생 상태 ====================

  const hasActiveFilters = useMemo(() => {
    return filters.search || filters.status || filters.role;
  }, [filters]);

  return {
    userList,
    pageInfo,
    filters,
    isLoading,
    error,
    processingUserId,
    hasActiveFilters,
    fetchUsers,
    handleStatusChange,
    handleRoleChange,
    handleDeleteUser,
    handlePageChange,
    handlePageSizeChange,
    handleSearchChange,
    handleStatusFilterChange,
    handleRoleFilterChange,
    handleSortChange,
    resetFilters,
  };
}

/**
 * 관리자 통계 훅
 */
export function useAdminStats() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      if (USE_MOCK_DATA) {
        await new Promise(resolve => setTimeout(resolve, 200));
        setStats(generateMockStats(mockUsersStore));
      } else {
        const response = await getStats();
        if (response.success) {
          setStats(response.data);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || '통계를 불러오는데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    isLoading,
    error,
    refetch: fetchStats,
  };
}

export default useAdminUsers;
