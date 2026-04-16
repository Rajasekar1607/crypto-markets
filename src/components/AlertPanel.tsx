import React, { useState } from 'react';
import { useAlerts } from '../context/AlertContext';
import { useTheme } from '../context/ThemeContext';
import type { Coin } from '../types';

// ─── Types ───────────────────────────────────────────────

interface Props {
  coin: Coin;
  currentPrice: number;
}

// ─── Component ──────────────────────────────────────────

const AlertPanel: React.FC<Props> = ({
  coin,
  currentPrice,
}) => {
  const { alerts, addAlert, removeAlert } = useAlerts();
  const { colors } = useTheme();

  const [price, setPrice] = useState('');
  const [direction, setDirection] = useState<
    'above' | 'below'
  >('above');

  const coinAlerts = alerts.filter(
    (a) => a.coinId === coin.id
  );

  return (
    <div
      style={{
        background: colors.bgCard,
        border: `1px solid ${colors.border}`,
        borderRadius: 20,
        padding: 20,
      }}
    >
      {/* ─── Header ───────────────────────────── */}
      <h3
        style={{
          fontSize: 15,
          fontWeight: 700,
          color: colors.textPrimary,
          marginBottom: 16,
        }}
      >
        🔔 Price Alerts
      </h3>

      {/* ─── Add Alert ───────────────────────── */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          marginBottom: 16,
          flexWrap: 'wrap',
        }}
      >
        <select
          value={direction}
          onChange={(e) =>
            setDirection(
              e.target.value as 'above' | 'below'
            )
          }
          style={{
            padding: '8px 12px',
            background: colors.bgSecondary,
            border: `1px solid ${colors.border}`,
            borderRadius: 8,
            color: colors.textPrimary,
            fontSize: 13,
            fontFamily: 'Inter, sans-serif',
            outline: 'none',
          }}
        >
          <option value="above">Price rises above</option>
          <option value="below">Price drops below</option>
        </select>

        <input
          type="number"
          placeholder={`e.g. ${(
            currentPrice * 1.05
          ).toFixed(2)}`}
          value={price}
          onChange={(e) =>
            setPrice(e.target.value)
          }
          style={{
            flex: 1,
            minWidth: 100,
            padding: '8px 12px',
            background: colors.bgSecondary,
            border: `1px solid ${colors.border}`,
            borderRadius: 8,
            color: colors.textPrimary,
            fontSize: 13,
            fontFamily: 'Inter, sans-serif',
            outline: 'none',
          }}
        />

        <button
          onClick={() => {
            const n = parseFloat(price);

            if (!isNaN(n) && n > 0) {
              addAlert(
                coin.id,
                coin.symbol,
                n,
                direction
              );
              setPrice('');
            }
          }}
          style={{
            padding: '8px 16px',
            background: 'rgba(0,144,255,0.15)',
            border: '1px solid rgba(0,144,255,0.3)',
            borderRadius: 8,
            color: colors.accentBlue,
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          + Set Alert
        </button>
      </div>

      {/* ─── Alert List ───────────────────────── */}
      {coinAlerts.length === 0 ? (
        <div
          style={{
            color: colors.textMuted,
            fontSize: 13,
            textAlign: 'center',
            padding: '12px 0',
          }}
        >
          No alerts set for {coin.symbol}
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          {coinAlerts.map((alert) => (
            <div
              key={alert.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 12px',
                background: alert.triggered
                  ? 'rgba(0,212,170,0.08)'
                  : colors.bgSecondary,
                border: `1px solid ${
                  alert.triggered
                    ? 'rgba(0,212,170,0.2)'
                    : colors.border
                }`,
                borderRadius: 8,
              }}
            >
              <span style={{ fontSize: 14 }}>
                {alert.triggered ? '✅' : '🔔'}
              </span>

              <span
                style={{
                  fontSize: 13,
                  color: colors.textPrimary,
                  flex: 1,
                }}
              >
                {alert.direction === 'above'
                  ? '↑ Above'
                  : '↓ Below'}{' '}
                <strong>
                  ${alert.targetPrice.toLocaleString()}
                </strong>
              </span>

              {alert.triggered && (
                <span
                  style={{
                    fontSize: 11,
                    color: '#00d4aa',
                    fontWeight: 600,
                  }}
                >
                  TRIGGERED
                </span>
              )}

              <button
                onClick={() =>
                  removeAlert(alert.id)
                }
                style={{
                  background: 'none',
                  border: 'none',
                  color: colors.textMuted,
                  cursor: 'pointer',
                  fontSize: 14,
                }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AlertPanel;