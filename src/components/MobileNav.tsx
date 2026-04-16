import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const TABS = [
  { label: 'Market', path: '/', icon: '📊' },
  { label: 'Trade', path: '/coin/bitcoin', icon: '💹' },
  { label: 'Portfolio', path: '/portfolio', icon: '💼' },
  { label: 'Analytics', path: '/analytics', icon: '📈' },
  { label: 'More', path: '/news', icon: '☰' },
];

const MobileNav: React.FC = () => {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 200,
        display: 'flex',
        background: `${colors.bgSecondary}f8`,
        borderTop: `1px solid ${colors.border}`,
        backdropFilter: 'blur(20px)',
        paddingBottom: 'env(safe-area-inset-bottom,12px)',
      }}
    >
      {TABS.map((t) => {
        const active = pathname === t.path;

        return (
          <button
            key={t.path}
            onClick={() => navigate(t.path)}
            style={{
              flex: 1,
              padding: '10px 4px 8px',
              background: 'transparent',
              border: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            <span
              style={{
                fontSize: 20,
                filter: active ? 'none' : 'grayscale(70%)',
                opacity: active ? 1 : 0.5,
                transform: active ? 'scale(1.15)' : 'scale(1)',
                transition: 'all 0.2s',
              }}
            >
              {t.icon}
            </span>

            <span
              style={{
                fontSize: 9,
                fontWeight: active ? 800 : 500,
                color: active
                  ? colors.accentBlue
                  : colors.textMuted,
                transition: 'color 0.2s',
              }}
            >
              {t.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

export default MobileNav;