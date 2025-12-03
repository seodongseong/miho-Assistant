import styles from './Divider.module.css';

/**
 * Divider 컴포넌트
 * 구분선 또는 공간을 만드는 컴포넌트
 * 
 * @param {Object} props
 * @param {'horizontal'|'vertical'} props.orientation - 방향
 * @param {'sm'|'md'|'lg'|'xl'} props.spacing - 상하/좌우 여백
 * @param {'solid'|'dashed'|'dotted'|'gradient'} props.variant - 스타일
 * @param {string} props.label - 중앙 라벨 (horizontal만)
 * @param {string} props.className - 추가 CSS 클래스
 */
function Divider({
  orientation = 'horizontal',
  spacing = 'md',
  variant = 'solid',
  label,
  className = '',
}) {
  const dividerClasses = [
    styles.divider,
    styles[orientation],
    styles[`spacing${capitalize(spacing)}`],
    styles[`variant${capitalize(variant)}`],
    label && styles.withLabel,
    className,
  ].filter(Boolean).join(' ');

  if (label && orientation === 'horizontal') {
    return (
      <div className={dividerClasses}>
        <span className={styles.line} />
        <span className={styles.label}>{label}</span>
        <span className={styles.line} />
      </div>
    );
  }

  return <div className={dividerClasses} role="separator" />;
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default Divider;





