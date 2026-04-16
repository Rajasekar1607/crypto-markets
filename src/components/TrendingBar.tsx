import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import type { LiveCoin } from '../hooks/useLivePrice';

// ─── Props ─────────────────────────────────────────────

interface Props {
  liveCoins: LiveCoin[];
}

// ─── Component ─────────────────────────────────────────

const TrendingBar: React.FC<Props> = ({ liveCoins }) => {
  const { colors } = useTheme();
  const navigate = useNavigate();

  // ─── Sort by biggest movers ──────────────────────────

  const sorted = [...liveCoins].sort(
    (a, b) => Math.abs(b.change24h) - Math.abs(a.change24h)
  );

  return (
    <div
      style={{
        background: colors.bgSecondary,
        borderBottom: `1px solid ${colors.border}`,
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        overflowX: 'auto',
        height: 44,
        scrollbarWidth: 'none',
      }}
    >
      {/* ─── Label ────────────────────────────────────── */}

      <span
        style={{
          fontSize: 10,
          fontWeight: 800,
          color: colors.textMuted,
          textTransform: 'uppercase',
          letterSpacing: '0.8px',
          flexShrink: 0,
          marginRight: 8,
        }}
      >
        🔥 Trending
      </span>

      {/* ─── Coins ────────────────────────────────────── */}

      {sorted.map((coin) => {
        const isPos = coin.change24h >= 0;

        return (
          <button
            key={coin.id}
            onClick={() => navigate(`/coin/${coin.id}`)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              background: isPos
                ? 'rgba(0,212,170,0.07)'
                : 'rgba(255,77,106,0.07)',
              border: `1px solid ${
                isPos
                  ? 'rgba(0,212,170,0.15)'
                  : 'rgba(255,77,106,0.15)'
              }`,
              borderRadius: 20,
              cursor: 'pointer',
              flexShrink: 0,
              fontFamily: 'Inter, sans-serif',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
            }}
          >
            {/* Icon */}
            <span
              style={{
                color: coin.color,
                fontWeight: 800,
                fontSize: 12,
              }}
            >
              {coin.icon}
            </span>

            {/* Symbol */}
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: colors.textPrimary,
              }}
            >
              {coin.symbol}
            </span>

            {/* Change */}
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: isPos ? '#00d4aa' : '#ff4d6a',
                fontFamily: 'JetBrains Mono, monospace',
              }}
            >
              {isPos ? '+' : ''}
              {coin.change24h.toFixed(2)}%
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default TrendingBar;