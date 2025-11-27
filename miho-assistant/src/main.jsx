import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

// Global Styles
import './styles/globals.css';

/**
 * 애플리케이션 진입점
 * React 앱을 DOM에 마운트하고 StrictMode로 래핑
 */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
