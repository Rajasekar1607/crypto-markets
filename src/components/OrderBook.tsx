import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

// ─── Types ───────────────────────────────────────────────

interface Props {
  price: number;
  symbol: string;
}

interface Order {
  price: number;
  amount: number;
  total: number;
  depth: number;
}

// ─── Data Generator ──────────────────────────────────────

const generateOrders = (
  base: number,
  side: 'bid' | 'ask',
  count = 10
): Order[] => {
  let accum = 0;

  return Array.from({ length: count }, (_, i) => {
    const p =
      side === 'ask'
        ? parseFloat(
            (
              base *
              (1 + (i + 1) * 0.0015)
            ).toFixed(base >= 1 ? 2 : 6)
          )
        : parseFloat(
            (
              base *
              (1 - (i + 1) * 0.0015)
            ).toFixed(base >= 1 ? 2 : 6)
          );

    const amt = parseFloat(
      (Math.random() * 2 + 0.1).toFixed(4)
    );

    accum += amt;

    return {
      price: p,
      amount: amt,
      total: parseFloat((p * amt).toFixed(2)),
      depth: accum,
    };
  });
};

// ─── Component ──────────────────────────────────────────

const OrderBook: React.FC<Props> = ({
  price,
}) => {
  const { colors } = useTheme();

  const [asks, setAsks] = useState<Order[]>(() =>
    generateOrders(price, 'ask').reverse()
  );

  const [bids, setBids] = useState<Order[]>(() =>
    generateOrders(price, 'bid')
  );

  // ─── Live Updates ─────────────────────────────────────

  useEffect(() => {
    const t = setInterval(() => {
      setAsks(generateOrders(price, 'ask').reverse());
      setBids(generateOrders(price, 'bid'));
    }, 2000);

    return () => clearInterval(t);
  }, [price]);

  // ─── Depth Calculation ───────────────────────────────

  const maxDepth = Math.max(
    ...asks.map((o) => o.depth),
    ...bids.map((o) => o.depth)
  );

  // ─── Row Component ───────────────────────────────────

  const Row = ({
    order,
    side,
  }: {
    order: Order;
    side: 'bid' | 'ask';
  }) => (
    <div
      style={{
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gap: 4,
        padding: '4px 10px',
        fontSize: 12,
      }}
    >
      {/* Depth Background */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          right: 0,
          width: `${(order.depth / maxDepth) * 100}%`,
          background:
            side === 'bid'
              ? 'rgba(0,212,170,0.06)'
              : 'rgba(255,77,106,0.06)',
          transition: 'width 0.4s ease',
        }}
      />

      {/* Price */}
      <span
        style={{
          color:
            side === 'bid' ? '#00d4aa' : '#ff4d6a',
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 600,
          position: 'relative',
        }}
      >
        {order.price >= 1
          ? order.price.toFixed(2)
          : order.price.toFixed(6)}
      </span>

      {/* Amount */}
      <span
        style={{
          color: colors.textPrimary,
          fontFamily: 'JetBrains Mono, monospace',
          textAlign: 'center',
          position: 'relative',
        }}
      >
        {order.amount}
      </span>

      {/* Total */}
      <span
        style={{
          color: colors.textSecondary,
          fontFamily: 'JetBrains Mono, monospace',
          textAlign: 'right',
          position: 'relative',
        }}
      >
        {order.total.toFixed(2)}
      </span>
    </div>
  );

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
        Order Book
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
        <span>Price (USD)</span>
        <span style={{ textAlign: 'center' }}>
          Amount
        </span>
        <span style={{ textAlign: 'right' }}>
          Total
        </span>
      </div>

      {/* ─── Asks ─────────────────────────────── */}
      <div style={{ marginBottom: 2 }}>
        {asks.map((o, i) => (
          <Row key={i} order={o} side="ask" />
        ))}
      </div>

      {/* ─── Spread ───────────────────────────── */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '8px 10px',
          background: colors.bgSecondary,
          borderTop: `1px solid ${colors.border}`,
          borderBottom: `1px solid ${colors.border}`,
          margin: '4px 0',
        }}
      >
        <span
          style={{
            fontSize: 18,
            fontWeight: 900,
            color: colors.textPrimary,
            fontFamily: 'JetBrains Mono, monospace',
          }}
        >
          {price >= 1
            ? `$${price.toLocaleString()}`
            : `$${price.toFixed(6)}`}
        </span>

        <span
          style={{
            fontSize: 11,
            color: colors.textMuted,
          }}
        >
          Spread: $
          {(price * 0.003).toFixed(
            price >= 1 ? 2 : 6
          )}
        </span>
      </div>

      {/* ─── Bids ─────────────────────────────── */}
      <div>
        {bids.map((o, i) => (
          <Row key={i} order={o} side="bid" />
        ))}
      </div>
    </div>
  );
};

export default OrderBook;