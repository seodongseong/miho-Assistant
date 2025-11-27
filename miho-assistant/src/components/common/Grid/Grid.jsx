import styles from './Grid.module.css';

/**
 * Grid 컴포넌트
 * CSS Grid 기반의 레이아웃 컴포넌트
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - 그리드 내부 요소들
 * @param {1|2|3|4|5|6|12} props.cols - 기본 컬럼 수
 * @param {Object} props.responsive - 반응형 컬럼 설정 { sm, md, lg, xl }
 * @param {'none'|'xs'|'sm'|'md'|'lg'|'xl'} props.gap - 요소 간 간격
 * @param {'start'|'center'|'end'|'stretch'} props.align - 세로 정렬
 * @param {string} props.as - 렌더링할 HTML 요소
 * @param {string} props.className - 추가 CSS 클래스
 */
function Grid({
  children,
  cols = 1,
  responsive = {},
  gap = 'md',
  align = 'stretch',
  as: Component = 'div',
  className = '',
  ...restProps
}) {
  const { sm, md, lg, xl } = responsive;

  const gridClasses = [
    styles.grid,
    styles[`cols${cols}`],
    sm && styles[`colsSm${sm}`],
    md && styles[`colsMd${md}`],
    lg && styles[`colsLg${lg}`],
    xl && styles[`colsXl${xl}`],
    styles[`gap${capitalize(gap)}`],
    styles[`align${capitalize(align)}`],
    className,
  ].filter(Boolean).join(' ');

  return (
    <Component className={gridClasses} {...restProps}>
      {children}
    </Component>
  );
}

/**
 * GridItem - 그리드 아이템 (span 지정 가능)
 */
export function GridItem({ 
  children, 
  span = 1, 
  className = '',
  ...restProps 
}) {
  const itemClasses = [
    styles.item,
    styles[`span${span}`],
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={itemClasses} {...restProps}>
      {children}
    </div>
  );
}

// Grid에도 참조 추가
Grid.Item = GridItem;

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default Grid;
