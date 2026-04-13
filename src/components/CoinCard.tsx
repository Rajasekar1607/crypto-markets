import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { Coin } from '../types';
import {
  LineChart,
  Line,
  ResponsiveContainer,
} from 'recharts';

interface CoinCardProps {
  coin: Coin;
  rank: number;
}

const formatNum = (n: number): string => {
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toFixed(2)}`;
};

const CoinCard: React.FC<CoinCardProps> = ({
  coin,
  rank,
}) => {
  const navigate = useNavigate();
  const isPositive = coin.change24h >= 0;

  return (
    <div
      onClick={() => navigate(`/coin/${coin.id}`)}
      style={styles.card}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.background = '#141c2e';
        el.style.borderColor =
          'rgba(0,144,255,0.3)';
        el.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.background = '#0f1520';
        el.style.borderColor =
          'rgba(255,255,255,0.06)';
        el.style.transform = 'translateY(0)';
      }}
    >
      {/* Rank */}
      <div style={styles.rank}>#{rank}</div>

      {/* Coin Info */}
      <div style={styles.coinInfo}>
        <div
          style={{
            ...styles.iconCircle,
            background: coin.color + '22',
            border: `1px solid ${coin.color}44`,
          }}
        >
          <span
            style={{
              color: coin.color,
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            {coin.icon}
          </span>
        </div>

        <div>
          <div style={styles.coinName}>
            {coin.name}
          </div>
          <div style={styles.coinSymbol}>
            {coin.symbol}
          </div>
        </div>
      </div>

      {/* Price */}
      <div style={styles.priceCol}>
        <div style={styles.price} className="mono">
          {coin.price >= 1
            ? `$${coin.price.toLocaleString()}`
            : `$${coin.price.toFixed(4)}`}
        </div>
      </div>

      {/* 24h Change */}
      <div
        style={{
          ...styles.changeBadge,
          background: isPositive
            ? 'rgba(0,212,170,0.1)'
            : 'rgba(255,77,106,0.1)',
          color: isPositive
            ? '#00d4aa'
            : '#ff4d6a',
          border: `1px solid ${
            isPositive
              ? 'rgba(0,212,170,0.2)'
              : 'rgba(255,77,106,0.2)'
          }`,
        }}
      >
        {isPositive ? '▲' : '▼'}{' '}
        {Math.abs(coin.change24h).toFixed(2)}%
      </div>

      {/* Market Cap */}
      <div style={styles.metaCol}>
        <div style={styles.metaValue}>
          {formatNum(coin.marketCap)}
        </div>
        <div style={styles.metaLabel}>
          Market Cap
        </div>
      </div>

      {/* Volume */}
      <div style={styles.metaCol}>
        <div style={styles.metaValue}>
          {formatNum(coin.volume24h)}
        </div>
        <div style={styles.metaLabel}>
          24h Volume
        </div>
      </div>

      {/* Mini Chart */}
      <div style={styles.chartCol}>
        <ResponsiveContainer width="100%" height={46}>
          <LineChart data={coin.chartData}>
            <Line
              type="monotone"
              dataKey="price"
              stroke={
                isPositive
                  ? '#00d4aa'
                  : '#ff4d6a'
              }
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* CTA */}
      <button
        style={styles.tradeBtn}
        onClick={(e) => {
          e.stopPropagation();
          navigate(`/coin/${coin.id}`);
        }}
      >
        Trade
      </button>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  card: {
    display: 'grid',
    gridTemplateColumns:
      '40px 200px 1fr 100px 1fr 1fr 120px 80px',
    alignItems: 'center',
    gap: 16,
    padding: '16px 24px',
    background: '#0f1520',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: 12,
    cursor: 'pointer',
    transition: 'all 0.25s ease',
    animation: 'fadeInUp 0.4s ease both',
  },

  rank: {
    color: '#4a5568',
    fontSize: 13,
    fontWeight: 600,
  },

  coinInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },

  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  coinName: {
    fontSize: 15,
    fontWeight: 700,
    color: '#f0f4ff',
  },

  coinSymbol: {
    fontSize: 12,
    color: '#8892a4',
    marginTop: 2,
    fontWeight: 500,
  },

  priceCol: {},

  price: {
    fontSize: 15,
    fontWeight: 700,
    color: '#f0f4ff',
  },

  changeBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '5px 12px',
    borderRadius: 20,
    fontSize: 13,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },

  metaCol: {
    textAlign: 'right',
  },

  metaValue: {
    fontSize: 13,
    fontWeight: 600,
    color: '#f0f4ff',
  },

  metaLabel: {
    fontSize: 11,
    color: '#4a5568',
    marginTop: 2,
  },

  chartCol: {
    width: 120,
  },

  tradeBtn: {
    padding: '7px 16px',
    background: 'rgba(0,144,255,0.1)',
    border: '1px solid rgba(0,144,255,0.3)',
    borderRadius: 8,
    color: '#0090ff',
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.2s',
    whiteSpace: 'nowrap',
  },
};

export default CoinCard;