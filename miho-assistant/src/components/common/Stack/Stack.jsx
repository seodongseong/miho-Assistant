import styles from './Stack.module.css';

/**
 * Stack 컴포넌트
 * Flexbox 기반의 수직/수평 레이아웃 컴포넌트
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - 스택 내부 요소들
 * @param {'row'|'column'} props.direction - 배치 방향
 * @param {'start'|'center'|'end'|'between'|'around'|'evenly'} props.justify - 주축 정렬
 * @param {'start'|'center'|'end'|'stretch'|'baseline'} props.align - 교차축 정렬
 * @param {'none'|'xs'|'sm'|'md'|'lg'|'xl'|'2xl'} props.gap - 요소 간 간격
 * @param {boolean} props.wrap - 줄바꿈 허용
 * @param {boolean} props.inline - inline-flex 사용
 * @param {boolean} props.fullWidth - 전체 너비
 * @param {boolean} props.fullHeight - 전체 높이
 * @param {string} props.as - 렌더링할 HTML 요소
 * @param {string} props.className - 추가 CSS 클래스
 */
function Stack({
  children,
  direction = 'column',
  justify = 'start',
  align = 'stretch',
  gap = 'md',
  wrap = false,
  inline = false,
  fullWidth = false,
  fullHeight = false,
  as: Component = 'div',
  className = '',
  ...restProps
}) {
  const stackClasses = [
    styles.stack,
    styles[`direction${capitalize(direction)}`],
    styles[`justify${capitalize(justify)}`],
    styles[`align${capitalize(align)}`],
    styles[`gap${capitalize(gap)}`],
    wrap && styles.wrap,
    inline && styles.inline,
    fullWidth && styles.fullWidth,
    fullHeight && styles.fullHeight,
    className,
  ].filter(Boolean).join(' ');

  return (
    <Component className={stackClasses} {...restProps}>
      {children}
    </Component>
  );
}

/**
 * HStack - 수평 스택 (단축 컴포넌트)
 */
export function HStack(props) {
  return <Stack direction="row" align="center" {...props} />;
}

/**
 * VStack - 수직 스택 (단축 컴포넌트)
 */
export function VStack(props) {
  return <Stack direction="column" {...props} />;
}

// Stack에도 참조 추가
Stack.Horizontal = HStack;
Stack.Vertical = VStack;

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default Stack;
