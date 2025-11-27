import { forwardRef, useState } from 'react';
import styles from './Input.module.css';

/**
 * Input 컴포넌트
 * 다양한 상태와 유효성 검사를 지원하는 재사용 가능한 입력 필드
 * 
 * @param {Object} props
 * @param {string} props.id - 입력 필드 ID (label과 연결)
 * @param {string} props.name - 입력 필드 name 속성
 * @param {string} props.label - 라벨 텍스트
 * @param {string} props.type - 입력 타입 ('text' | 'email' | 'password' | 'number' 등)
 * @param {string} props.placeholder - 플레이스홀더 텍스트
 * @param {string} props.value - 입력 값
 * @param {function} props.onChange - 값 변경 핸들러
 * @param {function} props.onBlur - blur 이벤트 핸들러
 * @param {function} props.onFocus - focus 이벤트 핸들러
 * @param {string} props.error - 에러 메시지
 * @param {boolean} props.success - 성공 상태
 * @param {string} props.hint - 힌트 메시지
 * @param {boolean} props.required - 필수 입력 여부
 * @param {boolean} props.disabled - 비활성화 상태
 * @param {string} props.size - 입력 필드 크기 ('sm' | 'md' | 'lg')
 * @param {React.ReactNode} props.leftIcon - 왼쪽 아이콘
 * @param {React.ReactNode} props.rightIcon - 오른쪽 아이콘
 * @param {string} props.className - 추가 CSS 클래스
 */
const Input = forwardRef(function Input({
  id,
  name,
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  onBlur,
  onFocus,
  error,
  success = false,
  hint,
  required = false,
  disabled = false,
  size = 'md',
  leftIcon,
  rightIcon,
  className = '',
  ...restProps
}, ref) {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const isPasswordType = type === 'password';
  const inputType = isPasswordType && showPassword ? 'text' : type;

  const wrapperClasses = [
    styles.wrapper,
    error && styles.hasError,
    success && !error && styles.hasSuccess,
    disabled && styles.disabled,
    isFocused && styles.focused,
    className
  ].filter(Boolean).join(' ');

  const inputClasses = [
    styles.input,
    styles[`size${capitalizeFirstLetter(size)}`],
    leftIcon && styles.hasLeftIcon,
    (rightIcon || isPasswordType || success) && styles.hasRightIcon,
  ].filter(Boolean).join(' ');

  const handleFocus = (event) => {
    setIsFocused(true);
    onFocus?.(event);
  };

  const handleBlur = (event) => {
    setIsFocused(false);
    onBlur?.(event);
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <div className={wrapperClasses}>
      {label && (
        <label htmlFor={id} className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      
      <div className={styles.inputContainer}>
        {leftIcon && (
          <span className={styles.iconLeft}>{leftIcon}</span>
        )}
        
        <input
          ref={ref}
          id={id}
          name={name}
          type={inputType}
          className={inputClasses}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          required={required}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          {...restProps}
        />
        
        {isPasswordType && (
          <button
            type="button"
            className={styles.passwordToggle}
            onClick={togglePasswordVisibility}
            tabIndex={-1}
            aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
          >
            {showPassword ? '🙈' : '👁️'}
          </button>
        )}
        
        {!isPasswordType && success && !error && (
          <span className={styles.successIcon}>✓</span>
        )}
        
        {!isPasswordType && !success && rightIcon && (
          <span className={styles.iconRight}>{rightIcon}</span>
        )}
      </div>
      
      {error && (
        <span id={`${id}-error`} className={styles.errorMessage} role="alert">
          {error}
        </span>
      )}
      
      {!error && hint && (
        <span id={`${id}-hint`} className={styles.hintMessage}>
          {hint}
        </span>
      )}
    </div>
  );
});

/**
 * 첫 글자 대문자 변환
 */
function capitalizeFirstLetter(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default Input;
