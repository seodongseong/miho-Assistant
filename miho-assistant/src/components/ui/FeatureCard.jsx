import './FeatureCard.css';

/**
 * FeatureCard 컴포넌트
 * 기능 소개를 위한 카드 UI
 * 
 * @param {Object} props
 * @param {string} props.icon - 아이콘 (이모지 또는 아이콘 컴포넌트)
 * @param {string} props.title - 기능 제목
 * @param {string} props.description - 기능 설명
 * @param {string} props.variant - 카드 스타일 ('default' | 'highlighted' | 'compact')
 * @param {number} props.animationDelay - 애니메이션 지연 시간 (초)
 */
function FeatureCard({ 
  icon, 
  title, 
  description, 
  variant = 'default',
  animationDelay = 0 
}) {
  return (
    <article 
      className={`feature-card feature-card--${variant} glass-effect`}
      style={{ animationDelay: `${animationDelay}s` }}
    >
      <div className="feature-card__icon-wrapper">
        <span className="feature-card__icon">{icon}</span>
      </div>
      <h3 className="feature-card__title">{title}</h3>
      <p className="feature-card__description">{description}</p>
    </article>
  );
}

export default FeatureCard;





