import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { useTheme } from '../context/ThemeContext';
import { useWallet } from '../context/WalletContext';
import { useCurrency, type Currency } from '../context/CurrencyContext';
import { useLivePrice } from '../hooks/useLivePrice';

import WalletModal from './WalletModal';
import AuthModal from './AuthModal';

/* ───────────────────────── CONFIG ───────────────────────── */

const NAV = [
  { label: 'Market', path: '/' },
  { label: 'Portfolio', path: '/portfolio' },
  { label: 'Analytics', path: '/analytics' },
  { label: 'News', path: '/news' },
  { label: '🏆 Leaders', path: '/leaderboard' },
];

const CURRENCIES: Currency[] = ['USD', 'EUR', 'INR', 'BTC'];

/* ───────────────────────── COMPONENT ───────────────────────── */

const Navbar: React.FC = () => {
  const { colors, isDark, toggleTheme } = useTheme();
  const { connected, usdBalance } = useWallet();
  const { currency, setCurrency } = useCurrency();
  const { liveCoins } = useLivePrice(1600);
  const { pathname } = useLocation();

  const [showWallet, setShowWallet] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [notifs, setNotifs] = useState(3);
  const [scrolled, setScrolled] = useState(false);

  /* ───────────────────────── SCROLL STATE ───────────────────────── */

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);

    return () =>
      window.removeEventListener('scroll', handleScroll);
  }, []);

  /* ───────────────────────── LIVE COINS ───────────────────────── */

  const btc = liveCoins.find((c) => c.id === 'bitcoin');
  const eth = liveCoins.find((c) => c.id === 'ethereum');

  return (
    <>
      {/* ─────────────── LIVE TICKER ─────────────── */}
      <div
        style={{
          background: colors.bgSecondary,
          borderBottom: `1px solid ${colors.border}`,
          height: 36,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: 40,
            whiteSpace: 'nowrap',
            animation: 'ticker 35s linear infinite',
            paddingLeft: '100%',
          }}
        >
          {[...liveCoins, ...liveCoins].map((c, i) => (
            <span
              key={i}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                fontSize: 11,
                fontWeight: 500,
              }}
            >
              <span
                style={{
                  color: c.color,
                  fontWeight: 800,
                }}
              >
                {c.symbol}
              </span>

              <span
                style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  color: colors.textPrimary,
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
                  fontWeight: 700,
                }}
              >
                {c.change24h >= 0 ? '▲' : '▼'}
                {Math.abs(c.change24h).toFixed(2)}%
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* ─────────────── MAIN NAV ─────────────── */}
      <nav
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          height: 60,
          background: scrolled
            ? `${colors.bgSecondary}f5`
            : `${colors.bgSecondary}cc`,
          borderBottom: `1px solid ${colors.border}`,
          backdropFilter: 'blur(24px)',
          transition: 'all 0.3s',
          gap: 12,
        }}
      >
        {/* ───── LOGO ───── */}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            textDecoration: 'none',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              background:
                'linear-gradient(135deg,#0090ff,#0055cc)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: 16,
              fontWeight: 900,
              boxShadow:
                '0 0 16px rgba(0,144,255,.45)',
            }}
          >
            ₿
          </div>

          <div>
            <div
              style={{
                fontSize: 17,
                fontWeight: 900,
                color: colors.textPrimary,
                letterSpacing: '-0.5px',
                lineHeight: 1,
              }}
            >
              Crypto
              <span style={{ color: colors.accentBlue }}>
                X
              </span>{' '}
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 900,
                  marginLeft: 3,
                  background:
                    'linear-gradient(90deg,#0090ff,#00d4aa)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                PRO
              </span>
            </div>

            <div
              style={{
                fontSize: 8,
                color: colors.textMuted,
                fontWeight: 600,
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
              }}
            >
              Advanced Trading
            </div>
          </div>
        </Link>

        {/* ───── BTC / ETH CHIPS ───── */}
        <div
          style={{
            display: 'flex',
            gap: 6,
            flexShrink: 0,
          }}
        >
          {[btc, eth]
            .filter(Boolean)
            .map(
              (coin) =>
                coin && (
                  <div
                    key={coin.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '3px 10px',
                      background: `${coin.color}10`,
                      border: `1px solid ${coin.color}28`,
                      borderRadius: 20,
                      fontSize: 10,
                    }}
                  >
                    <span
                      style={{
                        color: coin.color,
                        fontWeight: 800,
                      }}
                    >
                      {coin.icon}
                    </span>

                    <span
                      style={{
                        fontFamily:
                          'JetBrains Mono, monospace',
                        fontWeight: 700,
                        color:
                          coin.flash === 'up'
                            ? '#00d4aa'
                            : coin.flash === 'down'
                            ? '#ff4d6a'
                            : colors.textPrimary,
                      }}
                    >
                      ${coin.price.toLocaleString()}
                    </span>

                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 700,
                        color:
                          coin.change24h >= 0
                            ? '#00d4aa'
                            : '#ff4d6a',
                      }}
                    >
                      {coin.change24h >= 0 ? '▲' : '▼'}
                      {Math.abs(
                        coin.change24h
                      ).toFixed(2)}
                      %
                    </span>
                  </div>
                )
            )}
        </div>

        {/* ───── NAV LINKS ───── */}
        <div
          style={{
            display: 'flex',
            gap: 2,
            flex: 1,
            justifyContent: 'center',
          }}
        >
          {NAV.map(({ label, path }) => (
            <Link
              key={label}
              to={path}
              style={{
                padding: '5px 12px',
                textDecoration: 'none',
                fontSize: 12,
                fontWeight: 600,
                color:
                  pathname === path
                    ? colors.accentBlue
                    : colors.textSecondary,
                borderBottom: `2px solid ${
                  pathname === path
                    ? colors.accentBlue
                    : 'transparent'
                }`,
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
              }}
            >
              {label}
            </Link>
          ))}
        </div>

        {/* ───── RIGHT ACTIONS ───── */}
        <div
          style={{
            display: 'flex',
            gap: 6,
            alignItems: 'center',
            flexShrink: 0,
          }}
        >
          {/* Currency */}
          <div style={{ display: 'flex', gap: 2 }}>
            {CURRENCIES.map((c) => (
              <button
                key={c}
                onClick={() => setCurrency(c)}
                style={{
                  padding: '3px 7px',
                  borderRadius: 5,
                  fontSize: 9,
                  fontWeight: 700,
                  cursor: 'pointer',
                  background:
                    currency === c
                      ? 'rgba(0,144,255,0.15)'
                      : 'transparent',
                  color:
                    currency === c
                      ? colors.accentBlue
                      : colors.textMuted,
                  border: `1px solid ${
                    currency === c
                      ? 'rgba(0,144,255,0.3)'
                      : colors.border
                  }`,
                }}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Theme */}
          <button
            onClick={toggleTheme}
            style={{
              background:
                'rgba(255,255,255,0.05)',
              border: `1px solid ${colors.border}`,
              borderRadius: 7,
              padding: '6px 9px',
              cursor: 'pointer',
            }}
          >
            {isDark ? '☀️' : '🌙'}
          </button>

          {/* Notifications */}
          <button
            onClick={() => setNotifs(0)}
            style={{
              position: 'relative',
              background:
                'rgba(255,255,255,0.05)',
              border: `1px solid ${colors.border}`,
              borderRadius: 7,
              padding: '6px 9px',
              cursor: 'pointer',
            }}
          >
            🔔
            {notifs > 0 && (
              <div
                style={{
                  position: 'absolute',
                  top: -5,
                  right: -5,
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  background: '#ff4d6a',
                  color: '#fff',
                  fontSize: 8,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {notifs}
              </div>
            )}
          </button>

          {/* Wallet */}
          {connected ? (
            <button
              onClick={() => setShowWallet(true)}
              style={{
                padding: '6px 12px',
                background: 'rgba(0,212,170,0.1)',
                border:
                  '1px solid rgba(0,212,170,0.25)',
                borderRadius: 7,
                color: '#00d4aa',
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              💼 ${usdBalance.toFixed(2)}
            </button>
          ) : (
            <button
              onClick={() => setShowAuth(true)}
              style={{
                padding: '6px 12px',
                background:
                  'rgba(0,144,255,0.08)',
                border:
                  '1px solid rgba(0,144,255,0.25)',
                borderRadius: 7,
                color: colors.accentBlue,
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              Sign In
            </button>
          )}

          {/* Connect */}
          <button
            onClick={() => setShowWallet(true)}
            className="btn btn-primary"
            style={{
              padding: '7px 14px',
              fontSize: 11,
            }}
          >
            {connected
              ? '🔗 Connected'
              : 'Connect Wallet'}
          </button>
        </div>
      </nav>

      {showWallet && (
        <WalletModal onClose={() => setShowWallet(false)} />
      )}

      {showAuth && (
        <AuthModal onClose={() => setShowAuth(false)} />
      )}
    </>
  );
};

export default Navbar;