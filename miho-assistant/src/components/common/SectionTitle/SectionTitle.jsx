import styles from './SectionTitle.module.css';

/**
 * SectionTitle 컴포넌트
 * 섹션 헤더에 사용되는 제목 컴포넌트
 * 
 * @param {Object} props
 * @param {string} props.badge - 상단 뱃지 텍스트
 * @param {string} props.title - 메인 제목
 * @param {string} props.subtitle - 부제목/설명
 * @param {'left'|'center'|'right'} props.align - 정렬 방향
 * @param {'sm'|'md'|'lg'} props.size - 크기 변형
 * @param {boolean} props.gradient - 제목 그라데이션 효과
 * @param {string} props.className - 추가 CSS 클래스
 */
function SectionTitle({
  badge,
  title,
  subtitle,
  align = 'center',
  size = 'md',
  gradient = false,
  className = '',
}) {
  const containerClasses = [
    styles.container,
    styles[`align${capitalize(align)}`],
    styles[`size${capitalize(size)}`],
    className,
  ].filter(Boolean).join(' ');

  const titleClasses = [
    styles.title,
    gradient && styles.gradient,
  ].filter(Boolean).join(' ');

  return (
    <div className={containerClasses}>
      {badge && (
        <span className={styles.badge}>{badge}</span>
      )}
      
      {title && (
        <h2 className={titleClasses}>{title}</h2>
      )}
      
      {subtitle && (
        <p className={styles.subtitle}>{subtitle}</p>
      )}
    </div>
  );
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default SectionTitle;
