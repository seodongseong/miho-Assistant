import { Link } from 'react-router-dom';
import { useAuth } from '@contexts/AuthContext';
import { ROUTES } from '@constants';
import '@styles/Home.css';

/**
 * Home 페이지 (랜딩 페이지)
 * Hero/Features/Tech Stack/Roadmap/CTA/Footer 구조로 서비스를 소개
 */
function Home() {
  const { isAuthenticated } = useAuth();

  // 주요 기능 데이터
  const featureList = [
    {
      icon: '🔐',
      title: '안전한 인증',
      description: 'Spring Security + JWT 기반의 안전한 인증 시스템으로 회원 정보를 보호합니다.',
      color: 'purple'
    },
    {
      icon: '📊',
      title: '대시보드',
      description: '직관적인 대시보드에서 모든 정보를 한눈에 확인하고 관리할 수 있습니다.',
      color: 'blue'
    },
    {
      icon: '👥',
      title: '관리자 콘솔',
      description: '관리자 전용 페이지에서 회원을 효율적으로 관리하고 모니터링합니다.',
      color: 'cyan'
    },
    {
      icon: '💻',
      title: '데스크탑 앱',
      description: '곧 출시될 Electron 기반 데스크탑 앱으로 더 편리하게 사용하세요.',
      color: 'pink'
    }
  ];

  // 기술 스택 데이터
  const techStackList = [
    { icon: '⚛️', name: 'React', category: 'Frontend' },
    { icon: '⚡', name: 'Vite', category: 'Build' },
    { icon: '🍃', name: 'Spring Boot', category: 'Backend' },
    { icon: '🔐', name: 'Spring Security', category: 'Auth' },
    { icon: '🐬', name: 'MySQL', category: 'Database' },
    { icon: '🔷', name: 'JPA', category: 'ORM' },
  ];

  // 로드맵 데이터
  const roadmapItems = [
    {
      phase: '01',
      title: '프론트 뼈대',
      description: 'React + Vite 프로젝트 구조 설정',
      status: 'completed'
    },
    {
      phase: '02',
      title: '회원 시스템 UI',
      description: '회원가입, 로그인, 대시보드 UI',
      status: 'completed'
    },
    {
      phase: '03',
      title: '백엔드 구축',
      description: 'Spring Boot REST API 서버',
      status: 'in-progress'
    },
    {
      phase: '04',
      title: 'API 연동',
      description: '프론트-백엔드 연결',
      status: 'upcoming'
    },
    {
      phase: '05',
      title: '관리자 기능',
      description: '회원 관리 및 통계',
      status: 'upcoming'
    },
    {
      phase: '06',
      title: '배포',
      description: 'Vercel + Render 배포',
      status: 'upcoming'
    },
  ];

  // Footer 링크 데이터
  const footerLinks = {
    product: [
      { name: '기능', href: '#features' },
      { name: '기술 스택', href: '#tech' },
      { name: '로드맵', href: '#roadmap' },
    ],
    resources: [
      { name: 'GitHub', href: 'https://github.com', external: true },
      { name: '문서', href: '#' },
      { name: 'API 레퍼런스', href: '#' },
    ],
    legal: [
      { name: '이용약관', href: '#' },
      { name: '개인정보처리방침', href: '#' },
    ]
  };

  return (
    <div className="home-page">
      {/* ========== Hero Section ========== */}
      <section className="hero-section">
        <div className="hero-bg">
          <div className="hero-gradient hero-gradient--1"></div>
          <div className="hero-gradient hero-gradient--2"></div>
          <div className="hero-grid"></div>
        </div>
        
        <div className="hero-container">
          <div className="hero-content">
            <div className="hero-badge">
              <span className="hero-badge__dot"></span>
              <span>풀스택 웹 프로젝트</span>
            </div>
            
            <h1 className="hero-title">
              당신의 일상을 돕는
              <span className="hero-title__gradient"> Miho Assistant</span>
            </h1>
            
            <p className="hero-description">
              React와 Spring Boot로 구현된 풀스택 웹 애플리케이션.
              <br />
              회원 시스템, 관리자 콘솔, 데스크탑 앱까지 제공합니다.
            </p>
            
            <div className="hero-actions">
              {isAuthenticated ? (
                <Link to={ROUTES.DASHBOARD} className="hero-btn hero-btn--primary">
                  <span>대시보드로 이동</span>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M4 10H16M16 10L11 5M16 10L11 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </Link>
              ) : (
                <>
                  <Link to={ROUTES.SIGNUP} className="hero-btn hero-btn--primary">
                    <span>무료로 시작하기</span>
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path d="M4 10H16M16 10L11 5M16 10L11 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </Link>
                  <Link to={ROUTES.LOGIN} className="hero-btn hero-btn--secondary">
                    로그인
                  </Link>
                </>
              )}
            </div>
            
            <div className="hero-stats">
              <div className="hero-stat">
                <span className="hero-stat__value">6</span>
                <span className="hero-stat__label">개발 단계</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat__value">6+</span>
                <span className="hero-stat__label">기술 스택</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat__value">∞</span>
                <span className="hero-stat__label">가능성</span>
              </div>
            </div>
          </div>
          
          <div className="hero-visual">
            <div className="hero-card">
              <div className="hero-card__header">
                <div className="hero-card__dots">
                  <span className="dot dot--red"></span>
                  <span className="dot dot--yellow"></span>
                  <span className="dot dot--green"></span>
                </div>
                <span className="hero-card__title">MihoAssistant.jsx</span>
              </div>
              <div className="hero-card__body">
                <pre className="hero-code">
                  <code>
                    <span className="code-keyword">import</span> {"{ useAuth }"} <span className="code-keyword">from</span> <span className="code-string">'./auth'</span>;{"\n"}
                    {"\n"}
                    <span className="code-keyword">function</span> <span className="code-function">App</span>() {"{"}{"\n"}
                    {"  "}<span className="code-keyword">const</span> {"{ user }"} = <span className="code-function">useAuth</span>();{"\n"}
                    {"\n"}
                    {"  "}<span className="code-keyword">return</span> ({"\n"}
                    {"    "}<span className="code-tag">&lt;Dashboard</span>{"\n"}
                    {"      "}<span className="code-attr">user</span>=<span className="code-bracket">{"{"}user{"}"}</span>{"\n"}
                    {"      "}<span className="code-attr">theme</span>=<span className="code-string">"dark"</span>{"\n"}
                    {"    "}<span className="code-tag">/&gt;</span>{"\n"}
                    {"  "});{"\n"}
                    {"}"}
                  </code>
                </pre>
              </div>
            </div>
            
            <div className="hero-floating">
              <div className="hero-floating__item hero-floating__item--1">⚛️</div>
              <div className="hero-floating__item hero-floating__item--2">🍃</div>
              <div className="hero-floating__item hero-floating__item--3">🚀</div>
            </div>
          </div>
        </div>
        
        <div className="hero-scroll">
          <div className="hero-scroll__mouse">
            <div className="hero-scroll__wheel"></div>
          </div>
          <span>스크롤</span>
        </div>
      </section>

      {/* ========== Features Section ========== */}
      <section className="features-section" id="features">
        <div className="section-container">
          <div className="section-header">
            <span className="section-badge">✨ Features</span>
            <h2 className="section-title">주요 기능</h2>
            <p className="section-desc">Miho Assistant가 제공하는 핵심 기능들</p>
          </div>
          
          <div className="features-grid">
            {featureList.map((feature, index) => (
              <div 
                key={feature.title} 
                className={`feature-card feature-card--${feature.color}`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="feature-card__icon">{feature.icon}</div>
                <h3 className="feature-card__title">{feature.title}</h3>
                <p className="feature-card__desc">{feature.description}</p>
                <div className="feature-card__glow"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== Tech Stack Section ========== */}
      <section className="tech-section" id="tech">
        <div className="section-container">
          <div className="section-header">
            <span className="section-badge">🛠️ Tech Stack</span>
            <h2 className="section-title">기술 스택</h2>
            <p className="section-desc">검증된 기술로 안정적인 서비스를 구축합니다</p>
          </div>
          
          <div className="tech-grid">
            {techStackList.map((tech) => (
              <div key={tech.name} className="tech-card">
                <span className="tech-card__icon">{tech.icon}</span>
                <span className="tech-card__name">{tech.name}</span>
                <span className="tech-card__category">{tech.category}</span>
              </div>
            ))}
          </div>

          <div className="architecture-box">
            <h3 className="architecture-box__title">📐 아키텍처</h3>
            <div className="architecture-flow">
              <div className="arch-item arch-item--frontend">
                <span className="arch-item__icon">⚛️</span>
                <span className="arch-item__name">React</span>
                <span className="arch-item__label">Frontend</span>
              </div>
              <div className="arch-arrow">
                <svg width="40" height="20" viewBox="0 0 40 20">
                  <path d="M0 10H35M35 10L25 4M35 10L25 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="arch-item arch-item--backend">
                <span className="arch-item__icon">🍃</span>
                <span className="arch-item__name">Spring Boot</span>
                <span className="arch-item__label">Backend</span>
              </div>
              <div className="arch-arrow">
                <svg width="40" height="20" viewBox="0 0 40 20">
                  <path d="M0 10H35M35 10L25 4M35 10L25 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="arch-item arch-item--database">
                <span className="arch-item__icon">🐬</span>
                <span className="arch-item__name">MySQL</span>
                <span className="arch-item__label">Database</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== Roadmap Section ========== */}
      <section className="roadmap-section" id="roadmap">
        <div className="section-container">
          <div className="section-header">
            <span className="section-badge">🗺️ Roadmap</span>
            <h2 className="section-title">개발 로드맵</h2>
            <p className="section-desc">Miho Assistant의 개발 여정</p>
          </div>
          
          <div className="roadmap-timeline">
            {roadmapItems.map((item, index) => (
              <div 
                key={item.phase} 
                className={`roadmap-item roadmap-item--${item.status}`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="roadmap-item__marker">
                  {item.status === 'completed' && '✓'}
                  {item.status === 'in-progress' && '●'}
                  {item.status === 'upcoming' && '○'}
                </div>
                <div className="roadmap-item__content">
                  <span className="roadmap-item__phase">Phase {item.phase}</span>
                  <h4 className="roadmap-item__title">{item.title}</h4>
                  <p className="roadmap-item__desc">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== CTA Section ========== */}
      <section className="cta-section">
        <div className="cta-container">
          <div className="cta-bg">
            <div className="cta-glow cta-glow--1"></div>
            <div className="cta-glow cta-glow--2"></div>
          </div>
          
          <div className="cta-content">
            <span className="cta-badge">🚀 Get Started</span>
            <h2 className="cta-title">지금 바로 시작하세요</h2>
            <p className="cta-desc">
              무료로 가입하고 Miho Assistant의 모든 기능을 경험해보세요.
            </p>
            <div className="cta-actions">
              {isAuthenticated ? (
                <Link to={ROUTES.DASHBOARD} className="cta-btn cta-btn--primary">
                  대시보드 바로가기
                </Link>
              ) : (
                <>
                  <Link to={ROUTES.SIGNUP} className="cta-btn cta-btn--primary">
                    무료 회원가입
                  </Link>
                  <a 
                    href="https://github.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="cta-btn cta-btn--ghost"
                  >
                    GitHub →
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ========== Footer ========== */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-main">
            <div className="footer-brand">
              <div className="footer-logo">
                <span className="footer-logo__icon">🌸</span>
                <span className="footer-logo__text">Miho Assistant</span>
              </div>
              <p className="footer-tagline">
                당신의 일상을 돕는 풀스택 웹 애플리케이션
              </p>
              <div className="footer-social">
                <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="footer-social__link">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                  </svg>
                </a>
              </div>
            </div>
            
            <div className="footer-links">
              <div className="footer-links__group">
                <h4 className="footer-links__title">제품</h4>
                <ul className="footer-links__list">
                  {footerLinks.product.map((link) => (
                    <li key={link.name}>
                      <a href={link.href}>{link.name}</a>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="footer-links__group">
                <h4 className="footer-links__title">리소스</h4>
                <ul className="footer-links__list">
                  {footerLinks.resources.map((link) => (
                    <li key={link.name}>
                      <a 
                        href={link.href}
                        {...(link.external && { target: '_blank', rel: 'noopener noreferrer' })}
                      >
                        {link.name}
                        {link.external && ' ↗'}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="footer-links__group">
                <h4 className="footer-links__title">법적 고지</h4>
                <ul className="footer-links__list">
                  {footerLinks.legal.map((link) => (
                    <li key={link.name}>
                      <a href={link.href}>{link.name}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          
          <div className="footer-bottom">
            <p className="footer-copyright">
              © {new Date().getFullYear()} Miho Assistant. All rights reserved.
            </p>
            <p className="footer-credit">
              Built with ❤️ using React & Spring Boot
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
