import './RoadmapTimeline.css';

/**
 * RoadmapTimeline 컴포넌트
 * 개발 로드맵을 타임라인 형태로 표시
 * 
 * @param {Object} props
 * @param {Array} props.items - 로드맵 아이템 배열
 * @param {string} props.items[].phase - 단계 이름
 * @param {string} props.items[].title - 단계 제목
 * @param {string} props.items[].description - 단계 설명
 * @param {Array} props.items[].tasks - 작업 목록
 * @param {string} props.items[].status - 상태 ('completed' | 'in-progress' | 'upcoming')
 */
function RoadmapTimeline({ items }) {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return '✓';
      case 'in-progress':
        return '◉';
      case 'upcoming':
      default:
        return '○';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'completed':
        return '완료';
      case 'in-progress':
        return '진행 중';
      case 'upcoming':
      default:
        return '예정';
    }
  };

  return (
    <div className="roadmap-timeline">
      {items.map((item, index) => (
        <article 
          key={item.phase} 
          className={`roadmap-item roadmap-item--${item.status}`}
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          {/* Timeline connector */}
          <div className="roadmap-item__connector">
            <span className="roadmap-item__node">
              {getStatusIcon(item.status)}
            </span>
            {index < items.length - 1 && (
              <span className="roadmap-item__line"></span>
            )}
          </div>

          {/* Content */}
          <div className="roadmap-item__content glass-effect">
            <div className="roadmap-item__header">
              <span className="roadmap-item__phase">{item.phase}</span>
              <span className={`roadmap-item__status-badge status--${item.status}`}>
                {getStatusLabel(item.status)}
              </span>
            </div>
            
            <h3 className="roadmap-item__title">{item.title}</h3>
            <p className="roadmap-item__description">{item.description}</p>
            
            {item.tasks && item.tasks.length > 0 && (
              <ul className="roadmap-item__tasks">
                {item.tasks.map((task, taskIndex) => (
                  <li key={taskIndex} className="roadmap-item__task">
                    {task}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

export default RoadmapTimeline;





