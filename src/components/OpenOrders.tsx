import React from 'react';
import { useTheme } from '../context/ThemeContext';
import type { OpenOrder } from '../hooks/useOpenOrders';

// ─── Props ─────────────────────────────────────────────

interface Props {
  openOrders: OpenOrder[];
  closedOrders: OpenOrder[];
  onCancel: (id: string) => void;
}

// ─── Component ─────────────────────────────────────────

const OpenOrders: React.FC<Props> = ({
  openOrders,
  closedOrders,
  onCancel,
}) => {
  const { colors } = useTheme();
  const [tab, setTab] = React.useState<'open' | 'history'>('open');

  const rows =
    tab === 'open' ? openOrders : closedOrders.slice(0, 10);

  const statusColor = (s: string) =>
    s === 'filled'
      ? '#00d4aa'
      : s === 'cancelled'
      ? '#ff4d6a'
      : '#fbbf24';

  return (
    <div
      style={{
        background: colors.bgCard,
        border: `1px solid ${colors.border}`,
        borderRadius: 20,
        overflow: 'hidden',
        marginTop: 20,
      }}
    >
      {/* ─── Tabs ─────────────────────────────────────── */}

      <div
        style={{
          display: 'flex',
          borderBottom: `1px solid ${colors.border}`,
          background: colors.bgSecondary,
        }}
      >
        {(['open', 'history'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              flex: 1,
              padding: '13px 0',
              background: 'transparent',
              border: 'none',
              borderBottom: `2px solid ${
                tab === t ? colors.accentBlue : 'transparent'
              }`,
              color:
                tab === t
                  ? colors.accentBlue
                  : colors.textSecondary,
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
              transition: 'all 0.2s',
            }}
          >
            {t === 'open'
              ? `Open Orders ${
                  openOrders.length > 0
                    ? `(${openOrders.length})`
                    : ''
                }`
              : 'Order History'}
          </button>
        ))}
      </div>

      {/* ─── Header ───────────────────────────────────── */}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '80px 1fr 1fr 1fr 1fr 80px',
          gap: 8,
          padding: '10px 20px',
          fontSize: 10,
          color: colors.textMuted,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        <span>Order ID</span>
        <span>Pair</span>
        <span>Type / Side</span>
        <span>Price</span>
        <span>Amount</span>
        <span>{tab === 'open' ? 'Action' : 'Status'}</span>
      </div>

      {/* ─── Rows ─────────────────────────────────────── */}

      {rows.length === 0 ? (
        <div
          style={{
            padding: '32px 20px',
            textAlign: 'center',
            color: colors.textMuted,
            fontSize: 13,
          }}
        >
          {tab === 'open'
            ? 'No open orders'
            : 'No order history'}
        </div>
      ) : (
        rows.map((order) => (
          <div
            key={order.id}
            style={{
              display: 'grid',
              gridTemplateColumns:
                '80px 1fr 1fr 1fr 1fr 80px',
              gap: 8,
              padding: '12px 20px',
              alignItems: 'center',
              borderBottom: `1px solid ${colors.border}`,
              fontSize: 12,
            }}
          >
            {/* Order ID */}
            <span
              style={{
                color: colors.textMuted,
                fontFamily: 'JetBrains Mono, monospace',
              }}
            >
              #{order.id.slice(0, 6)}
            </span>

            {/* Pair */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: order.color + '22',
                  border: `1px solid ${order.color}44`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  color: order.color,
                  fontWeight: 800,
                }}
              >
                {order.icon}
              </div>

              <span
                style={{
                  fontWeight: 700,
                  color: colors.textPrimary,
                }}
              >
                {order.symbol}/USD
              </span>
            </div>

            {/* Type / Side */}
            <div>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: 4,
                  background:
                    order.side === 'buy'
                      ? 'rgba(0,212,170,0.1)'
                      : 'rgba(255,77,106,0.1)',
                  color:
                    order.side === 'buy'
                      ? '#00d4aa'
                      : '#ff4d6a',
                  textTransform: 'uppercase',
                }}
              >
                {order.side}
              </span>{' '}
              <span
                style={{
                  color: colors.textSecondary,
                  fontSize: 11,
                }}
              >
                {order.type}
              </span>
            </div>

            {/* Price */}
            <span
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontWeight: 600,
                color: colors.textPrimary,
              }}
            >
              $
              {order.price >= 1
                ? order.price.toLocaleString()
                : order.price.toFixed(6)}
            </span>

            {/* Amount */}
            <span
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                color: colors.textSecondary,
              }}
            >
              ${order.amount.toFixed(2)}
            </span>

            {/* Action / Status */}
            {tab === 'open' ? (
              <button
                onClick={() => onCancel(order.id)}
                style={{
                  padding: '4px 10px',
                  background: 'rgba(255,77,106,0.08)',
                  border:
                    '1px solid rgba(255,77,106,0.2)',
                  borderRadius: 6,
                  color: '#ff4d6a',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                Cancel
              </button>
            ) : (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: statusColor(order.status),
                  textTransform: 'capitalize',
                }}
              >
                {order.status}
              </span>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default OpenOrders;