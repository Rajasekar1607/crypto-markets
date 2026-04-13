import React, { useState, useMemo } from 'react';
import { coins } from '../data/coins';
import type { FilterType } from '../types';
import CoinCard from '../components/CoinCard';
import SearchFilter from '../components/SearchFilter';

const formatNum = (n: number): string => {
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  return `$${n.toFixed(2)}`;
};

const Home: React.FC = () => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] =
    useState<FilterType>('all');

  const filtered = useMemo(() => {
    let list = [...coins];

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.symbol.toLowerCase().includes(q)
      );
    }

    if (filter === 'gainers') {
      list = list
        .filter((c) => c.change24h > 0)
        .sort(
          (a, b) => b.change24h - a.change24h
        );
    }

    if (filter === 'losers') {
      list = list
        .filter((c) => c.change24h < 0)
        .sort(
          (a, b) => a.change24h - b.change24h
        );
    }

    if (filter === 'top10') {
      list = list.slice(0, 10);
    }

    return list;
  }, [search, filter]);

  const totalMarketCap = coins.reduce(
    (s, c) => s + c.marketCap,
    0
  );

  const totalVolume = coins.reduce(
    (s, c) => s + c.volume24h,
    0
  );

  const avgChange =
    coins.reduce((s, c) => s + c.change24h, 0) /
    coins.length;

  return (
    <div style={styles.page}>
      {/* Ticker */}
      <div style={styles.tickerWrapper}>
        <div style={styles.ticker}>
          {[...coins, ...coins].map((c, i) => (
            <span key={i} style={styles.tickerItem}>
              <span
                style={{
                  color: c.color,
                  fontWeight: 700,
                }}
              >
                {c.symbol}
              </span>

              <span
                style={{
                  color: '#f0f4ff',
                  fontFamily:
                    'JetBrains Mono, monospace',
                }}
              >
                {c.price >= 1
                  ? `$${c.price.toLocaleString()}`
                  : `$${c.price.toFixed(4)}`}
              </span>

              <span
                style={{
                  color:
                    c.change24h >= 0
                      ? '#00d4aa'
                      : '#ff4d6a',
                }}
              >
                {c.change24h >= 0 ? '▲' : '▼'}{' '}
                {Math.abs(c.change24h).toFixed(2)}%
              </span>
            </span>
          ))}
        </div>
      </div>

      <div style={styles.container}>
        {/* Hero */}
        <div style={styles.hero}>
          <div style={styles.heroBadge}>
            🌐 Live Market Data
          </div>

          <h1 style={styles.heroTitle}>
            Crypto{' '}
            <span style={{ color: '#0090ff' }}>
              Market
            </span>
          </h1>

          <p style={styles.heroSub}>
            Real-time prices, charts and trading
            for 10+ cryptocurrencies
          </p>
        </div>

        {/* Stats */}
        <div style={styles.statsGrid}>
          {[
            {
              label: 'Total Market Cap',
              value: formatNum(totalMarketCap),
              icon: '📊',
            },
            {
              label: '24h Volume',
              value: formatNum(totalVolume),
              icon: '📈',
            },
            {
              label: 'Avg 24h Change',
              value: `${
                avgChange > 0 ? '+' : ''
              }${avgChange.toFixed(2)}%`,
              icon: '⚡',
            },
            {
              label: 'Listed Coins',
              value: `${coins.length}`,
              icon: '🪙',
            },
          ].map((s) => (
            <div
              key={s.label}
              style={styles.statCard}
            >
              <span style={styles.statIcon}>
                {s.icon}
              </span>
              <div style={styles.statValue}>
                {s.value}
              </div>
              <div style={styles.statLabel}>
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* Table Header */}
        <div style={styles.tableHeader}>
          <span style={{ width: 40 }}>#</span>
          <span style={{ flex: 2 }}>Coin</span>
          <span style={{ flex: 1 }}>Price</span>
          <span style={{ width: 100 }}>24h %</span>
          <span style={{ flex: 1, textAlign: 'right' }}>
            Market Cap
          </span>
          <span style={{ flex: 1, textAlign: 'right' }}>
            Volume (24h)
          </span>
          <span style={{ width: 120 }}>
            7D Chart
          </span>
          <span style={{ width: 80 }} />
        </div>

        <SearchFilter
          search={search}
          onSearch={setSearch}
          filter={filter}
          onFilter={setFilter}
          totalResults={filtered.length}
        />

        {/* Coin List */}
        <div style={styles.coinList}>
          {filtered.length === 0 ? (
            <div style={styles.noResults}>
              <span style={{ fontSize: 48 }}>
                🔍
              </span>
              <p>
                No coins found matching "{search}"
              </p>
            </div>
          ) : (
            filtered.map((coin, i) => (
              <CoinCard
                key={coin.id}
                coin={coin}
                rank={i + 1}
              />
            ))
          )}
        </div>
      </div>

      {/* Animation */}
      <style>{`
        @keyframes tickerMove {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    paddingBottom: 80,
  },

  tickerWrapper: {
    background: '#0d1117',
    borderBottom:
      '1px solid rgba(255,255,255,0.05)',
    overflow: 'hidden',
    height: 38,
    display: 'flex',
    alignItems: 'center',
  },

  ticker: {
    display: 'flex',
    gap: 48,
    whiteSpace: 'nowrap',
    animation: 'tickerMove 30s linear infinite',
    paddingLeft: '100%',
  },

  tickerItem: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 12,
    fontWeight: 500,
  },

  container: {
    maxWidth: 1400,
    margin: '0 auto',
    padding: '40px 32px',
  },

  hero: {
    textAlign: 'center',
    marginBottom: 48,
  },

  heroBadge: {
    display: 'inline-block',
    padding: '6px 16px',
    background: 'rgba(0,144,255,0.1)',
    border: '1px solid rgba(0,144,255,0.2)',
    borderRadius: 20,
    color: '#0090ff',
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 20,
  },

  heroTitle: {
    fontSize: 56,
    fontWeight: 900,
    color: '#f0f4ff',
    letterSpacing: '-1px',
    marginBottom: 12,
  },

  heroSub: {
    fontSize: 18,
    color: '#8892a4',
    maxWidth: 480,
    margin: '0 auto',
  },

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 16,
    marginBottom: 40,
  },

  statCard: {
    background: '#0f1520',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: 16,
    padding: '20px 24px',
    textAlign: 'center',
    transition: 'all 0.2s',
  },

  statIcon: {
    fontSize: 24,
    display: 'block',
    marginBottom: 8,
  },

  statValue: {
    fontSize: 22,
    fontWeight: 800,
    color: '#f0f4ff',
    marginBottom: 4,
    fontFamily: 'JetBrains Mono, monospace',
  },

  statLabel: {
    fontSize: 12,
    color: '#8892a4',
    fontWeight: 500,
  },

  tableHeader: {
    display: 'grid',
    gridTemplateColumns:
      '40px 200px 1fr 100px 1fr 1fr 120px 80px',
    gap: 16,
    padding: '0 24px 12px',
    fontSize: 11,
    color: '#4a5568',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    borderBottom:
      '1px solid rgba(255,255,255,0.05)',
    marginBottom: 16,
  },

  coinList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },

  noResults: {
    textAlign: 'center',
    padding: '80px 0',
    color: '#8892a4',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
  },
};

export default Home;