import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';
import type { LiveCoin } from '../hooks/useLivePrice';

import { LineChart, Line, ResponsiveContainer } from 'recharts';

/* ───────────────────────── TYPES ───────────────────────── */

interface Props {
  coin: LiveCoin;
  rank: number;
  watchlist: string[];
  onToggleWatch: (id: string) => void;
}

/* ───────────────────────── HELPERS ───────────────────────── */

const fmt = (n: number) =>
  n >= 1e12
    ? `$${(n / 1e12).toFixed(2)}T`
    : n >= 1e9
    ? `$${(n / 1e9).toFixed(2)}B`
    : `$${(n / 1e6).toFixed(2)}M`;

/* ───────────────────────── AI SIGNALS ───────────────────────── */

const AI_SIGNALS: Record<
  string,
  { signal: string; color: string; icon: string }
> = {
  buy: { signal: 'BUY', color: '#00d4aa', icon: '↑' },
  sell: { signal: 'SELL', color: '#ff4d6a', icon: '↓' },
  hold: { signal: 'HOLD', color: '#fbbf24', icon: '→' },
};

/* ───────────────────────── COMPONENT ───────────────────────── */

const CoinCard: React.FC<Props> = ({
  coin,
  rank,
  watchlist,
  onToggleWatch,
}) => {
  const navigate = useNavigate();
  const { colors } = useTheme();
  useCurrency();

  const [hovered, setHovered] = useState(false);

  const isPositive = coin.change24h >= 0;
  const isWatched = watchlist.includes(coin.id);

  const aiKey =
    coin.change24h > 2
      ? 'buy'
      : coin.change24h < -1
      ? 'sell'
      : 'hold';

  const ai = AI_SIGNALS[aiKey];

  return (
    <div
      onClick={() => navigate(`/coin/${coin.id}`)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'grid',
        gridTemplateColumns:
          '36px 220px 1fr 110px 1fr 1fr 130px 80px 70px',
        alignItems: 'center',
        gap: 14,
        padding: '14px 22px',
        background: hovered ? colors.bgCardHover : colors.bgCard,
        border: `1px solid ${
          hovered ? colors.borderAccent : colors.border
        }`,
        borderRadius: 12,
        cursor: 'pointer',
        transition: 'all 0.22s ease',
        transform: hovered ? 'translateY(-1px)' : 'none',
        boxShadow: hovered
          ? '0 8px 32px rgba(0,0,0,0.3)'
          : 'none',
        animation: 'fadeUp 0.4s ease both',
      }}
    >
      {/* ───────── RANK ───────── */}
      <div
        style={{
          color:
            rank <= 3 ? colors.accentGold : colors.textMuted,
          fontSize: 12,
          fontWeight: 700,
        }}
      >
        {rank <= 3
          ? ['🥇', '🥈', '🥉'][rank - 1]
          : `#${rank}`}
      </div>

      {/* ───────── COIN INFO ───────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: coin.color + '18',
            border: `1.5px solid ${coin.color}40`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 0 12px ${coin.color}20`,
          }}
        >
          <span
            style={{
              color: coin.color,
              fontSize: 16,
              fontWeight: 900,
            }}
          >
            {coin.icon}
          </span>
        </div>

        <div>
          <div
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: colors.textPrimary,
            }}
          >
            {coin.name}
          </div>
          <div
            style={{
              fontSize: 11,
              color: colors.textSecondary,
            }}
          >
            {coin.symbol}
          </div>
        </div>
      </div>

      {/* ───────── PRICE ───────── */}
      <div
        style={{
          fontSize: 15,
          fontWeight: 800,
          fontFamily: 'JetBrains Mono, monospace',
          color:
            coin.flash === 'up'
              ? '#00d4aa'
              : coin.flash === 'down'
              ? '#ff4d6a'
              : colors.textPrimary,
        }}
      >
        {coin.price >= 1
          ? `$${coin.price.toLocaleString()}`
          : `$${coin.price.toFixed(4)}`}
      </div>

      {/* ───────── 24H CHANGE ───────── */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '5px 11px',
          borderRadius: 20,
          fontSize: 12,
          fontWeight: 700,
          color: isPositive ? '#00d4aa' : '#ff4d6a',
          background: isPositive
            ? 'rgba(0,212,170,0.1)'
            : 'rgba(255,77,106,0.1)',
          border: `1px solid ${
            isPositive
              ? 'rgba(0,212,170,0.2)'
              : 'rgba(255,77,106,0.2)'
          }`,
        }}
      >
        {isPositive ? '▲' : '▼'}{' '}
        {Math.abs(coin.change24h).toFixed(2)}%
      </div>

      {/* ───────── MARKET CAP ───────── */}
      <div style={{ textAlign: 'right' }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: colors.textPrimary,
          }}
        >
          {fmt(coin.marketCap)}
        </div>
        <div style={{ fontSize: 10, color: colors.textMuted }}>
          Market Cap
        </div>
      </div>

      {/* ───────── VOLUME ───────── */}
      <div style={{ textAlign: 'right' }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: colors.textPrimary,
          }}
        >
          {fmt(coin.volume24h)}
        </div>
        <div style={{ fontSize: 10, color: colors.textMuted }}>
          24h Volume
        </div>
      </div>

      {/* ───────── SPARKLINE ───────── */}
      <div style={{ width: 130, height: 44 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={coin.chartData}>
            <Line
              type="monotone"
              dataKey="price"
              stroke={isPositive ? '#00d4aa' : '#ff4d6a'}
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* ───────── AI SIGNAL ───────── */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '4px 9px',
          borderRadius: 6,
          fontSize: 10,
          fontWeight: 800,
          color: ai.color,
          background: `${ai.color}12`,
          border: `1px solid ${ai.color}28`,
        }}
      >
        {ai.icon} {ai.signal}
      </div>

      {/* ───────── WATCHLIST ───────── */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleWatch(coin.id);
        }}
        style={{
          background: 'none',
          border: 'none',
          fontSize: 18,
          cursor: 'pointer',
          color: isWatched
            ? colors.accentGold
            : colors.textMuted,
          transform: isWatched ? 'scale(1.15)' : 'scale(1)',
          transition: 'all 0.2s',
        }}
      >
        {isWatched ? '★' : '☆'}
      </button>
    </div>
  );
};

export default CoinCard;