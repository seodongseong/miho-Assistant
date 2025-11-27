import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@contexts/AuthContext';
import { useForm } from '@hooks';
import { required, email } from '@utils/validators';
import { Button, Input } from '@components/common';
import { ROUTES } from '@constants';
import './AuthPages.css';

/**
 * Login 페이지
 * 기존 회원이 로그인하는 페이지
 * 이메일, 비밀번호 입력 및 유효성 검사 포함
 */
function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [rememberMe, setRememberMe] = useState(false);

  // 리다이렉트 전 원래 경로 (라우트 가드에서 전달)
  const redirectPath = location.state?.from || ROUTES.DASHBOARD;
  const redirectMessage = location.state?.message;

  // 폼 유효성 검사 규칙
  const validationRules = {
    email: [
      required('이메일을 입력해주세요.'),
      email('유효한 이메일 주소를 입력해주세요.'),
    ],
    password: [
      required('비밀번호를 입력해주세요.'),
    ],
  };

  // 폼 상태 관리
  const {
    values,
    errors,
    touched,
    isSubmitting,
    submitError,
    handleChange,
    handleBlur,
    handleSubmit,
    isFormValid,
  } = useForm({
    initialValues: {
      email: '',
      password: '',
    },
    validationRules,
    onSubmit: handleLogin,
  });

  /**
   * 로그인 처리
   */
  async function handleLogin(formData) {
    await login({
      email: formData.email,
      password: formData.password,
    });

    // 로그인 기억하기 처리 (추후 구현)
    if (rememberMe) {
      localStorage.setItem('miho_remember_email', formData.email);
    } else {
      localStorage.removeItem('miho_remember_email');
    }

    // 성공 시 원래 가려던 페이지 또는 대시보드로 이동
    navigate(redirectPath, { replace: true });
  }

  /**
   * 로그인 기억하기 체크박스 핸들러
   */
  const handleRememberMeChange = (event) => {
    setRememberMe(event.target.checked);
  };

  return (
    <div className="auth-page">
      <div className="auth-container glass-effect">
        {/* 헤더 */}
        <div className="auth-header">
          <Link to={ROUTES.HOME} className="auth-logo">
            <span className="auth-logo-icon">✦</span>
            <span className="auth-logo-text">Miho Assistant</span>
          </Link>
          <h1 className="auth-title">로그인</h1>
          <p className="auth-subtitle">
            계정에 로그인하여 대시보드에 접근하세요
          </p>
        </div>

        {/* 리다이렉트 메시지 (회원가입 완료 등) */}
        {redirectMessage && (
          <div className="auth-success-banner">
            <span className="success-icon">✓</span>
            <span className="success-message">{redirectMessage}</span>
          </div>
        )}

        {/* 로그인 폼 */}
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {/* 제출 에러 메시지 */}
          {submitError && (
            <div className="auth-error-banner">
              <span className="error-icon">⚠️</span>
              <span className="error-message">{submitError}</span>
            </div>
          )}

          {/* 이메일 입력 */}
          <div className="form-field">
            <Input
              id="email"
              name="email"
              type="email"
              label="이메일"
              placeholder="example@email.com"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.email ? errors.email : ''}
              required
              autoComplete="email"
              leftIcon="📧"
            />
          </div>

          {/* 비밀번호 입력 */}
          <div className="form-field">
            <Input
              id="password"
              name="password"
              type="password"
              label="비밀번호"
              placeholder="비밀번호를 입력하세요"
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.password ? errors.password : ''}
              required
              autoComplete="current-password"
              leftIcon="🔐"
            />
          </div>

          {/* 로그인 유지 & 비밀번호 찾기 */}
          <div className="form-field login-options">
            <label className="remember-checkbox">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={handleRememberMeChange}
                className="remember-input"
              />
              <span className="remember-checkmark"></span>
              <span className="remember-label">로그인 유지</span>
            </label>
            
            <Link to="/forgot-password" className="forgot-password-link">
              비밀번호를 잊으셨나요?
            </Link>
          </div>

          {/* 제출 버튼 */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={isSubmitting}
            disabled={!isFormValid}
          >
            {isSubmitting ? '로그인 중...' : '로그인'}
          </Button>
        </form>

        {/* 테스트 계정 안내 */}
        <div className="test-account-info">
          <p className="test-account-title">🧪 테스트 계정</p>
          <div className="test-accounts">
            <div className="test-account">
              <span className="account-role">관리자</span>
              <code>admin@miho.com / password</code>
            </div>
            <div className="test-account">
              <span className="account-role">일반회원</span>
              <code>user@miho.com / password</code>
            </div>
          </div>
        </div>

        {/* 소셜 로그인 (추후 구현) */}
        <div className="auth-divider">
          <span className="divider-text">또는</span>
        </div>

        <div className="social-login-section">
          <Button
            type="button"
            variant="outline"
            fullWidth
            disabled
            leftIcon="🔗"
          >
            소셜 로그인 (준비 중)
          </Button>
        </div>

        {/* 푸터 */}
        <div className="auth-footer">
          <p className="auth-footer-text">
            아직 계정이 없으신가요?{' '}
            <Link to={ROUTES.SIGNUP} className="auth-footer-link">
              회원가입
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
