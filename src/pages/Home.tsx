import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useLivePrice } from '../hooks/useLivePrice';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { FilterType } from '../types';
import CoinCard from '../components/CoinCard';

const fmtBig = (n: number) =>
  n >= 1e12
    ? `$${(n / 1e12).toFixed(2)}T`
    : n >= 1e9
    ? `$${(n / 1e9).toFixed(2)}B`
    : `$${(n / 1e6).toFixed(2)}M`;

type View = 'list' | 'heatmap' | 'watchlist';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { colors, isDark } = useTheme();
  const { liveCoins } = useLivePrice(1400);
  const [watchlist, setWatchlist] = useLocalStorage<string[]>('cx_watchlist', []);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [view, setView] = useState<View>('list');
  const [fearGreed] = useState(Math.floor(Math.random() * 60) + 30);

  const toggleWatch = (id: string) =>
    setWatchlist(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );

  const filtered = useMemo(() => {
    let list = [...liveCoins];
    if (search) {
      list = list.filter(
        c =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.symbol.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (filter === 'gainers') {
      list = list
        .filter(c => c.change24h > 0)
        .sort((a, b) => b.change24h - a.change24h);
    }
    if (filter === 'losers') {
      list = list
        .filter(c => c.change24h < 0)
        .sort((a, b) => a.change24h - b.change24h);
    }
    if (filter === 'top10') list = list.slice(0, 10);
    if (view === 'watchlist') list = list.filter(c => watchlist.includes(c.id));
    return list;
  }, [liveCoins, search, filter, view, watchlist]);

  const totalMC = liveCoins.reduce((s, c) => s + c.marketCap, 0);
  const totalVol = liveCoins.reduce((s, c) => s + c.volume24h, 0);
  const avgChange = liveCoins.reduce((s, c) => s + c.change24h, 0) / (liveCoins.length || 1);
  const btcDom = liveCoins[0] ? ((liveCoins[0].marketCap / totalMC) * 100).toFixed(1) : '0';
  const gainers = liveCoins.filter(c => c.change24h > 0).length;

  const fgColor = fearGreed > 60 ? '#00d4aa' : fearGreed > 40 ? '#fbbf24' : '#ff4d6a';
  const fgLabel = fearGreed > 60 ? 'Greed' : fearGreed > 40 ? 'Neutral' : 'Fear';

  /* heatmap tile size */
  const maxMC = Math.max(...liveCoins.map(c => c.marketCap));
  const getHeatBg = (ch: number) =>
    ch >= 5
      ? 'rgba(0,212,170,0.35)'
      : ch >= 2
      ? 'rgba(0,212,170,0.22)'
      : ch >= 0
      ? 'rgba(0,212,170,0.09)'
      : ch >= -2
      ? 'rgba(255,77,106,0.09)'
      : ch >= -5
      ? 'rgba(255,77,106,0.22)'
      : 'rgba(255,77,106,0.38)';

  return (
    <div style={{ minHeight: '100vh', background: colors.bgPrimary, paddingBottom: 80 }}>
      {/* ── Animated Hero ── */}
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: '64px 32px 56px',
          textAlign: 'center',
          background: `linear-gradient(180deg, ${
            isDark ? '#060a12' : '#e8f0ff'
          } 0%, ${colors.bgPrimary} 100%)`,
        }}
      >
        {/* Grid lines */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(rgba(0,144,255,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,144,255,0.04) 1px,transparent 1px)`,
            backgroundSize: '44px 44px',
            pointerEvents: 'none',
          }}
        />

        {/* Glow orbs */}
        {[
          { x: '20%', y: '30%', color: 'rgba(0,144,255,0.12)', size: 500 },
          { x: '75%', y: '60%', color: 'rgba(0,212,170,0.08)', size: 400 },
          { x: '50%', y: '10%', color: 'rgba(167,139,250,0.07)', size: 300 },
        ].map((o, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: o.x,
              top: o.y,
              width: o.size,
              height: o.size,
              borderRadius: '50%',
              background: o.color,
              filter: 'blur(80px)',
              transform: 'translate(-50%,-50%)',
              animation: `orb ${6 + i * 2}s ease-in-out infinite`,
              pointerEvents: 'none',
            }}
          />
        ))}

        {/* Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '6px 16px',
            background: 'rgba(0,144,255,0.1)',
            border: '1px solid rgba(0,144,255,0.2)',
            borderRadius: 20,
            fontSize: 11,
            fontWeight: 700,
            color: '#0090ff',
            marginBottom: 22,
            position: 'relative',
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: '#00d4aa',
              boxShadow: '0 0 8px #00d4aa',
              display: 'inline-block',
              animation: 'pulse 2s infinite',
            }}
          />
          Live Market Data · {liveCoins.length} Assets · Updates every 1.4s
        </div>

        {/* Headline */}
        <h1
          style={{
            fontSize: 62,
            fontWeight: 900,
            letterSpacing: '-2px',
            lineHeight: 1.1,
            marginBottom: 16,
            position: 'relative',
            color: colors.textPrimary,
          }}
        >
          Crypto{' '}
          <span
            style={{
              background: 'linear-gradient(135deg,#0090ff,#00d4aa)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Markets
          </span>
        </h1>
        <p
          style={{
            fontSize: 17,
            color: colors.textSecondary,
            maxWidth: 500,
            margin: '0 auto 32px',
            position: 'relative',
          }}
        >
          Real-time prices, professional charts and one-click trading for top cryptocurrencies
        </p>

        {/* CTA buttons */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', position: 'relative' }}>
          <button
            onClick={() => navigate('/coin/bitcoin')}
            className="btn btn-primary"
            style={{ padding: '12px 28px', fontSize: 14 }}
          >
            Trade Bitcoin →
          </button>
          <button
            onClick={() => navigate('/portfolio')}
            style={{
              padding: '12px 28px',
              fontSize: 14,
              fontWeight: 700,
              background: 'rgba(255,255,255,0.06)',
              border: `1px solid ${colors.border}`,
              borderRadius: 8,
              color: colors.textPrimary,
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            View Portfolio
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1500, margin: '0 auto', padding: '0 28px' }}>
        {/* ── Market Stats ── */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5,1fr)',
            gap: 14,
            margin: '32px 0',
          }}
        >
          {[
            {
              label: 'Total Market Cap',
              value: fmtBig(totalMC),
              icon: '📊',
              color: colors.textPrimary,
              sub: `${gainers}/${liveCoins.length} gainers`,
            },
            {
              label: '24h Volume',
              value: fmtBig(totalVol),
              icon: '📈',
              color: colors.textPrimary,
              sub: 'Global trading volume',
            },
            {
              label: 'Avg 24h Change',
              value: `${avgChange > 0 ? '+' : ''}${avgChange.toFixed(2)}%`,
              icon: '⚡',
              color: avgChange >= 0 ? '#00d4aa' : '#ff4d6a',
              sub: 'Market average',
            },
            {
              label: 'BTC Dominance',
              value: `${btcDom}%`,
              icon: '₿',
              color: '#F7931A',
              sub: 'Bitcoin share',
            },
            {
              label: 'Fear & Greed',
              value: `${fearGreed} — ${fgLabel}`,
              icon: '🧠',
              color: fgColor,
              sub: 'Market sentiment',
            },
          ].map(s => (
            <div
              key={s.label}
              style={{
                background: colors.bgCard,
                border: `1px solid ${colors.border}`,
                borderRadius: 14,
                padding: '18px 20px',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ fontSize: 22, marginBottom: 8 }}>{s.icon}</div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 900,
                  color: s.color,
                  fontFamily: 'JetBrains Mono, monospace',
                  marginBottom: 4,
                }}
              >
                {s.value}
              </div>
              <div
                style={{
                  fontSize: 10,
                  color: colors.textMuted,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom: 2,
                }}
              >
                {s.label}
              </div>
              <div style={{ fontSize: 10, color: colors.textSecondary }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* ── View controls ── */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20,
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <h2
            style={{
              fontSize: 20,
              fontWeight: 800,
              color: colors.textPrimary,
              margin: 0,
            }}
          >
            {view === 'list'
              ? 'All Assets'
              : view === 'heatmap'
              ? 'Market Heatmap'
              : 'My Watchlist ★'}
          </h2>
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { v: 'list', l: '☰ List' },
              { v: 'heatmap', l: '▦ Heatmap' },
              { v: 'watchlist', l: `★ Watch (${watchlist.length})` },
            ].map(btn => (
              <button
                key={btn.v}
                onClick={() => setView(btn.v as View)}
                style={{
                  padding: '7px 16px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif',
                  background: view === btn.v ? 'rgba(0,144,255,0.15)' : 'transparent',
                  color: view === btn.v ? colors.accentBlue : colors.textSecondary,
                  border: `1px solid ${
                    view === btn.v ? 'rgba(0,144,255,0.3)' : colors.border
                  }`,
                  transition: 'all 0.2s',
                }}
              >
                {btn.l}
              </button>
            ))}
          </div>
        </div>

        {/* ── Search + Filters (list/watchlist only) ── */}
        {view !== 'heatmap' && (
          <div
            style={{
              display: 'flex',
              gap: 10,
              marginBottom: 20,
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                flex: 1,
                minWidth: 200,
                display: 'flex',
                alignItems: 'center',
                background: colors.bgCard,
                border: `1px solid ${colors.border}`,
                borderRadius: 10,
                padding: '0 14px',
                gap: 8,
              }}
            >
              <span style={{ fontSize: 14, opacity: 0.5 }}>🔍</span>
              <input
                type="text"
                placeholder="Search coins…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: colors.textPrimary,
                  fontSize: 13,
                  padding: '11px 0',
                  fontFamily: 'Inter, sans-serif',
                }}
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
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
              )}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {(
                [
                  ['all', 'All'],
                  ['gainers', '🚀 Gainers'],
                  ['losers', '📉 Losers'],
                  ['top10', '🏆 Top 10'],
                ] as [FilterType, string][]
              ).map(([val, lbl]) => (
                <button
                  key={val}
                  onClick={() => setFilter(val)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 20,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'Inter, sans-serif',
                    background: filter === val ? 'rgba(0,144,255,0.15)' : 'transparent',
                    color: filter === val ? colors.accentBlue : colors.textSecondary,
                    border: `1px solid ${
                      filter === val ? 'rgba(0,144,255,0.3)' : colors.border
                    }`,
                    transition: 'all 0.2s',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {lbl}
                </button>
              ))}
              <span
                style={{
                  fontSize: 12,
                  color: colors.textMuted,
                  lineHeight: '34px',
                  paddingLeft: 6,
                }}
              >
                {filtered.length} coins
              </span>
            </div>
          </div>
        )}

        {/* ── Heatmap ── */}
        {view === 'heatmap' && (
          <div
            style={{
              background: colors.bgCard,
              border: `1px solid ${colors.border}`,
              borderRadius: 18,
              padding: 22,
              marginBottom: 20,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {liveCoins.map(coin => {
                const ratio = coin.marketCap / maxMC;
                const sz = 80 + (200 - 80) * ratio;
                const isPos = coin.change24h >= 0;
                return (
                  <div
                    key={coin.id}
                    onClick={() => navigate(`/coin/${coin.id}`)}
                    style={{
                      width: sz,
                      height: sz * 0.72,
                      background: getHeatBg(coin.change24h),
                      border: `1px solid ${
                        isPos ? 'rgba(0,212,170,0.2)' : 'rgba(255,77,106,0.2)'
                      }`,
                      borderRadius: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.25s',
                      gap: 3,
                      padding: 6,
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.06)';
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLDivElement).style.transform = 'scale(1)';
                    }}
                  >
                    <span
                      style={{
                        color: coin.color,
                        fontSize: sz > 130 ? 26 : sz > 100 ? 18 : 12,
                        fontWeight: 900,
                      }}
                    >
                      {coin.icon}
                    </span>
                    <span
                      style={{
                        fontSize: sz > 130 ? 12 : 10,
                        fontWeight: 800,
                        color: colors.textPrimary,
                      }}
                    >
                      {coin.symbol}
                    </span>
                    {sz > 100 && (
                      <span
                        style={{
                          fontSize: 10,
                          fontFamily: 'JetBrains Mono, monospace',
                          color: colors.textSecondary,
                        }}
                      >
                        {coin.price >= 1
                          ? `$${coin.price.toLocaleString()}`
                          : `$${coin.price.toFixed(4)}`}
                      </span>
                    )}
                    <span
                      style={{
                        fontSize: sz > 130 ? 12 : 10,
                        fontWeight: 800,
                        color: isPos ? '#00d4aa' : '#ff4d6a',
                        fontFamily: 'JetBrains Mono, monospace',
                      }}
                    >
                      {isPos ? '+' : ''}
                      {coin.change24h.toFixed(2)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Coin List ── */}
        {view !== 'heatmap' && (
          <>
            {/* Table header */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '36px 220px 1fr 110px 1fr 1fr 130px 80px 70px',
                gap: 14,
                padding: '0 22px 10px',
                fontSize: 9,
                color: colors.textMuted,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                borderBottom: `1px solid ${colors.border}`,
                marginBottom: 10,
              }}
            >
              <span>#</span>
              <span>Coin</span>
              <span>Price</span>
              <span>24h %</span>
              <span style={{ textAlign: 'right' }}>Market Cap</span>
              <span style={{ textAlign: 'right' }}>Volume</span>
              <span>7D Chart</span>
              <span>AI Signal</span>
              <span>Watch</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {filtered.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '80px 0',
                    color: colors.textMuted,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 14,
                  }}
                >
                  <span style={{ fontSize: 48 }}>{view === 'watchlist' ? '★' : '🔍'}</span>
                  <p>
                    {view === 'watchlist'
                      ? 'Star coins on the market page to add them here.'
                      : search
                      ? `No results for "${search}"`
                      : 'No coins match your filter.'}
                  </p>
                </div>
              ) : (
                filtered.map((coin, i) => (
                  <CoinCard
                    key={coin.id}
                    coin={coin}
                    rank={i + 1}
                    watchlist={watchlist}
                    onToggleWatch={toggleWatch}
                  />
                ))
              )}
            </div>
          </>
        )}
      </div>

      <style>
        {`
          @keyframes orb {
            0%,100%{transform:translate(-50%,-50%) scale(1);}
            50%{transform:translate(calc(-50% + 30px),calc(-50% - 20px)) scale(1.1);}
          }
          @keyframes pulse {
            0%,100%{opacity:1;transform:scale(1);}
            50%{opacity:.5;transform:scale(1.4);}
          }
          @keyframes fadeUp {
            from{opacity:0;transform:translateY(14px);}
            to{opacity:1;transform:translateY(0);}
          }
          @keyframes ticker {
            from{transform:translateX(0);}
            to{transform:translateX(-50%);}
          }
        `}
      </style>
    </div>
  );
};

export default Home;