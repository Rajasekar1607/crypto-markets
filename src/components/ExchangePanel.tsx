import React, { useState } from 'react';
import type { Coin } from '../types';
import { coins } from '../data/coins';

interface ExchangePanelProps {
  defaultCoin: Coin;
}

const ExchangePanel: React.FC<ExchangePanelProps> = ({
  defaultCoin,
}) => {
  const [mode, setMode] = useState<'buy' | 'sell'>('buy');
  const [fromAmount, setFromAmount] = useState('');
  const [toCoin, setToCoin] = useState<Coin>(defaultCoin);
  const [showSuccess, setShowSuccess] = useState(false);

  const toAmount = fromAmount
    ? (
        parseFloat(fromAmount) / toCoin.price
      ).toFixed(6)
    : '';

  const fee = fromAmount
    ? (parseFloat(fromAmount) * 0.001).toFixed(2)
    : '0.00';

  const handleTrade = () => {
    if (!fromAmount || parseFloat(fromAmount) <= 0)
      return;

    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
    setFromAmount('');
  };

  return (
    <div style={styles.panel}>
      <h3 style={styles.panelTitle}>
        Instant Exchange
      </h3>

      {/* Buy/Sell Toggle */}
      <div style={styles.toggle}>
        {(['buy', 'sell'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            style={{
              ...styles.toggleBtn,
              background:
                mode === m
                  ? m === 'buy'
                    ? 'rgba(0,212,170,0.15)'
                    : 'rgba(255,77,106,0.15)'
                  : 'transparent',
              color:
                mode === m
                  ? m === 'buy'
                    ? '#00d4aa'
                    : '#ff4d6a'
                  : '#8892a4',
              border: `1px solid ${
                mode === m
                  ? m === 'buy'
                    ? 'rgba(0,212,170,0.3)'
                    : 'rgba(255,77,106,0.3)'
                  : 'transparent'
              }`,
            }}
          >
            {m === 'buy' ? '↑ Buy' : '↓ Sell'}
          </button>
        ))}
      </div>

      {/* You Pay */}
      <div style={styles.inputGroup}>
        <label style={styles.label}>
          You Pay (USD)
        </label>

        <div style={styles.inputRow}>
          <span style={styles.currency}>$</span>

          <input
            type="number"
            placeholder="0.00"
            value={fromAmount}
            onChange={(e) =>
              setFromAmount(e.target.value)
            }
            style={styles.amountInput}
          />
        </div>

        <div style={styles.quickAmounts}>
          {[100, 500, 1000, 5000].map((amt) => (
            <button
              key={amt}
              style={styles.quickBtn}
              onClick={() =>
                setFromAmount(String(amt))
              }
            >
              ${amt.toLocaleString()}
            </button>
          ))}
        </div>
      </div>

      {/* You Receive */}
      <div style={styles.inputGroup}>
        <label style={styles.label}>
          You Receive
        </label>

        <div
          style={{
            ...styles.inputRow,
            background: 'rgba(0,144,255,0.05)',
          }}
        >
          <select
            style={styles.coinSelect}
            value={toCoin.id}
            onChange={(e) =>
              setToCoin(
                coins.find(
                  (c) => c.id === e.target.value
                ) ?? defaultCoin
              )
            }
          >
            {coins.map((c) => (
              <option
                key={c.id}
                value={c.id}
                style={{ background: '#0f1520' }}
              >
                {c.symbol} — {c.name}
              </option>
            ))}
          </select>

          <div
            style={styles.receiveAmount}
            className="mono"
          >
            {toAmount || '0.000000'}
          </div>
        </div>
      </div>

      {/* Summary */}
      <div style={styles.summary}>
        <div style={styles.summaryRow}>
          <span style={styles.summaryLabel}>
            Rate
          </span>
          <span
            style={styles.summaryValue}
            className="mono"
          >
            1 {toCoin.symbol} = $
            {toCoin.price.toLocaleString()}
          </span>
        </div>

        <div style={styles.summaryRow}>
          <span style={styles.summaryLabel}>
            Network Fee (0.1%)
          </span>
          <span
            style={styles.summaryValue}
            className="mono"
          >
            ${fee}
          </span>
        </div>

        <div
          style={{
            ...styles.summaryRow,
            borderTop:
              '1px solid rgba(255,255,255,0.06)',
            paddingTop: 10,
          }}
        >
          <span
            style={{
              ...styles.summaryLabel,
              color: '#f0f4ff',
              fontWeight: 600,
            }}
          >
            Total
          </span>

          <span
            style={{
              ...styles.summaryValue,
              color: '#f0f4ff',
              fontWeight: 700,
            }}
            className="mono"
          >
            $
            {fromAmount
              ? (
                  parseFloat(fromAmount) +
                  parseFloat(fee)
                ).toFixed(2)
              : '0.00'}
          </span>
        </div>
      </div>

      {/* Trade Button */}
      <button
        style={{
          ...styles.tradeBtn,
          background:
            mode === 'buy'
              ? 'linear-gradient(135deg, #00d4aa, #00a080)'
              : 'linear-gradient(135deg, #ff4d6a, #cc2040)',
          boxShadow:
            mode === 'buy'
              ? '0 0 30px rgba(0,212,170,0.25)'
              : '0 0 30px rgba(255,77,106,0.25)',
        }}
        onClick={handleTrade}
      >
        {mode === 'buy'
          ? `Buy ${toCoin.symbol}`
          : `Sell ${toCoin.symbol}`}
      </button>

      {/* Success Toast */}
      {showSuccess && (
        <div style={styles.toast}>
          ✅ Order placed successfully!
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  panel: {
    background: '#0f1520',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 20,
    padding: 24,
    position: 'sticky',
    top: 88,
    display: 'flex',
    flexDirection: 'column',
    gap: 18,
  },

  panelTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: '#f0f4ff',
    marginBottom: 4,
  },

  toggle: {
    display: 'flex',
    gap: 8,
  },

  toggleBtn: {
    flex: 1,
    padding: '9px 0',
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.2s',
    textTransform: 'capitalize',
  },

  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },

  label: {
    fontSize: 12,
    color: '#8892a4',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },

  inputRow: {
    display: 'flex',
    alignItems: 'center',
    background: '#080b14',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 10,
    padding: '2px 12px',
    gap: 8,
  },

  currency: {
    fontSize: 18,
    color: '#8892a4',
    fontWeight: 600,
  },

  amountInput: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: '#f0f4ff',
    fontSize: 22,
    fontWeight: 700,
    fontFamily: 'JetBrains Mono, monospace',
    padding: '10px 0',
    width: '100%',
  },

  quickAmounts: {
    display: 'flex',
    gap: 6,
    flexWrap: 'wrap',
  },

  quickBtn: {
    padding: '4px 10px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 6,
    color: '#8892a4',
    fontSize: 12,
    cursor: 'pointer',
    fontWeight: 600,
    transition: 'all 0.2s',
  },

  coinSelect: {
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: '#0090ff',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    padding: '10px 0',
    fontFamily: 'Inter, sans-serif',
  },

  receiveAmount: {
    marginLeft: 'auto',
    fontSize: 18,
    fontWeight: 700,
    color: '#f0f4ff',
  },

  summary: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    background: '#080b14',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: 10,
    padding: '14px 16px',
  },

  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  summaryLabel: {
    fontSize: 13,
    color: '#8892a4',
  },

  summaryValue: {
    fontSize: 13,
    color: '#f0f4ff',
  },

  tradeBtn: {
    padding: '14px',
    border: 'none',
    borderRadius: 12,
    color: '#fff',
    fontSize: 15,
    fontWeight: 800,
    cursor: 'pointer',
    transition: 'all 0.2s',
    letterSpacing: '0.3px',
  },

  toast: {
    background: 'rgba(0,212,170,0.1)',
    border: '1px solid rgba(0,212,170,0.3)',
    borderRadius: 10,
    padding: '12px 16px',
    color: '#00d4aa',
    fontSize: 14,
    fontWeight: 600,
    textAlign: 'center',
    animation: 'fadeInUp 0.3s ease both',
  },
};

export default ExchangePanel;