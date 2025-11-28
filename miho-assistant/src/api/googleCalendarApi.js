import axiosInstance from './axiosInstance';

/**
 * Google Calendar API
 * Google 캘린더 연동 및 이벤트 관리
 */

// 백엔드 기본 URL (OAuth 리다이렉트용)
const BACKEND_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:8090';

/**
 * Google 캘린더 연동 상태 조회
 * @returns {Promise<{linked: boolean, provider: string, scope: string}>}
 */
export const getGoogleCalendarStatus = async () => {
  const response = await axiosInstance.get('/google/calendar/status');
  return response.data;
};

/**
 * Google 캘린더 연동 URL 조회
 * 프론트엔드에서 이 URL로 리다이렉트하면 Google 로그인 화면으로 이동
 * @returns {Promise<{authUrl: string}>}
 */
export const getGoogleAuthUrl = async () => {
  const response = await axiosInstance.get('/google/calendar/auth-url');
  return response.data;
};

/**
 * Google 캘린더 연동 시작
 * OAuth 인증 URL을 가져와서 해당 URL로 리다이렉트
 */
export const startGoogleCalendarAuth = async () => {
  try {
    const response = await getGoogleAuthUrl();
    const authUrl = response.data?.authUrl;
    
    if (authUrl) {
      // 상대 경로인 경우 백엔드 URL 붙이기
      if (authUrl.startsWith('/')) {
        window.location.href = `${BACKEND_BASE_URL}${authUrl}`;
      } else {
        window.location.href = authUrl;
      }
    } else {
      throw new Error('인증 URL을 받지 못했습니다.');
    }
  } catch (error) {
    console.error('Google 캘린더 연동 시작 실패:', error);
    throw error;
  }
};

/**
 * Google 캘린더 이벤트 목록 조회
 * @param {string} [pageToken] - 다음 페이지 토큰 (페이지네이션)
 * @returns {Promise<{events: Array, totalCount: number, nextPageToken: string, timeZone: string}>}
 */
export const getGoogleCalendarEvents = async (pageToken = null) => {
  const params = pageToken ? { pageToken } : {};
  const response = await axiosInstance.get('/google/calendar/events', { params });
  return response.data;
};

/**
 * Google 캘린더 연동 해제
 * @returns {Promise<void>}
 */
export const disconnectGoogleCalendar = async () => {
  const response = await axiosInstance.delete('/google/calendar/disconnect');
  return response.data;
};

/**
 * 날짜/시간을 사람이 읽기 좋은 형식으로 변환
 * @param {string} dateTimeString - ISO 8601 형식의 날짜/시간 문자열
 * @returns {string} 포맷된 날짜/시간 문자열
 */
export const formatDateTime = (dateTimeString) => {
  if (!dateTimeString) return '-';
  
  try {
    const date = new Date(dateTimeString);
    
    // 유효하지 않은 날짜 체크
    if (isNaN(date.getTime())) {
      return dateTimeString;
    }
    
    // 오늘인지 확인
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();
    
    // 내일인지 확인
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const isTomorrow = date.toDateString() === tomorrow.toDateString();
    
    // 시간 포맷 (오전/오후 HH:MM)
    const timeStr = date.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    
    if (isToday) {
      return `오늘 ${timeStr}`;
    } else if (isTomorrow) {
      return `내일 ${timeStr}`;
    } else {
      // 날짜와 시간 모두 표시
      return date.toLocaleString('ko-KR', {
        month: 'short',
        day: 'numeric',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    }
  } catch (error) {
    console.error('날짜 변환 오류:', error);
    return dateTimeString;
  }
};

/**
 * 이벤트 기간을 문자열로 변환
 * @param {string} start - 시작 시간
 * @param {string} end - 종료 시간
 * @returns {string} 기간 문자열
 */
export const formatEventDuration = (start, end) => {
  if (!start) return '-';
  
  const startDate = new Date(start);
  const endDate = end ? new Date(end) : null;
  
  const startStr = formatDateTime(start);
  
  if (!endDate) {
    return startStr;
  }
  
  // 같은 날인지 확인
  if (startDate.toDateString() === endDate.toDateString()) {
    const endTimeStr = endDate.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return `${startStr} ~ ${endTimeStr}`;
  }
  
  return `${startStr} ~ ${formatDateTime(end)}`;
};

export default {
  getGoogleCalendarStatus,
  getGoogleAuthUrl,
  startGoogleCalendarAuth,
  getGoogleCalendarEvents,
  disconnectGoogleCalendar,
  formatDateTime,
  formatEventDuration,
};

