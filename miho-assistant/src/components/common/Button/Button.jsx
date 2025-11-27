import { forwardRef } from 'react';
import styles from './Button.module.css';

/**
 * Button 컴포넌트
 * 다양한 스타일 변형과 상태를 지원하는 재사용 가능한 버튼
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - 버튼 내부 콘텐츠
 * @param {'primary'|'secondary'|'outline'|'ghost'|'danger'|'success'} props.variant - 버튼 스타일
 * @param {'xs'|'sm'|'md'|'lg'|'xl'} props.size - 버튼 크기
 * @param {boolean} props.fullWidth - 전체 너비 사용 여부
 * @param {boolean} props.disabled - 비활성화 상태
 * @param {boolean} props.loading - 로딩 상태
 * @param {'button'|'submit'|'reset'} props.type - 버튼 타입
 * @param {React.ReactNode} props.leftIcon - 왼쪽 아이콘
 * @param {React.ReactNode} props.rightIcon - 오른쪽 아이콘
 * @param {boolean} props.rounded - 완전히 둥근 버튼
 * @param {boolean} props.iconOnly - 아이콘만 있는 버튼
 * @param {function} props.onClick - 클릭 이벤트 핸들러
 * @param {string} props.className - 추가 CSS 클래스
 */
const Button = forwardRef(function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  loading = false,
  type = 'button',
  leftIcon,
  rightIcon,
  rounded = false,
  iconOnly = false,
  onClick,
  className = '',
  ...restProps
}, ref) {
  
  const buttonClasses = [
    styles.button,
    styles[`variant${capitalize(variant)}`],
    styles[`size${capitalize(size)}`],
    fullWidth && styles.fullWidth,
    loading && styles.loading,
    rounded && styles.rounded,
    iconOnly && styles.iconOnly,
    className
  ].filter(Boolean).join(' ');

  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      className={buttonClasses}
      disabled={isDisabled}
      onClick={onClick}
      {...restProps}
    >
      {loading && (
        <span className={styles.spinner} aria-label="로딩 중">
          <svg className={styles.spinnerIcon} viewBox="0 0 24 24" fill="none">
            <circle 
              cx="12" cy="12" r="10" 
              stroke="currentColor" 
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="60"
              strokeDashoffset="20"
            />
          </svg>
        </span>
      )}
      
      {!loading && leftIcon && (
        <span className={styles.iconLeft}>{leftIcon}</span>
      )}
      
      {children && (
        <span className={styles.content}>{children}</span>
      )}
      
      {!loading && rightIcon && (
        <span className={styles.iconRight}>{rightIcon}</span>
      )}
    </button>
  );
});

/**
 * 첫 글자 대문자 변환
 */
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default Button;
