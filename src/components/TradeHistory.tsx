import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

// ─── Types ───────────────────────────────────────────────

interface Trade {
  id: number;
  price: number;
  amount: number;
  side: 'buy' | 'sell';
  time: string;
}

interface Props {
  price: number;
  symbol: string;
}

// ─── Component ──────────────────────────────────────────

const TradeHistory: React.FC<Props> = ({
  price,
}) => {
  const { colors } = useTheme();

  const [trades, setTrades] = useState<Trade[]>(() =>
    Array.from({ length: 15 }, (_, i) => ({
      id: i,
      price: parseFloat(
        (
          price *
          (1 + (Math.random() - 0.5) * 0.005)
        ).toFixed(price >= 1 ? 2 : 6)
      ),
      amount: parseFloat(
        (Math.random() * 1.5).toFixed(4)
      ),
      side: Math.random() > 0.5 ? 'buy' : 'sell',
      time: new Date(
        Date.now() - i * 3000
      ).toLocaleTimeString(),
    }))
  );

  // ─── Live Trades ──────────────────────────────────────

  useEffect(() => {
    const t = setInterval(() => {
      const newTrade: Trade = {
        id: Date.now(),
        price: parseFloat(
          (
            price *
            (1 + (Math.random() - 0.5) * 0.005)
          ).toFixed(price >= 1 ? 2 : 6)
        ),
        amount: parseFloat(
          (Math.random() * 1.5).toFixed(4)
        ),
        side: Math.random() > 0.5 ? 'buy' : 'sell',
        time: new Date().toLocaleTimeString(),
      };

      setTrades((prev) => [
        newTrade,
        ...prev.slice(0, 14),
      ]);
    }, 1200);

    return () => clearInterval(t);
  }, [price]);

  return (
    <div
      style={{
        background: colors.bgCard,
        border: `1px solid ${colors.border}`,
        borderRadius: 20,
        padding: '18px 0',
        overflow: 'hidden',
      }}
    >
      {/* ─── Header ───────────────────────────── */}
      <h3
        style={{
          fontSize: 15,
          fontWeight: 700,
          color: colors.textPrimary,
          padding: '0 18px 12px',
        }}
      >
        Trade History
      </h3>

      {/* Column Labels */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 4,
          padding: '0 10px 8px',
          fontSize: 10,
          color: colors.textMuted,
          fontWeight: 700,
          textTransform: 'uppercase',
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        <span>Price</span>
        <span style={{ textAlign: 'center' }}>
          Amount
        </span>
        <span style={{ textAlign: 'right' }}>
          Time
        </span>
      </div>

      {/* ─── Trades List ───────────────────────── */}
      <div
        style={{
          maxHeight: 260,
          overflowY: 'auto',
        }}
      >
        {trades.map((trade) => (
          <div
            key={trade.id}
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: 4,
              padding: '5px 10px',
              fontSize: 12,
              animation: 'fadeInUp 0.3s ease both',
            }}
          >
            {/* Price */}
            <span
              style={{
                color:
                  trade.side === 'buy'
                    ? '#00d4aa'
                    : '#ff4d6a',
                fontFamily:
                  'JetBrains Mono, monospace',
                fontWeight: 600,
              }}
            >
              {trade.price >= 1
                ? trade.price.toFixed(2)
                : trade.price.toFixed(6)}
            </span>

            {/* Amount */}
            <span
              style={{
                color: colors.textPrimary,
                fontFamily:
                  'JetBrains Mono, monospace',
                textAlign: 'center',
              }}
            >
              {trade.amount}
            </span>

            {/* Time */}
            <span
              style={{
                color: colors.textMuted,
                fontSize: 11,
                textAlign: 'right',
              }}
            >
              {trade.time}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TradeHistory;