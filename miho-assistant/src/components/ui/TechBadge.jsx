import './TechBadge.css';

/**
 * TechBadge 컴포넌트
 * 기술 스택을 표시하는 배지 UI
 * 
 * @param {Object} props
 * @param {string} props.icon - 기술 아이콘 (이모지)
 * @param {string} props.name - 기술 이름
 * @param {string} props.category - 카테고리 ('frontend' | 'backend' | 'database' | 'tool')
 * @param {string} props.description - 기술 설명 (선택)
 */
function TechBadge({ icon, name, category = 'tool', description }) {
  return (
    <div className={`tech-badge tech-badge--${category}`}>
      <span className="tech-badge__icon">{icon}</span>
      <div className="tech-badge__content">
        <span className="tech-badge__name">{name}</span>
        {description && (
          <span className="tech-badge__description">{description}</span>
        )}
      </div>
    </div>
  );
}

export default TechBadge;





