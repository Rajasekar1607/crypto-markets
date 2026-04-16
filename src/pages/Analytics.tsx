import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useWallet } from '../context/WalletContext';
import { useLivePrice } from '../hooks/useLivePrice';
import { usePortfolio } from '../hooks/usePortfolio';

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  Cell,
} from 'recharts';

const Analytics: React.FC = () => {
  const { colors } = useTheme();
  const { usdBalance, holdings, connected } = useWallet();
  const { priceMap } = useLivePrice(3000);

  const {
    totalPnl,
    totalPnlPct,
    totalWithCash,
  } = usePortfolio(holdings, priceMap, usdBalance);

  // Portfolio history (mock)
  const portfolioHistory = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));

    const base =
      totalWithCash *
      (0.82 + i * 0.006 + (Math.random() - 0.5) * 0.04);

    return {
      date: `${d.getMonth() + 1}/${d.getDate()}`,
      value: parseFloat(base.toFixed(2)),
    };
  });

  // Monthly P&L mock
  const monthlyPnl = [
    { month: 'Nov', pnl: 420 },
    { month: 'Dec', pnl: -180 },
    { month: 'Jan', pnl: 850 },
    { month: 'Feb', pnl: 320 },
    { month: 'Mar', pnl: -90 },
    { month: 'Apr', pnl: 640 },
  ];

  const winRate = 68;
  const totalTrades = 47;
  const winTrades = Math.round((totalTrades * winRate) / 100);

  if (!connected) {
    return (
      <div
        style={{
          textAlign: 'center',
          paddingTop: 120,
          color: colors.textPrimary,
        }}
      >
        <div style={{ fontSize: 64, marginBottom: 16 }}>📊</div>
        <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>
          Analytics
        </h2>
        <p style={{ color: colors.textSecondary }}>
          Connect your wallet to view analytics.
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: colors.bgPrimary,
        padding: '40px 32px',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <h1
          style={{
            fontSize: 30,
            fontWeight: 900,
            color: colors.textPrimary,
            marginBottom: 32,
          }}
        >
          Analytics
        </h1>

        {/* KPI */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 16,
            marginBottom: 32,
          }}
        >
          {[
            {
              icon: '💰',
              label: 'Portfolio Value',
              val: `$${totalWithCash.toFixed(2)}`,
              sub: 'Total including cash',
              color: colors.textPrimary,
            },
            {
              icon: '📈',
              label: 'All-Time P&L',
              val: `${totalPnl >= 0 ? '+' : ''}$${totalPnl.toFixed(2)}`,
              sub: `${totalPnlPct.toFixed(2)}% return`,
              color: totalPnl >= 0 ? '#00d4aa' : '#ff4d6a',
            },
            {
              icon: '🎯',
              label: 'Win Rate',
              val: `${winRate}%`,
              sub: `${winTrades}/${totalTrades} trades`,
              color: '#fbbf24',
            },
            {
              icon: '🔄',
              label: 'Total Trades',
              val: `${totalTrades}`,
              sub: 'All time',
              color: colors.accentBlue,
            },
          ].map((k) => (
            <div
              key={k.label}
              style={{
                background: colors.bgCard,
                border: `1px solid ${colors.border}`,
                borderRadius: 16,
                padding: '20px 22px',
              }}
            >
              <div style={{ fontSize: 24, marginBottom: 10 }}>{k.icon}</div>

              <div
                style={{
                  fontSize: 11,
                  color: colors.textMuted,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  marginBottom: 6,
                }}
              >
                {k.label}
              </div>

              <div
                style={{
                  fontSize: 24,
                  fontWeight: 900,
                  color: k.color,
                  fontFamily: 'JetBrains Mono, monospace',
                }}
              >
                {k.val}
              </div>

              <div style={{ fontSize: 11, color: colors.textMuted }}>
                {k.sub}
              </div>
            </div>
          ))}
        </div>

        {/* Portfolio Chart */}
        <div
          style={{
            background: colors.bgCard,
            border: `1px solid ${colors.border}`,
            borderRadius: 20,
            padding: 24,
            marginBottom: 24,
          }}
        >
          <h3 style={{ marginBottom: 20 }}>Portfolio Value — 30 Days</h3>

          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={portfolioHistory}>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="date" />
              <YAxis />

              <Tooltip />

              <Area
                type="monotone"
                dataKey="value"
                stroke="#0090ff"
                fillOpacity={0.2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Bottom Section */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 320px',
            gap: 24,
          }}
        >
          {/* Monthly PnL */}
          <div style={{ padding: 24 }}>
            <h3>Monthly P&L</h3>

            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyPnl}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />

                <Bar dataKey="pnl">
                  {monthlyPnl.map((m, i) => (
                    <Cell
                      key={i}
                      fill={m.pnl >= 0 ? '#00d4aa' : '#ff4d6a'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Win Rate */}
          <div style={{ padding: 24, textAlign: 'center' }}>
            <h3>Win Rate</h3>

            <ResponsiveContainer width="100%" height={160}>
              <RadialBarChart
                innerRadius="55%"
                outerRadius="80%"
                data={[{ value: winRate }]}
                startAngle={90}
                endAngle={90 - 360 * (winRate / 100)}
              >
                <RadialBar dataKey="value" fill="#00d4aa" />
              </RadialBarChart>
            </ResponsiveContainer>

            <h2>{winRate}%</h2>
            <p>
              {winTrades} wins / {totalTrades - winTrades} losses
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;