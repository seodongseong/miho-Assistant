import './SectionHeader.css';

/**
 * SectionHeader 컴포넌트
 * 각 섹션의 제목과 부제목을 표시하는 재사용 가능한 헤더
 * 
 * @param {Object} props
 * @param {string} props.badge - 상단 배지 텍스트 (선택)
 * @param {string} props.title - 섹션 제목
 * @param {string} props.subtitle - 섹션 부제목 (선택)
 * @param {string} props.align - 정렬 ('left' | 'center' | 'right')
 * @param {boolean} props.gradient - 제목 그라데이션 효과 여부
 */
function SectionHeader({ 
  badge, 
  title, 
  subtitle, 
  align = 'center',
  gradient = false 
}) {
  return (
    <header className={`section-header section-header--${align}`}>
      {badge && (
        <span className="section-badge">{badge}</span>
      )}
      <h2 className={`section-title ${gradient ? 'text-gradient' : ''}`}>
        {title}
      </h2>
      {subtitle && (
        <p className="section-subtitle">{subtitle}</p>
      )}
    </header>
  );
}

export default SectionHeader;





