/**
 * 폼 유효성 검사 유틸리티 함수 모음
 * 각 함수는 값을 받아 에러 메시지를 반환 (유효하면 빈 문자열)
 */

/**
 * 필수 입력 검사
 * @param {string} message - 에러 메시지 (선택)
 */
export const required = (message = '필수 입력 항목입니다.') => (value) => {
  if (!value || (typeof value === 'string' && !value.trim())) {
    return message;
  }
  return '';
};

/**
 * 이메일 형식 검사
 * @param {string} message - 에러 메시지 (선택)
 */
export const email = (message = '유효한 이메일 주소를 입력해주세요.') => (value) => {
  if (!value) return '';
  
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(value)) {
    return message;
  }
  return '';
};

/**
 * 최소 길이 검사
 * @param {number} length - 최소 길이
 * @param {string} message - 에러 메시지 (선택)
 */
export const minLength = (length, message) => (value) => {
  if (!value) return '';
  
  if (value.length < length) {
    return message || `최소 ${length}자 이상 입력해주세요.`;
  }
  return '';
};

/**
 * 최대 길이 검사
 * @param {number} length - 최대 길이
 * @param {string} message - 에러 메시지 (선택)
 */
export const maxLength = (length, message) => (value) => {
  if (!value) return '';
  
  if (value.length > length) {
    return message || `최대 ${length}자까지 입력 가능합니다.`;
  }
  return '';
};

/**
 * 비밀번호 복잡성 검사
 * @param {Object} options - 검사 옵션
 * @param {boolean} options.requireUppercase - 대문자 필수 여부
 * @param {boolean} options.requireLowercase - 소문자 필수 여부
 * @param {boolean} options.requireNumber - 숫자 필수 여부
 * @param {boolean} options.requireSpecial - 특수문자 필수 여부
 */
export const passwordComplexity = ({
  requireUppercase = true,
  requireLowercase = true,
  requireNumber = true,
  requireSpecial = false,
} = {}) => (value) => {
  if (!value) return '';

  const checks = [];

  if (requireUppercase && !/[A-Z]/.test(value)) {
    checks.push('대문자');
  }
  if (requireLowercase && !/[a-z]/.test(value)) {
    checks.push('소문자');
  }
  if (requireNumber && !/[0-9]/.test(value)) {
    checks.push('숫자');
  }
  if (requireSpecial && !/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
    checks.push('특수문자');
  }

  if (checks.length > 0) {
    return `비밀번호에 ${checks.join(', ')}를 포함해주세요.`;
  }
  return '';
};

/**
 * 비밀번호 확인 일치 검사
 * @param {string} passwordField - 비교할 비밀번호 필드명
 * @param {string} message - 에러 메시지 (선택)
 */
export const confirmPassword = (passwordField = 'password', message = '비밀번호가 일치하지 않습니다.') => 
  (value, allValues) => {
    if (!value) return '';
    
    if (value !== allValues[passwordField]) {
      return message;
    }
    return '';
  };

/**
 * 패턴 검사 (정규식)
 * @param {RegExp} pattern - 정규식 패턴
 * @param {string} message - 에러 메시지
 */
export const pattern = (regex, message = '올바른 형식이 아닙니다.') => (value) => {
  if (!value) return '';
  
  if (!regex.test(value)) {
    return message;
  }
  return '';
};

/**
 * 닉네임 유효성 검사 (한글, 영문, 숫자만 허용)
 * @param {string} message - 에러 메시지 (선택)
 */
export const nickname = (message = '닉네임은 한글, 영문, 숫자만 사용 가능합니다.') => (value) => {
  if (!value) return '';
  
  const nicknameRegex = /^[가-힣a-zA-Z0-9]+$/;
  if (!nicknameRegex.test(value)) {
    return message;
  }
  return '';
};

/**
 * 비밀번호 강도 계산
 * @param {string} password - 비밀번호
 * @returns {Object} 강도 정보 { score, label, color }
 */
export const calculatePasswordStrength = (password) => {
  if (!password) {
    return { score: 0, label: '', color: '' };
  }

  let score = 0;

  // 길이 점수
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;

  // 복잡성 점수
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1;

  // 연속 문자 감점
  if (/(.)\1{2,}/.test(password)) score -= 1;
  
  // 일반적인 패턴 감점
  const commonPatterns = ['123', 'abc', 'qwerty', 'password'];
  if (commonPatterns.some(p => password.toLowerCase().includes(p))) {
    score -= 1;
  }

  // 점수 범위 제한
  score = Math.max(0, Math.min(score, 7));

  // 강도 라벨 및 색상
  if (score <= 2) {
    return { score, label: '매우 약함', color: 'var(--color-error)' };
  } else if (score <= 3) {
    return { score, label: '약함', color: 'var(--color-warning)' };
  } else if (score <= 5) {
    return { score, label: '보통', color: 'var(--color-info)' };
  } else {
    return { score, label: '강함', color: 'var(--color-success)' };
  }
};





