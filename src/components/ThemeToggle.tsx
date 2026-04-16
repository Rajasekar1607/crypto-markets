import React from 'react';
import { useTheme } from '../context/ThemeContext';

// ─── Component ──────────────────────────────────────────

const ThemeToggle: React.FC = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      title={`Switch to ${
        isDark ? 'light' : 'dark'
      } mode`}
      style={{
        background: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 8,
        padding: '7px 10px',
        cursor: 'pointer',
        fontSize: 16,
        lineHeight: 1,
        transition: 'all 0.2s',
      }}
    >
      {isDark ? '☀️' : '🌙'}
    </button>
  );
};

export default ThemeToggle;