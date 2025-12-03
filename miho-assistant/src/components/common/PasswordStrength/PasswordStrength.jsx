import { useMemo } from 'react';
import styles from './PasswordStrength.module.css';
import { calculatePasswordStrength } from '../../../utils/validators';

/**
 * PasswordStrength 컴포넌트
 * 비밀번호 강도를 시각적으로 표시하는 컴포넌트
 * 
 * @param {Object} props
 * @param {string} props.password - 검사할 비밀번호
 * @param {boolean} props.showLabel - 강도 라벨 표시 여부
 * @param {boolean} props.showRequirements - 요구사항 목록 표시 여부
 */
function PasswordStrength({ 
  password, 
  showLabel = true,
  showRequirements = true 
}) {
  const strength = useMemo(() => calculatePasswordStrength(password), [password]);

  // 비밀번호 요구사항 체크
  const requirements = useMemo(() => [
    { label: '8자 이상', met: password?.length >= 8 },
    { label: '소문자 포함', met: /[a-z]/.test(password || '') },
    { label: '대문자 포함', met: /[A-Z]/.test(password || '') },
    { label: '숫자 포함', met: /[0-9]/.test(password || '') },
  ], [password]);

  if (!password) return null;

  // 강도 바 개수 (최대 4개)
  const strengthLevel = Math.min(Math.ceil(strength.score / 2), 4);

  return (
    <div className={styles.container}>
      {/* 강도 바 */}
      <div className={styles.strengthBars}>
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={`${styles.bar} ${level <= strengthLevel ? styles.barActive : ''}`}
            style={{
              backgroundColor: level <= strengthLevel ? strength.color : undefined,
            }}
          />
        ))}
      </div>

      {/* 강도 라벨 */}
      {showLabel && strength.label && (
        <span 
          className={styles.label}
          style={{ color: strength.color }}
        >
          {strength.label}
        </span>
      )}

      {/* 요구사항 목록 */}
      {showRequirements && (
        <ul className={styles.requirements}>
          {requirements.map((req) => (
            <li 
              key={req.label}
              className={`${styles.requirement} ${req.met ? styles.requirementMet : ''}`}
            >
              <span className={styles.requirementIcon}>
                {req.met ? '✓' : '○'}
              </span>
              {req.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default PasswordStrength;





