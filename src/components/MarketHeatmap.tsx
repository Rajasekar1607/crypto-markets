import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import type { LiveCoin } from '../hooks/useLivePrice';

// ─── Props ─────────────────────────────────────────────

interface Props {
  liveCoins: LiveCoin[];
}

// ─── Helpers ───────────────────────────────────────────

const getHeatColor = (change: number): string => {
  if (change >= 5) return 'rgba(0,212,170,0.35)';
  if (change >= 2) return 'rgba(0,212,170,0.22)';
  if (change >= 0) return 'rgba(0,212,170,0.10)';
  if (change >= -2) return 'rgba(255,77,106,0.10)';
  if (change >= -5) return 'rgba(255,77,106,0.22)';
  return 'rgba(255,77,106,0.35)';
};

const getBorderColor = (change: number): string => {
  if (change >= 0) {
    return `rgba(0,212,170,${Math.min(0.5, Math.abs(change) * 0.1)})`;
  }
  return `rgba(255,77,106,${Math.min(0.5, Math.abs(change) * 0.1)})`;
};

// ─── Component ─────────────────────────────────────────

const MarketHeatmap: React.FC<Props> = ({ liveCoins }) => {
  const { colors } = useTheme();
  const navigate = useNavigate();

  // ─── Max Market Cap ──────────────────────────────────

  const maxCap = Math.max(...liveCoins.map((c) => c.marketCap));

  return (
    <div
      style={{
        background: colors.bgCard,
        border: `1px solid ${colors.border}`,
        borderRadius: 20,
        padding: 24,
      }}
    >
      {/* ─── Header ───────────────────────────────────── */}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <h3
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: colors.textPrimary,
          }}
        >
          Market Heatmap
        </h3>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            fontSize: 11,
            color: colors.textMuted,
          }}
        >
          <span>Tile size = Market Cap</span>

          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {[
              { label: '+5%+', c: 'rgba(0,212,170,0.5)' },
              { label: '+2%', c: 'rgba(0,212,170,0.3)' },
              { label: '0%', c: 'rgba(0,212,170,0.1)' },
              { label: '-2%', c: 'rgba(255,77,106,0.1)' },
              { label: '-5%', c: 'rgba(255,77,106,0.3)' },
              { label: '-5%-', c: 'rgba(255,77,106,0.5)' },
            ].map((l) => (
              <div
                key={l.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 2,
                    background: l.c,
                  }}
                />
                <span>{l.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Heatmap Grid ─────────────────────────────── */}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          alignItems: 'flex-start',
        }}
      >
        {liveCoins.map((coin) => {
          const sizeRatio = coin.marketCap / maxCap;

          const minSize = 80;
          const maxSize = 220;
          const tileSize = minSize + (maxSize - minSize) * sizeRatio;

          const isPos = coin.change24h >= 0;

          return (
            <div
              key={coin.id}
              onClick={() => navigate(`/coin/${coin.id}`)}
              style={{
                width: tileSize,
                height: tileSize * 0.75,
                background: getHeatColor(coin.change24h),
                border: `1px solid ${getBorderColor(coin.change24h)}`,
                borderRadius: 12,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.25s',
                gap: 4,
                padding: 8,
                position: 'relative',
                overflow: 'hidden',
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = 'scale(1.04)';
                el.style.zIndex = '2';
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = 'scale(1)';
                el.style.zIndex = '1';
              }}
            >
              {/* Glow Background */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: isPos
                    ? 'radial-gradient(circle at 50% 0%, rgba(0,212,170,0.08) 0%, transparent 70%)'
                    : 'radial-gradient(circle at 50% 0%, rgba(255,77,106,0.08) 0%, transparent 70%)',
                  pointerEvents: 'none',
                }}
              />

              {/* Icon */}
              <span
                style={{
                  fontSize:
                    tileSize > 130 ? 28 : tileSize > 100 ? 20 : 14,
                  color: coin.color,
                  fontWeight: 900,
                }}
              >
                {coin.icon}
              </span>

              {/* Symbol */}
              <span
                style={{
                  fontSize: tileSize > 130 ? 13 : 11,
                  fontWeight: 800,
                  color: colors.textPrimary,
                }}
              >
                {coin.symbol}
              </span>

              {/* Price */}
              {tileSize > 100 && (
                <span
                  style={{
                    fontSize: 11,
                    fontFamily: 'JetBrains Mono, monospace',
                    color: colors.textSecondary,
                    fontWeight: 600,
                  }}
                >
                  {coin.price >= 1
                    ? `$${coin.price.toLocaleString()}`
                    : `$${coin.price.toFixed(4)}`}
                </span>
              )}

              {/* Change */}
              <span
                style={{
                  fontSize: tileSize > 130 ? 13 : 11,
                  fontWeight: 800,
                  color: isPos ? '#00d4aa' : '#ff4d6a',
                  fontFamily: 'JetBrains Mono, monospace',
                }}
              >
                {isPos ? '+' : ''}
                {coin.change24h.toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MarketHeatmap;