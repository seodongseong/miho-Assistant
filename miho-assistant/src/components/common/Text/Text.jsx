import styles from './Text.module.css';

/**
 * Text 컴포넌트
 * 일관된 타이포그래피를 위한 텍스트 컴포넌트
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - 텍스트 내용
 * @param {'h1'|'h2'|'h3'|'h4'|'body'|'small'|'caption'} props.variant - 텍스트 변형
 * @param {'primary'|'secondary'|'muted'|'accent'|'success'|'warning'|'danger'} props.color - 색상
 * @param {'regular'|'medium'|'semibold'|'bold'} props.weight - 굵기
 * @param {'left'|'center'|'right'} props.align - 정렬
 * @param {boolean} props.truncate - 말줄임 처리
 * @param {number} props.lineClamp - 라인 수 제한
 * @param {boolean} props.gradient - 그라데이션 효과
 * @param {string} props.as - 렌더링할 HTML 요소
 * @param {string} props.className - 추가 CSS 클래스
 */
function Text({
  children,
  variant = 'body',
  color = 'primary',
  weight,
  align,
  truncate = false,
  lineClamp,
  gradient = false,
  as,
  className = '',
  ...restProps
}) {
  // 기본 HTML 태그 결정
  const defaultTags = {
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    h4: 'h4',
    body: 'p',
    small: 'span',
    caption: 'span',
  };

  const Component = as || defaultTags[variant] || 'span';

  const textClasses = [
    styles.text,
    styles[`variant${capitalize(variant)}`],
    styles[`color${capitalize(color)}`],
    weight && styles[`weight${capitalize(weight)}`],
    align && styles[`align${capitalize(align)}`],
    truncate && styles.truncate,
    lineClamp && styles.lineClamp,
    gradient && styles.gradient,
    className,
  ].filter(Boolean).join(' ');

  const style = lineClamp ? { '--line-clamp': lineClamp } : undefined;

  return (
    <Component className={textClasses} style={style} {...restProps}>
      {children}
    </Component>
  );
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default Text;





