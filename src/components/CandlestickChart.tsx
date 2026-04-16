import React, { useMemo } from 'react';
import {
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Line,
} from 'recharts';
import { useTheme } from '../context/ThemeContext';

// ─── Types ───────────────────────────────────────────────

interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface Props {
  basePrice: number;
  symbol: string;
  color: string;
}

// ─── Candle Generator ────────────────────────────────────

const generateCandles = (base: number, count = 30): Candle[] => {
  let price = base;

  return Array.from({ length: count }, (_, i) => {
    const open = price;

    const delta = (Math.random() - 0.48) * price * 0.025;
    const close = parseFloat((open + delta).toFixed(2));

    const high = parseFloat(
      (Math.max(open, close) * (1 + Math.random() * 0.01)).toFixed(2)
    );

    const low = parseFloat(
      (Math.min(open, close) * (1 - Math.random() * 0.01)).toFixed(2)
    );

    const volume = Math.floor(Math.random() * 5000 + 500);

    price = close;

    const d = new Date();
    d.setHours(d.getHours() - (count - i));

    return {
      time: `${d.getHours()}:00`,
      open,
      high,
      low,
      close,
      volume,
    };
  });
};

// ─── Custom Candle Shape ─────────────────────────────────


// ─── Component ──────────────────────────────────────────

const CandlestickChart: React.FC<Props> = ({
  basePrice,
  symbol,
  color,
}) => {
  const { colors } = useTheme();

  const candles = useMemo(
    () => generateCandles(basePrice),
    [basePrice]
  );

  const formatted = candles.map((c) => ({
    ...c,
    bodyY: Math.min(c.open, c.close),
    bodyH: Math.abs(c.close - c.open),
    isUp: c.close >= c.open,
  }));

  return (
    <div>
      {/* ─── Main Chart ─────────────────────────────── */}
      <ResponsiveContainer width="100%" height={260}>
        <ComposedChart
          data={formatted}
          margin={{ top: 10, right: 0, bottom: 0, left: 10 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.04)"
          />

          <XAxis
            dataKey="time"
            stroke={colors.textMuted}
            tick={{ fontSize: 10, fill: colors.textMuted }}
          />

          <YAxis
            domain={['auto', 'auto']}
            stroke={colors.textMuted}
            tick={{ fontSize: 10, fill: colors.textMuted }}
            width={80}
            tickFormatter={(v) =>
              v >= 1
                ? `$${v.toLocaleString()}`
                : `$${v.toFixed(4)}`
            }
          />

          <Tooltip
            contentStyle={{
              background: colors.bgCard,
              border: `1px solid ${colors.border}`,
              borderRadius: 10,
              color: colors.textPrimary,
              fontSize: 12,
            }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;

              const d = payload[0].payload as Candle;

              return (
                <div style={{ padding: '10px 14px', minWidth: 160 }}>
                  <div
                    style={{
                      fontWeight: 700,
                      marginBottom: 8,
                      color: colors.textPrimary,
                    }}
                  >
                    {symbol} — {d.time}
                  </div>

                  {[
                    { label: 'Open', val: d.open, color: '#8892a4' },
                    { label: 'High', val: d.high, color: '#00d4aa' },
                    { label: 'Low', val: d.low, color: '#ff4d6a' },
                    {
                      label: 'Close',
                      val: d.close,
                      color:
                        d.close >= d.open
                          ? '#00d4aa'
                          : '#ff4d6a',
                    },
                    {
                      label: 'Volume',
                      val: d.volume,
                      color: '#fbbf24',
                      isVol: true,
                    },
                  ].map((r) => (
                    <div
                      key={r.label}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 16,
                        fontSize: 12,
                        marginBottom: 4,
                      }}
                    >
                      <span style={{ color: colors.textSecondary }}>
                        {r.label}
                      </span>

                      <span
                        style={{
                          color: r.color,
                          fontFamily:
                            'JetBrains Mono, monospace',
                          fontWeight: 600,
                        }}
                      >
                        {r.isVol
                          ? r.val.toLocaleString()
                          : r.val >= 1
                          ? `$${r.val.toLocaleString()}`
                          : `$${(r.val as number).toFixed(6)}`}
                      </span>
                    </div>
                  ))}
                </div>
              );
            }}
          />

          {/* Candle Bodies */}
          <Bar dataKey="bodyH" minPointSize={2}>
            {formatted.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.isUp ? '#00d4aa' : '#ff4d6a'}
              />
            ))}
          </Bar>

          {/* Price Line */}
          <Line
            type="monotone"
            dataKey="close"
            stroke={color}
            strokeWidth={1}
            dot={false}
            opacity={0.3}
          />
        </ComposedChart>
      </ResponsiveContainer>

      {/* ─── Volume Chart ───────────────────────────── */}
      <ResponsiveContainer width="100%" height={60}>
        <ComposedChart
          data={formatted}
          margin={{ top: 4, right: 0, bottom: 0, left: 10 }}
        >
          <XAxis dataKey="time" hide />
          <YAxis hide />

          <Bar dataKey="volume">
            {formatted.map((entry, i) => (
              <Cell
                key={i}
                fill={
                  entry.isUp
                    ? 'rgba(0,212,170,0.4)'
                    : 'rgba(255,77,106,0.4)'
                }
              />
            ))}
          </Bar>
        </ComposedChart>
      </ResponsiveContainer>

      <div
        style={{
          textAlign: 'right',
          fontSize: 10,
          color: colors.textMuted,
          marginTop: -8,
        }}
      >
        Volume
      </div>
    </div>
  );
};

export default CandlestickChart;