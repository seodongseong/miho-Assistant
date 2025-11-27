import styles from './Container.module.css';

/**
 * Container 컴포넌트
 * 콘텐츠를 중앙 정렬하고 최대 너비를 제한하는 레이아웃 컴포넌트
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - 컨테이너 내부 콘텐츠
 * @param {'sm'|'md'|'lg'|'xl'|'full'} props.size - 최대 너비
 * @param {'none'|'sm'|'md'|'lg'} props.paddingX - 좌우 패딩
 * @param {'none'|'sm'|'md'|'lg'|'xl'} props.paddingY - 상하 패딩
 * @param {boolean} props.centered - 텍스트 중앙 정렬
 * @param {string} props.as - 렌더링할 HTML 요소
 * @param {string} props.className - 추가 CSS 클래스
 */
function Container({
  children,
  size = 'lg',
  paddingX = 'md',
  paddingY = 'none',
  centered = false,
  as: Component = 'div',
  className = '',
  ...restProps
}) {
  const containerClasses = [
    styles.container,
    styles[`size${capitalize(size)}`],
    styles[`paddingX${capitalize(paddingX)}`],
    styles[`paddingY${capitalize(paddingY)}`],
    centered && styles.centered,
    className,
  ].filter(Boolean).join(' ');

  return (
    <Component className={containerClasses} {...restProps}>
      {children}
    </Component>
  );
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default Container;
