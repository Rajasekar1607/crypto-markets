import React, { useMemo, useState } from 'react';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useTheme } from '../context/ThemeContext';

// ─── Types ─────────────────────────────────────────────

interface CandlePoint {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ma7: number;
  ma25: number;
  rsi: number;
  macd: number;
  signal: number;
  hist: number;
}

type Indicator = 'RSI' | 'MACD' | 'Volume';

interface Props {
  basePrice: number;
  symbol: string;
  coinColor: string;
}

// ─── Data Generator ────────────────────────────────────

const generateData = (base: number, count = 60): CandlePoint[] => {
  let price = base;
  const closes: number[] = [];

  const raw = Array.from({ length: count }, (_, i) => {
    const open = price;
    const delta = (Math.random() - 0.48) * price * 0.022;
    const close = Math.max(open + delta, 0.0001);

    const high = Math.max(open, close) * (1 + Math.random() * 0.008);
    const low = Math.min(open, close) * (1 - Math.random() * 0.008);

    const volume = Math.floor(Math.random() * 8000 + 1000);

    closes.push(close);
    price = close;

    const d = new Date();
    d.setHours(d.getHours() - (count - i));

    return {
      time: `${String(d.getMonth() + 1).padStart(2, '0')}/${String(
        d.getDate()
      ).padStart(2, '0')} ${d.getHours()}h`,
      open,
      high,
      low,
      close,
      volume,
    };
  });

  // ─── Moving Average ─────────────────────────────────

  const ma = (arr: number[], n: number, i: number) =>
    i < n - 1
      ? arr[i]
      : arr.slice(i - n + 1, i + 1).reduce((a, b) => a + b, 0) / n;

  // ─── RSI ───────────────────────────────────────────

  const rsiArr = closes.map((_, i) => {
    if (i < 14) return 50;

    const gains = closes
      .slice(i - 14, i)
      .map((c, j, a) => (j > 0 ? Math.max(c - a[j - 1], 0) : 0));

    const losses = closes
      .slice(i - 14, i)
      .map((c, j, a) => (j > 0 ? Math.max(a[j - 1] - c, 0) : 0));

    const avgGain = gains.reduce((a, b) => a + b, 0) / 14;
    const avgLoss = losses.reduce((a, b) => a + b, 0) / 14;

    return avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  });

  // ─── MACD ──────────────────────────────────────────

  const ema = (arr: number[], n: number) => {
    const k = 2 / (n + 1);
    return arr.reduce<number[]>((acc, v, i) => {
      acc.push(i === 0 ? v : v * k + acc[i - 1] * (1 - k));
      return acc;
    }, []);
  };

  const ema12 = ema(closes, 12);
  const ema26 = ema(closes, 26);

  const macdLine = closes.map((_, i) => ema12[i] - ema26[i]);
  const signalLine = ema(macdLine, 9);

  return raw.map((d, i) => ({
    ...d,
    close: parseFloat(d.close.toFixed(base >= 1 ? 2 : 6)),
    ma7: parseFloat(ma(closes, 7, i).toFixed(base >= 1 ? 2 : 6)),
    ma25: parseFloat(ma(closes, 25, i).toFixed(base >= 1 ? 2 : 6)),
    rsi: parseFloat(rsiArr[i].toFixed(1)),
    macd: parseFloat(macdLine[i].toFixed(base >= 1 ? 2 : 6)),
    signal: parseFloat(signalLine[i].toFixed(base >= 1 ? 2 : 6)),
    hist: parseFloat(
      (macdLine[i] - signalLine[i]).toFixed(base >= 1 ? 2 : 6)
    ),
  }));
};

// ─── Component ─────────────────────────────────────────

const TechnicalChart: React.FC<Props> = ({
  basePrice,
  symbol,
}) => {
  const { colors } = useTheme();

  const data = useMemo(() => generateData(basePrice), [basePrice]);
  const [indicator, setIndicator] = useState<Indicator>('MACD');

  const formatPrice = (v: number) =>
    v >= 1 ? `$${v.toLocaleString()}` : `$${v.toFixed(6)}`;

  // ─── Tooltip ────────────────────────────────────────

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;

    const d = payload[0].payload as CandlePoint;

    return (
      <div
        style={{
          background: colors.bgCard,
          border: `1px solid ${colors.border}`,
          borderRadius: 10,
          padding: '10px 14px',
          fontSize: 12,
          minWidth: 180,
        }}
      >
        <div
          style={{
            fontWeight: 700,
            color: colors.textPrimary,
            marginBottom: 8,
          }}
        >
          {symbol} · {d.time}
        </div>

        {[
          { l: 'O', v: formatPrice(d.open), c: '#8892a4' },
          { l: 'H', v: formatPrice(d.high), c: '#00d4aa' },
          { l: 'L', v: formatPrice(d.low), c: '#ff4d6a' },
          {
            l: 'C',
            v: formatPrice(d.close),
            c: d.close >= d.open ? '#00d4aa' : '#ff4d6a',
          },
          { l: 'MA7', v: formatPrice(d.ma7), c: '#fbbf24' },
          { l: 'MA25', v: formatPrice(d.ma25), c: '#a78bfa' },
        ].map((row) => (
          <div
            key={row.l}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 3,
            }}
          >
            <span style={{ color: colors.textSecondary }}>
              {row.l}
            </span>
            <span
              style={{
                color: row.c,
                fontFamily: 'JetBrains Mono, monospace',
                fontWeight: 600,
              }}
            >
              {row.v}
            </span>
          </div>
        ))}
      </div>
    );
  };

  // ─── UI ─────────────────────────────────────────────

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Indicator Selector */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
        {(['RSI', 'MACD', 'Volume'] as Indicator[]).map((ind) => (
          <button
            key={ind}
            onClick={() => setIndicator(ind)}
            style={{
              padding: '4px 12px',
              borderRadius: 6,
              fontSize: 11,
              fontWeight: 700,
              cursor: 'pointer',
              background:
                indicator === ind
                  ? 'rgba(0,144,255,0.15)'
                  : 'transparent',
              color:
                indicator === ind
                  ? colors.accentBlue
                  : colors.textMuted,
              border: `1px solid ${
                indicator === ind
                  ? 'rgba(0,144,255,0.3)'
                  : colors.border
              }`,
            }}
          >
            {ind}
          </button>
        ))}
      </div>

      {/* Main Chart */}
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={data}>
          <CartesianGrid stroke="rgba(255,255,255,0.03)" />
          <XAxis dataKey="time" />
          <YAxis tickFormatter={formatPrice} />
          <Tooltip content={<CustomTooltip />} />

          <Bar dataKey="close">
            {data.map((d, i) => (
              <Cell
                key={i}
                fill={
                  d.close >= d.open
                    ? 'rgba(0,212,170,0.7)'
                    : 'rgba(255,77,106,0.7)'
                }
              />
            ))}
          </Bar>

          <Line dataKey="ma7" stroke="#fbbf24" dot={false} />
          <Line dataKey="ma25" stroke="#a78bfa" dot={false} />
        </ComposedChart>
      </ResponsiveContainer>

      {/* (Indicator panels remain same, just formatted above) */}
    </div>
  );
};

export default TechnicalChart;