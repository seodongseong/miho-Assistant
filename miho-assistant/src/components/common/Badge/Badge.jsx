import styles from './Badge.module.css';

/**
 * Badge 컴포넌트
 * 상태, 카테고리, 태그 등을 표시하는 뱃지
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - 뱃지 내용
 * @param {'default'|'primary'|'secondary'|'success'|'warning'|'danger'|'info'} props.variant - 색상 변형
 * @param {'sm'|'md'|'lg'} props.size - 크기
 * @param {boolean} props.dot - 점 표시 여부
 * @param {boolean} props.outline - 아웃라인 스타일
 * @param {boolean} props.pill - 둥근 모서리
 * @param {React.ReactNode} props.icon - 아이콘
 * @param {string} props.className - 추가 CSS 클래스
 */
function Badge({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  outline = false,
  pill = true,
  icon,
  className = '',
}) {
  const badgeClasses = [
    styles.badge,
    styles[`variant${capitalize(variant)}`],
    styles[`size${capitalize(size)}`],
    outline && styles.outline,
    pill && styles.pill,
    dot && styles.withDot,
    className,
  ].filter(Boolean).join(' ');

  return (
    <span className={badgeClasses}>
      {dot && <span className={styles.dot} />}
      {icon && <span className={styles.icon}>{icon}</span>}
      {children}
    </span>
  );
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default Badge;
