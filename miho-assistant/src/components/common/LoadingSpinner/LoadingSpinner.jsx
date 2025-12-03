import styles from './LoadingSpinner.module.css';

/**
 * LoadingSpinner 컴포넌트
 * 로딩 상태를 표시하는 스피너 UI
 * 
 * @param {Object} props
 * @param {string} props.message - 로딩 메시지 (선택)
 * @param {'sm'|'md'|'lg'} props.size - 스피너 크기
 * @param {boolean} props.fullScreen - 전체 화면 모드 여부
 * @param {string} props.className - 추가 CSS 클래스
 */
function LoadingSpinner({ 
  message = '로딩 중...', 
  size = 'md',
  fullScreen = false,
  className = '',
}) {
  const containerClasses = [
    styles.container,
    fullScreen && styles.fullScreen,
    className,
  ].filter(Boolean).join(' ');

  const spinnerClasses = [
    styles.spinner,
    styles[`size${size.charAt(0).toUpperCase() + size.slice(1)}`],
  ].filter(Boolean).join(' ');

  return (
    <div className={containerClasses} role="status" aria-label={message}>
      <div className={spinnerClasses}>
        <div className={styles.ring}></div>
        <div className={styles.ring}></div>
        <div className={styles.ring}></div>
        <div className={styles.core}></div>
      </div>
      {message && <p className={styles.message}>{message}</p>}
    </div>
  );
}

export default LoadingSpinner;





