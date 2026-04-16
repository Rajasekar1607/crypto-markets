import React from 'react';
import { useTheme } from '../context/ThemeContext';

interface Trader {
  rank: number;
  name: string;
  avatar: string;
  pnl: number;
  pnlPct: number;
  winRate: number;
  trades: number;
  bestTrade: string;
  country: string;
}

const TRADERS: Trader[] = [
  {
    rank: 1,
    name: 'CryptoWhale_99',
    avatar: '🐋',
    pnl: 284500,
    pnlPct: 284.5,
    winRate: 78,
    trades: 342,
    bestTrade: '+$48K BTC Long',
    country: '🇺🇸',
  },
  {
    rank: 2,
    name: 'SatoshiTrader',
    avatar: '₿',
    pnl: 192300,
    pnlPct: 192.3,
    winRate: 72,
    trades: 218,
    bestTrade: '+$31K ETH Swing',
    country: '🇩🇪',
  },
  {
    rank: 3,
    name: 'MoonMathPro',
    avatar: '🌙',
    pnl: 143700,
    pnlPct: 143.7,
    winRate: 69,
    trades: 567,
    bestTrade: '+$22K SOL Scalp',
    country: '🇸🇬',
  },
  {
    rank: 4,
    name: 'AlphaSeeker',
    avatar: '⚡',
    pnl: 98200,
    pnlPct: 98.2,
    winRate: 65,
    trades: 289,
    bestTrade: '+$18K BNB Long',
    country: '🇯🇵',
  },
  {
    rank: 5,
    name: 'DegenTrader_X',
    avatar: '🎯',
    pnl: 76400,
    pnlPct: 76.4,
    winRate: 61,
    trades: 892,
    bestTrade: '+$12K DOGE',
    country: '🇬🇧',
  },
  {
    rank: 6,
    name: 'QuantumAlpha',
    avatar: '🔬',
    pnl: 64100,
    pnlPct: 64.1,
    winRate: 70,
    trades: 145,
    bestTrade: '+$9K AVAX',
    country: '🇨🇭',
  },
  {
    rank: 7,
    name: 'ChainBreaker',
    avatar: '🔗',
    pnl: 51800,
    pnlPct: 51.8,
    winRate: 58,
    trades: 423,
    bestTrade: '+$8K LINK',
    country: '🇰🇷',
  },
  {
    rank: 8,
    name: 'NightOwl',
    avatar: '🦉',
    pnl: 43200,
    pnlPct: 43.2,
    winRate: 62,
    trades: 334,
    bestTrade: '+$7K XRP',
    country: '🇦🇺',
  },
  {
    rank: 9,
    name: 'ZeroFeeKing',
    avatar: '👑',
    pnl: 38700,
    pnlPct: 38.7,
    winRate: 55,
    trades: 1204,
    bestTrade: '+$6K DOT',
    country: '🇨🇦',
  },
  {
    rank: 10,
    name: 'RajaTrader',
    avatar: '🚀',
    pnl: 29400,
    pnlPct: 29.4,
    winRate: 60,
    trades: 267,
    bestTrade: '+$5K SOL Long',
    country: '🇮🇳',
  },
];

const medal = (r: number) =>
  r === 1 ? '#fbbf24' : r === 2 ? '#94a3b8' : r === 3 ? '#c2820a' : 'transparent';

const Leaderboard: React.FC = () => {
  const { colors } = useTheme();

  return (
    <div
      style={{
        minHeight: '100vh',
        background: colors.bgPrimary,
        padding: '40px 32px',
      }}
    >
      <div style={{ maxWidth: 1060, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h1
            style={{
              fontSize: 36,
              fontWeight: 900,
              color: colors.textPrimary,
              marginBottom: 8,
            }}
          >
            🏆 Leaderboard
          </h1>
          <p style={{ color: colors.textSecondary, fontSize: 15 }}>
            Top traders ranked by all-time P&L · Updated live
          </p>
        </div>

        {/* Podium */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.2fr 1fr',
            gap: 16,
            marginBottom: 32,
            alignItems: 'end',
          }}
        >
          {[TRADERS[1], TRADERS[0], TRADERS[2]].map((t, i) => (
            <div
              key={t.rank}
              style={{
                background: colors.bgCard,
                border: `1px solid ${
                  i === 1 ? 'rgba(251,191,36,0.35)' : colors.border
                }`,
                borderRadius: 20,
                padding: i === 1 ? 28 : 22,
                textAlign: 'center',
                boxShadow:
                  i === 1 ? '0 0 50px rgba(251,191,36,0.08)' : 'none',
              }}
            >
              <div style={{ fontSize: i === 1 ? 48 : 36, marginBottom: 8 }}>
                {t.avatar}
              </div>

              <div
                style={{
                  fontSize: i === 1 ? 28 : 20,
                  fontWeight: 900,
                  color: medal(t.rank),
                  marginBottom: 4,
                }}
              >
                {['🥈', '🥇', '🥉'][i]}
              </div>

              <div
                style={{
                  fontSize: i === 1 ? 15 : 13,
                  fontWeight: 700,
                  color: colors.textPrimary,
                  marginBottom: 6,
                }}
              >
                {t.name}
              </div>

              <div
                style={{
                  fontSize: i === 1 ? 22 : 16,
                  fontWeight: 900,
                  color: '#00d4aa',
                  fontFamily: 'JetBrains Mono, monospace',
                }}
              >
                +${t.pnl.toLocaleString()}
              </div>

              <div
                style={{
                  fontSize: 11,
                  color: '#00d4aa',
                  fontWeight: 700,
                  marginBottom: 6,
                }}
              >
                +{t.pnlPct}%
              </div>

              <div
                style={{
                  fontSize: 11,
                  color: colors.textMuted,
                }}
              >
                {t.country} · {t.winRate}% WR
              </div>
            </div>
          ))}
        </div>

        {/* Table */}
        <div
          style={{
            background: colors.bgCard,
            border: `1px solid ${colors.border}`,
            borderRadius: 20,
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '60px 1fr 130px 100px 80px 120px',
              gap: 12,
              padding: '13px 24px',
              fontSize: 10,
              color: colors.textMuted,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              borderBottom: `1px solid ${colors.border}`,
              background: colors.bgSecondary,
            }}
          >
            <span>Rank</span>
            <span>Trader</span>
            <span>P&L</span>
            <span>Win Rate</span>
            <span>Trades</span>
            <span>Best Trade</span>
          </div>

          {TRADERS.map((t, idx) => (
            <div
              key={t.rank}
              style={{
                display: 'grid',
                gridTemplateColumns: '60px 1fr 130px 100px 80px 120px',
                gap: 12,
                padding: '15px 24px',
                alignItems: 'center',
                borderBottom:
                  idx < TRADERS.length - 1
                    ? `1px solid ${colors.border}`
                    : 'none',
                background:
                  t.rank <= 3 ? `${medal(t.rank)}09` : 'transparent',
              }}
            >
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 900,
                  color: medal(t.rank) || colors.textMuted,
                }}
              >
                {t.rank <= 3 ? ['🥇', '🥈', '🥉'][t.rank - 1] : `#${t.rank}`}
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    background: 'rgba(0,144,255,0.1)',
                    border: '1px solid rgba(0,144,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {t.avatar}
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: colors.textPrimary,
                    }}
                  >
                    {t.name}
                  </div>
                  <div style={{ fontSize: 11, color: colors.textMuted }}>
                    {t.country}
                  </div>
                </div>
              </div>

              <div
                style={{
                  fontSize: 13,
                  fontWeight: 800,
                  color: '#00d4aa',
                  fontFamily: 'JetBrains Mono, monospace',
                }}
              >
                +${t.pnl.toLocaleString()}
              </div>

              <div style={{ fontSize: 13, fontWeight: 700 }}>
                {t.winRate}%
              </div>

              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: colors.textSecondary,
                }}
              >
                {t.trades.toLocaleString()}
              </div>

              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#00d4aa',
                }}
              >
                {t.bestTrade}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;