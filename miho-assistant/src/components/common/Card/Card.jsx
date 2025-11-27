import { forwardRef } from 'react';
import styles from './Card.module.css';

/**
 * Card 컴포넌트
 * 다양한 콘텐츠를 담는 카드 컨테이너
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - 카드 내부 콘텐츠
 * @param {'default'|'elevated'|'outlined'|'glass'} props.variant - 카드 스타일
 * @param {'none'|'sm'|'md'|'lg'|'xl'} props.padding - 내부 패딩
 * @param {boolean} props.hoverable - 호버 효과 여부
 * @param {boolean} props.clickable - 클릭 가능 스타일
 * @param {string} props.className - 추가 CSS 클래스
 * @param {function} props.onClick - 클릭 핸들러
 */
const Card = forwardRef(function Card({
  children,
  variant = 'default',
  padding = 'md',
  hoverable = false,
  clickable = false,
  className = '',
  onClick,
  ...restProps
}, ref) {
  
  const cardClasses = [
    styles.card,
    styles[`variant${capitalize(variant)}`],
    styles[`padding${capitalize(padding)}`],
    hoverable && styles.hoverable,
    clickable && styles.clickable,
    className,
  ].filter(Boolean).join(' ');

  const Component = clickable ? 'button' : 'div';

  return (
    <Component
      ref={ref}
      className={cardClasses}
      onClick={onClick}
      {...restProps}
    >
      {children}
    </Component>
  );
});

/**
 * Card.Header - 카드 헤더 영역
 */
Card.Header = function CardHeader({ children, className = '' }) {
  return (
    <div className={`${styles.header} ${className}`}>
      {children}
    </div>
  );
};

/**
 * Card.Body - 카드 본문 영역
 */
Card.Body = function CardBody({ children, className = '' }) {
  return (
    <div className={`${styles.body} ${className}`}>
      {children}
    </div>
  );
};

/**
 * Card.Footer - 카드 푸터 영역
 */
Card.Footer = function CardFooter({ children, className = '' }) {
  return (
    <div className={`${styles.footer} ${className}`}>
      {children}
    </div>
  );
};

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default Card;
