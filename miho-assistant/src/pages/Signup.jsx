import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@contexts/AuthContext';
import { useForm } from '@hooks';
import { required, email, minLength, maxLength, passwordComplexity, confirmPassword, nickname } from '@utils/validators';
import { Button, Input, PasswordStrength } from '@components/common';
import { ROUTES } from '@constants';
import './AuthPages.css';

/**
 * Signup 페이지 (Phase 2)
 * 새로운 회원이 가입하는 페이지
 * 스텝 진행 표시, 유효성 검사, 비밀번호 강도 표시 포함
 */
function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  // 폼 유효성 검사 규칙
  const validationRules = {
    email: [
      required('이메일을 입력해주세요.'),
      email('유효한 이메일 주소를 입력해주세요.'),
    ],
    nickname: [
      required('닉네임을 입력해주세요.'),
      minLength(2, '닉네임은 2자 이상이어야 합니다.'),
      maxLength(20, '닉네임은 20자 이하여야 합니다.'),
      nickname('닉네임은 한글, 영문, 숫자만 사용 가능합니다.'),
    ],
    password: [
      required('비밀번호를 입력해주세요.'),
      minLength(8, '비밀번호는 8자 이상이어야 합니다.'),
      maxLength(50, '비밀번호는 50자 이하여야 합니다.'),
      passwordComplexity({
        requireUppercase: true,
        requireLowercase: true,
        requireNumber: true,
        requireSpecial: false,
      }),
    ],
    passwordConfirm: [
      required('비밀번호 확인을 입력해주세요.'),
      confirmPassword('password', '비밀번호가 일치하지 않습니다.'),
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
      nickname: '',
      password: '',
      passwordConfirm: '',
    },
    validationRules,
    onSubmit: handleSignup,
  });

  // 스텝별 완료 여부 확인
  const isStep1Complete = values.email && !errors.email && values.nickname && !errors.nickname;
  const isStep2Complete = values.password && !errors.password && values.passwordConfirm && !errors.passwordConfirm;

  /**
   * 회원가입 처리
   */
  async function handleSignup(formData) {
    if (!agreedToTerms) {
      throw new Error('이용약관에 동의해주세요.');
    }

    await signup({
      email: formData.email,
      password: formData.password,
      nickname: formData.nickname,
    });

    navigate(ROUTES.DASHBOARD, { 
      state: { message: '회원가입이 완료되었습니다. 환영합니다!' } 
    });
  }

  /**
   * 이용약관 동의 체크박스 핸들러
   */
  const handleTermsChange = (event) => {
    setAgreedToTerms(event.target.checked);
  };

  /**
   * 스텝 이동
   */
  const goToStep = (step) => {
    if (step === 2 && !isStep1Complete) return;
    setCurrentStep(step);
  };

  /**
   * 다음 스텝으로 이동
   */
  const handleNextStep = () => {
    if (currentStep === 1 && isStep1Complete) {
      setCurrentStep(2);
    }
  };

  /**
   * 입력 필드 포커스 시 스텝 변경
   */
  const handleFieldFocus = (step) => {
    if (step !== currentStep) {
      if (step === 1 || (step === 2 && isStep1Complete)) {
        setCurrentStep(step);
      }
    }
  };

  return (
    <div className="auth-page signup-page">
      {/* 배경 효과 */}
      <div className="auth-bg">
        <div className="auth-bg-gradient auth-bg-gradient--1"></div>
        <div className="auth-bg-gradient auth-bg-gradient--2"></div>
        <div className="auth-bg-grid"></div>
      </div>

      <div className="auth-container glass-effect">
        {/* 헤더 */}
        <div className="auth-header">
          <Link to={ROUTES.HOME} className="auth-logo">
            <span className="auth-logo-icon">✦</span>
            <span className="auth-logo-text">Miho Assistant</span>
          </Link>
          <h1 className="auth-title">회원가입</h1>
          <p className="auth-subtitle">
            계정을 생성하고 Miho Assistant를 시작하세요
          </p>
        </div>

        {/* 스텝 인디케이터 */}
        <div className="signup-steps">
          <div 
            className={`signup-step ${currentStep >= 1 ? 'active' : ''} ${isStep1Complete ? 'completed' : ''}`}
            onClick={() => goToStep(1)}
          >
            <div className="step-marker">
              {isStep1Complete ? '✓' : '1'}
            </div>
            <div className="step-info">
              <span className="step-label">Step 1</span>
              <span className="step-title">기본 정보</span>
            </div>
          </div>
          
          <div className="step-connector">
            <div className={`connector-line ${isStep1Complete ? 'active' : ''}`}></div>
          </div>
          
          <div 
            className={`signup-step ${currentStep >= 2 ? 'active' : ''} ${isStep2Complete ? 'completed' : ''}`}
            onClick={() => goToStep(2)}
          >
            <div className="step-marker">
              {isStep2Complete ? '✓' : '2'}
            </div>
            <div className="step-info">
              <span className="step-label">Step 2</span>
              <span className="step-title">보안 설정</span>
            </div>
          </div>
        </div>

        {/* 회원가입 폼 */}
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {/* 제출 에러 메시지 */}
          {submitError && (
            <div className="auth-error-banner">
              <span className="error-icon">⚠️</span>
              <span className="error-message">{submitError}</span>
            </div>
          )}

          {/* Step 1: 기본 정보 */}
          <div className={`form-step ${currentStep === 1 ? 'active' : ''}`}>
            <div className="step-header">
              <span className="step-header-icon">👤</span>
              <div className="step-header-text">
                <h3 className="step-header-title">기본 정보</h3>
                <p className="step-header-desc">이메일과 닉네임을 입력해주세요</p>
              </div>
            </div>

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
                onFocus={() => handleFieldFocus(1)}
                error={touched.email ? errors.email : ''}
                success={values.email && !errors.email}
                required
                autoComplete="email"
                leftIcon="📧"
              />
            </div>

            {/* 닉네임 입력 */}
            <div className="form-field">
              <Input
                id="nickname"
                name="nickname"
                type="text"
                label="닉네임"
                placeholder="사용할 닉네임을 입력하세요"
                value={values.nickname}
                onChange={handleChange}
                onBlur={handleBlur}
                onFocus={() => handleFieldFocus(1)}
                error={touched.nickname ? errors.nickname : ''}
                success={values.nickname && !errors.nickname}
                required
                autoComplete="username"
                leftIcon="✨"
                hint="2~20자, 한글/영문/숫자만 가능"
              />
            </div>

            {/* 다음 버튼 */}
            <Button
              type="button"
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleNextStep}
              disabled={!isStep1Complete}
              rightIcon={
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M4 10H16M16 10L11 5M16 10L11 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              }
            >
              다음 단계
            </Button>
          </div>

          {/* Step 2: 보안 설정 */}
          <div className={`form-step ${currentStep === 2 ? 'active' : ''}`}>
            <div className="step-header">
              <span className="step-header-icon">🔐</span>
              <div className="step-header-text">
                <h3 className="step-header-title">보안 설정</h3>
                <p className="step-header-desc">안전한 비밀번호를 설정해주세요</p>
              </div>
            </div>

            {/* 비밀번호 입력 */}
            <div className="form-field">
              <Input
                id="password"
                name="password"
                type="password"
                label="비밀번호"
                placeholder="8자 이상의 비밀번호"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                onFocus={() => handleFieldFocus(2)}
                error={touched.password ? errors.password : ''}
                required
                autoComplete="new-password"
                leftIcon="🔑"
              />
              <PasswordStrength 
                password={values.password}
                showLabel={true}
                showRequirements={true}
              />
            </div>

            {/* 비밀번호 확인 */}
            <div className="form-field">
              <Input
                id="passwordConfirm"
                name="passwordConfirm"
                type="password"
                label="비밀번호 확인"
                placeholder="비밀번호를 다시 입력하세요"
                value={values.passwordConfirm}
                onChange={handleChange}
                onBlur={handleBlur}
                onFocus={() => handleFieldFocus(2)}
                error={touched.passwordConfirm ? errors.passwordConfirm : ''}
                success={values.passwordConfirm && values.password === values.passwordConfirm}
                required
                autoComplete="new-password"
                leftIcon="🔑"
              />
              {/* 비밀번호 일치 표시 */}
              {values.passwordConfirm && values.password === values.passwordConfirm && (
                <div className="password-match-indicator">
                  <span className="match-icon">✓</span>
                  <span className="match-text">비밀번호가 일치합니다</span>
                </div>
              )}
            </div>

            {/* 이용약관 동의 */}
            <div className="form-field terms-field">
              <label className="terms-checkbox">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={handleTermsChange}
                  className="terms-input"
                />
                <span className="terms-checkmark"></span>
                <span className="terms-label">
                  <Link to="/terms" className="terms-link" target="_blank">
                    이용약관
                  </Link>
                  {' 및 '}
                  <Link to="/privacy" className="terms-link" target="_blank">
                    개인정보처리방침
                  </Link>
                  에 동의합니다.
                </span>
              </label>
            </div>

            {/* 버튼 그룹 */}
            <div className="form-buttons">
              <Button
                type="button"
                variant="ghost"
                size="lg"
                onClick={() => setCurrentStep(1)}
                leftIcon={
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M16 10H4M4 10L9 5M4 10L9 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                }
              >
                이전
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={isSubmitting}
                disabled={!isFormValid || !agreedToTerms}
                className="signup-submit-btn"
              >
                {isSubmitting ? '가입 중...' : '🎉 가입 완료'}
              </Button>
            </div>
          </div>
        </form>

        {/* 소셜 로그인 (추후 구현) */}
        <div className="auth-divider">
          <span className="divider-text">또는</span>
        </div>

        <div className="social-login-section">
          <div className="social-login-buttons">
            <button type="button" className="social-btn social-btn--google" disabled>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span>Google로 가입</span>
            </button>
            <button type="button" className="social-btn social-btn--github" disabled>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
              <span>GitHub로 가입</span>
            </button>
          </div>
          <p className="social-login-note">소셜 로그인은 곧 지원될 예정입니다</p>
        </div>

        {/* 푸터 */}
        <div className="auth-footer">
          <p className="auth-footer-text">
            이미 계정이 있으신가요?{' '}
            <Link to={ROUTES.LOGIN} className="auth-footer-link">
              로그인
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;
