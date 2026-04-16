import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useWallet } from '../context/WalletContext';
import { useFutures, type FuturesSide } from '../hooks/useFutures';
import type { Coin } from '../types';

interface Props {
  coin: Coin;
  currentPrice: number;
}

const LEVERAGE_PRESETS = [1, 2, 5, 10, 20, 50, 125];

const FuturesPanel: React.FC<Props> = ({ coin, currentPrice }) => {
  const { colors } = useTheme();
  const { connected, usdBalance } = useWallet();
  const { openPosition } =
    useFutures();

  const [side, setSide] = useState<FuturesSide>('long');
  const [leverage, setLeverage] = useState(10);
  const [sizeUSD, setSizeUSD] = useState('');
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(
    null
  );

  const parsed = parseFloat(sizeUSD) || 0;


  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const handleOpen = () => {
    if (!connected) return showToast('Connect wallet first.', false);
    if (parsed <= 0) return showToast('Enter a valid margin size.', false);
    if (parsed > usdBalance)
      return showToast('Insufficient USD balance.', false);

    openPosition(
      {
        id: coin.id,
        symbol: coin.symbol,
        icon: coin.icon,
        color: coin.color,
        price: currentPrice,
      },
      side,
      leverage,
      parsed
    );

    showToast(
      `${side.toUpperCase()} ${coin.symbol} ×${leverage} opened!`,
      true
    );

    setSizeUSD('');
  };


  const liqColor = (leverage: number) =>
    leverage >= 50
      ? '#ff4d6a'
      : leverage >= 20
      ? '#fbbf24'
      : '#00d4aa';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* ── Entry Form ── */}
      <div
        style={{
          background: colors.bgCard,
          border: `1px solid ${colors.border}`,
          borderRadius: 20,
          padding: 22,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        {/* Long / Short */}
        <div style={{ display: 'flex', gap: 8 }}>
          {(['long', 'short'] as FuturesSide[]).map((s) => (
            <button
              key={s}
              onClick={() => setSide(s)}
              style={{
                flex: 1,
                padding: '11px 0',
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 800,
                cursor: 'pointer',
                fontFamily: 'Inter, sans-serif',
                textTransform: 'capitalize',
                background:
                  side === s
                    ? s === 'long'
                      ? 'rgba(0,212,170,0.18)'
                      : 'rgba(255,77,106,0.18)'
                    : 'transparent',
                color:
                  side === s
                    ? s === 'long'
                      ? '#00d4aa'
                      : '#ff4d6a'
                    : colors.textSecondary,
                border: `1px solid ${
                  side === s
                    ? s === 'long'
                      ? 'rgba(0,212,170,0.4)'
                      : 'rgba(255,77,106,0.4)'
                    : colors.border
                }`,
                transition: 'all 0.2s',
              }}
            >
              {s === 'long' ? '↑ Long' : '↓ Short'}
            </button>
          ))}
        </div>

        {/* Leverage */}
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 11,
              color: colors.textSecondary,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              marginBottom: 8,
            }}
          >
            <span>Leverage</span>
            <span
              style={{
                color: liqColor(leverage),
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 13,
                fontWeight: 900,
              }}
            >
              {leverage}×
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              gap: 5,
              flexWrap: 'wrap',
              marginBottom: 10,
            }}
          >
            {LEVERAGE_PRESETS.map((lv) => (
              <button
                key={lv}
                onClick={() => setLeverage(lv)}
                style={{
                  padding: '5px 10px',
                  borderRadius: 6,
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif',
                  background:
                    leverage === lv
                      ? 'rgba(0,144,255,0.15)'
                      : 'rgba(255,255,255,0.04)',
                  color:
                    leverage === lv
                      ? colors.accentBlue
                      : colors.textMuted,
                  border: `1px solid ${
                    leverage === lv
                      ? 'rgba(0,144,255,0.3)'
                      : colors.border
                  }`,
                }}
              >
                {lv}×
              </button>
            ))}
          </div>
        </div>

        {/* Margin */}
        <div>
          <label
            style={{
              fontSize: 10,
              color: colors.textSecondary,
              fontWeight: 700,
              textTransform: 'uppercase',
              marginBottom: 6,
              display: 'block',
            }}
          >
            Margin (USD)
          </label>

          <input
            type="number"
            value={sizeUSD}
            onChange={(e) => setSizeUSD(e.target.value)}
            style={{
              width: '100%',
              padding: 10,
              fontSize: 18,
              fontWeight: 800,
              borderRadius: 10,
              border: `1px solid ${colors.border}`,
              background: colors.bgSecondary,
              color: colors.textPrimary,
            }}
          />
        </div>

        {/* Open Button */}
        <button
          onClick={handleOpen}
          style={{
            padding: '14px',
            borderRadius: 12,
            fontWeight: 900,
            cursor: connected ? 'pointer' : 'not-allowed',
            opacity: connected ? 1 : 0.5,
            color: '#fff',
            background:
              side === 'long'
                ? 'linear-gradient(135deg,#00d4aa,#00a080)'
                : 'linear-gradient(135deg,#ff4d6a,#cc2040)',
          }}
        >
          {side === 'long' ? '↑ Open Long' : '↓ Open Short'} {leverage}× ·{' '}
          {coin.symbol}
        </button>

        {/* Toast */}
        {toast && (
          <div
            style={{
              padding: 10,
              borderRadius: 10,
              fontSize: 12,
              fontWeight: 600,
              background: toast.ok
                ? 'rgba(0,212,170,0.1)'
                : 'rgba(255,77,106,0.1)',
              color: toast.ok ? '#00d4aa' : '#ff4d6a',
            }}
          >
            {toast.msg}
          </div>
        )}
      </div>
    </div>
  );
};

export default FuturesPanel;