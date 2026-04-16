import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import type { Coin } from '../types';

// ─── Props ─────────────────────────────────────────────

interface Props {
  coin: Coin;
  onClose: () => void;
}

// ─── Component ─────────────────────────────────────────

const PnlCalculator: React.FC<Props> = ({ coin, onClose }) => {
  const { colors } = useTheme();

  const [buyPrice, setBuyPrice] = useState(coin.price.toString());
  const [sellPrice, setSellPrice] = useState(
    (coin.price * 1.1).toFixed(2)
  );
  const [amount, setAmount] = useState('1000');

  // ─── Calculations ───────────────────────────────────

  const buy = parseFloat(buyPrice) || 0;
  const sell = parseFloat(sellPrice) || 0;
  const usd = parseFloat(amount) || 0;

  const qty = buy > 0 ? usd / buy : 0;
  const profit = qty * (sell - buy);
  const pct = buy > 0 ? ((sell - buy) / buy) * 100 : 0;

  const isPositive = profit >= 0;

  // ─── Styles Helper ──────────────────────────────────

  const s = (key: string): React.CSSProperties =>
    (
      {
        label: {
          fontSize: 11,
          color: colors.textSecondary,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          display: 'block',
          marginBottom: 6,
        },
        input: {
          width: '100%',
          padding: '10px 14px',
          background: colors.bgSecondary,
          border: `1px solid ${colors.border}`,
          borderRadius: 10,
          color: colors.textPrimary,
          fontSize: 15,
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 700,
          outline: 'none',
          boxSizing: 'border-box',
        },
        row: {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '8px 0',
        },
        rowLabel: {
          fontSize: 13,
          color: colors.textSecondary,
        },
        rowValue: {
          fontSize: 14,
          fontWeight: 700,
          fontFamily: 'JetBrains Mono, monospace',
          color: colors.textPrimary,
        },
      } as Record<string, React.CSSProperties>
    )[key] ?? {};

  // ─── UI ─────────────────────────────────────────────

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(8px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: colors.bgCard,
          border: `1px solid ${colors.border}`,
          borderRadius: 24,
          padding: 32,
          width: 400,
          maxWidth: '95vw',
          animation: 'fadeInUp 0.2s ease both',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: 24,
          }}
        >
          <h3
            style={{
              fontSize: 18,
              fontWeight: 800,
              color: colors.textPrimary,
              margin: 0,
            }}
          >
            🧮 P&L Calculator
          </h3>

          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: colors.textSecondary,
              cursor: 'pointer',
              fontSize: 18,
            }}
          >
            ✕
          </button>
        </div>

        {/* Coin Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 14px',
            marginBottom: 20,
            background: coin.color + '11',
            border: `1px solid ${coin.color}33`,
            borderRadius: 10,
          }}
        >
          <span
            style={{
              color: coin.color,
              fontSize: 20,
              fontWeight: 900,
            }}
          >
            {coin.icon}
          </span>

          <span
            style={{
              color: colors.textPrimary,
              fontWeight: 700,
            }}
          >
            {coin.name}
          </span>

          <span
            style={{
              color: colors.textSecondary,
              fontSize: 12,
            }}
          >
            {coin.symbol}/USD
          </span>

          <span
            style={{
              marginLeft: 'auto',
              fontFamily: 'JetBrains Mono, monospace',
              fontWeight: 700,
              color: colors.textPrimary,
            }}
          >
            $
            {coin.price >= 1
              ? coin.price.toLocaleString()
              : coin.price.toFixed(6)}
          </span>
        </div>

        {/* Inputs */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            marginBottom: 20,
          }}
        >
          {[
            { label: 'Buy Price (USD)', val: buyPrice, set: setBuyPrice },
            { label: 'Sell Price (USD)', val: sellPrice, set: setSellPrice },
            { label: 'Investment (USD)', val: amount, set: setAmount },
          ].map((f) => (
            <div key={f.label}>
              <label style={s('label')}>{f.label}</label>

              <div style={{ position: 'relative' }}>
                <span
                  style={{
                    position: 'absolute',
                    left: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: colors.textMuted,
                    fontSize: 14,
                  }}
                >
                  $
                </span>

                <input
                  type="number"
                  value={f.val}
                  onChange={(e) => f.set(e.target.value)}
                  style={{ ...s('input'), paddingLeft: 28 }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Results */}
        <div
          style={{
            background: colors.bgSecondary,
            border: `1px solid ${colors.border}`,
            borderRadius: 12,
            padding: '14px 16px',
            marginBottom: 20,
          }}
        >
          {[
            { label: 'Quantity', val: `${qty.toFixed(6)} ${coin.symbol}` },
            { label: 'Cost Basis', val: `$${usd.toFixed(2)}` },
            { label: 'Exit Value', val: `$${(qty * sell).toFixed(2)}` },
          ].map((r) => (
            <div key={r.label} style={s('row')}>
              <span style={s('rowLabel')}>{r.label}</span>
              <span style={s('rowValue')}>{r.val}</span>
            </div>
          ))}

          {/* PnL */}
          <div
            style={{
              ...s('row'),
              marginTop: 8,
              paddingTop: 12,
              borderTop: `1px solid ${colors.border}`,
            }}
          >
            <span
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: colors.textPrimary,
              }}
            >
              Net P&L
            </span>

            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 900,
                  color: isPositive ? '#00d4aa' : '#ff4d6a',
                  fontFamily: 'JetBrains Mono, monospace',
                }}
              >
                {isPositive ? '+' : ''}${profit.toFixed(2)}
              </div>

              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: isPositive ? '#00d4aa' : '#ff4d6a',
                }}
              >
                {isPositive ? '+' : ''}
                {pct.toFixed(2)}%
              </div>
            </div>
          </div>
        </div>

        {/* Visual Bar */}
        <div
          style={{
            height: 8,
            borderRadius: 4,
            background: colors.border,
            overflow: 'hidden',
            marginBottom: 20,
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${Math.min(Math.abs(pct), 100)}%`,
              background: isPositive
                ? 'linear-gradient(90deg, #00d4aa, #00ffcc)'
                : 'linear-gradient(90deg, #ff4d6a, #ff0040)',
              borderRadius: 4,
              transition: 'width 0.4s ease',
            }}
          />
        </div>

        {/* Action */}
        <button
          onClick={onClose}
          style={{
            width: '100%',
            padding: '12px',
            background: 'linear-gradient(135deg, #0090ff, #0055cc)',
            border: 'none',
            borderRadius: 12,
            color: '#fff',
            fontSize: 14,
            fontWeight: 800,
            cursor: 'pointer',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          Done
        </button>
      </div>
    </div>
  );
};

export default PnlCalculator;