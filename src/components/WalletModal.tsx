import React, { useState } from 'react';

import { useWallet } from '../context/WalletContext';
import { useTheme } from '../context/ThemeContext';

/* ───────────────────────── CONFIG ───────────────────────── */

const WALLETS = [
  { name: 'MetaMask', icon: '🦊', color: '#F7931A' },
  { name: 'Coinbase Wallet', icon: '🔵', color: '#0052FF' },
  { name: 'WalletConnect', icon: '🔗', color: '#3B99FC' },
  { name: 'Phantom', icon: '👻', color: '#AB9FF2' },
];

/* ───────────────────────── COMPONENT ───────────────────────── */

const WalletModal: React.FC<{ onClose: () => void }> = ({
  onClose,
}) => {
  const { colors } = useTheme();
  const {
    connected,
    connect,
    disconnect,
    usdBalance,
    holdings,
    deposit,
    withdraw,
  } = useWallet();

  const [tab, setTab] = useState<
    'overview' | 'deposit' | 'withdraw'
  >('overview');

  const [amount, setAmount] = useState('');

  /* ───────────────────────── STYLES ───────────────────────── */

  const overlayStyle: React.CSSProperties = {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.75)',
    backdropFilter: 'blur(10px)',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div
        style={{
          background: colors.bgCard,
          border: `1px solid ${colors.border}`,
          borderRadius: 24,
          padding: 28,
          width: 420,
          maxWidth: '95vw',
          maxHeight: '90vh',
          overflowY: 'auto',
          animation: 'fadeUp 0.25s ease both',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ───────── HEADER ───────── */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 22,
          }}
        >
          <h2
            style={{
              fontSize: 18,
              fontWeight: 800,
              color: colors.textPrimary,
            }}
          >
            {connected ? 'My Wallet' : 'Connect Wallet'}
          </h2>

          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: colors.textSecondary,
              fontSize: 18,
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>

        {/* ───────── NOT CONNECTED ───────── */}
        {!connected ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p
              style={{
                color: colors.textSecondary,
                fontSize: 13,
                marginBottom: 8,
              }}
            >
              Connect a wallet to start trading with $10,000 simulated USD.
            </p>

            {WALLETS.map((w) => (
              <button
                key={w.name}
                onClick={connect}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '13px 16px',
                  background: colors.bgSecondary,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 12,
                  cursor: 'pointer',
                  width: '100%',
                  transition: 'all 0.2s',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                <span style={{ fontSize: 24 }}>{w.icon}</span>
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: colors.textPrimary,
                  }}
                >
                  {w.name}
                </span>
                <span
                  style={{
                    marginLeft: 'auto',
                    color: colors.textMuted,
                  }}
                >
                  ›
                </span>
              </button>
            ))}
          </div>
        ) : (
          <>
            {/* ───────── BALANCE CARD ───────── */}
            <div
              style={{
                background: colors.bgSecondary,
                border: `1px solid ${colors.borderAccent}`,
                borderRadius: 14,
                padding: '18px 20px',
                marginBottom: 18,
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: colors.textSecondary,
                  marginBottom: 5,
                }}
              >
                Available Balance
              </div>

              <div
                style={{
                  fontSize: 32,
                  fontWeight: 900,
                  color: colors.textPrimary,
                  fontFamily: 'JetBrains Mono, monospace',
                }}
              >
                $
                {usdBalance.toLocaleString('en', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </div>

            {/* ───────── TABS ───────── */}
            <div
              style={{
                display: 'flex',
                gap: 6,
                marginBottom: 16,
              }}
            >
              {(['overview', 'deposit', 'withdraw'] as const).map(
                (t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    style={{
                      flex: 1,
                      padding: '8px 0',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                      background:
                        tab === t
                          ? 'rgba(0,144,255,0.15)'
                          : 'transparent',
                      color:
                        tab === t
                          ? colors.accentBlue
                          : colors.textSecondary,
                      border: `1px solid ${
                        tab === t
                          ? 'rgba(0,144,255,0.3)'
                          : colors.border
                      }`,
                    }}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                )
              )}
            </div>

            {/* ───────── OVERVIEW ───────── */}
            {tab === 'overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {holdings.map((h) => (
                  <div
                    key={h.coinId}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 12px',
                      background: colors.bgSecondary,
                      borderRadius: 10,
                    }}
                  >
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        background: h.color + '22',
                        border: `1px solid ${h.color}44`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <span
                        style={{
                          color: h.color,
                          fontWeight: 700,
                        }}
                      >
                        {h.icon}
                      </span>
                    </div>

                    <div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: colors.textPrimary,
                        }}
                      >
                        {h.name}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: colors.textSecondary,
                        }}
                      >
                        {h.amount.toFixed(6)} {h.symbol}
                      </div>
                    </div>

                    <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: colors.textPrimary,
                          fontFamily: 'JetBrains Mono, monospace',
                        }}
                      >
                        ${(h.amount * h.avgBuyPrice).toFixed(2)}
                      </div>
                      <div
                        style={{
                          fontSize: 10,
                          color: colors.textMuted,
                        }}
                      >
                        Avg ${h.avgBuyPrice.toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ───────── DEPOSIT / WITHDRAW ───────── */}
            {(tab === 'deposit' || tab === 'withdraw') && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <input
                  type="number"
                  placeholder="Amount (USD)"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  style={{
                    padding: '11px 14px',
                    background: colors.bgSecondary,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 10,
                    color: colors.textPrimary,
                    fontSize: 15,
                    outline: 'none',
                  }}
                />

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {[500, 1000, 5000, 10000].map((a) => (
                    <button
                      key={a}
                      onClick={() => setAmount(String(a))}
                      style={{
                        padding: '5px 12px',
                        background: 'rgba(255,255,255,0.04)',
                        border: `1px solid ${colors.border}`,
                        borderRadius: 6,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        color: colors.textSecondary,
                      }}
                    >
                      ${a.toLocaleString()}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => {
                    const n = parseFloat(amount);
                    if (!isNaN(n) && n > 0) {
                      tab === 'deposit'
                        ? deposit(n)
                        : withdraw(n);
                      setAmount('');
                    }
                  }}
                  style={{
                    padding: '12px',
                    background:
                      tab === 'deposit'
                        ? 'linear-gradient(135deg,#00d4aa,#00a080)'
                        : 'linear-gradient(135deg,#ff4d6a,#cc2040)',
                    border: 'none',
                    borderRadius: 11,
                    color: '#fff',
                    fontSize: 14,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {tab === 'deposit'
                    ? '+ Deposit USD'
                    : '- Withdraw USD'}
                </button>
              </div>
            )}

            {/* ───────── DISCONNECT ───────── */}
            <button
              onClick={() => {
                disconnect();
                onClose();
              }}
              style={{
                marginTop: 18,
                width: '100%',
                padding: '9px',
                background: 'rgba(255,77,106,0.07)',
                border: '1px solid rgba(255,77,106,0.2)',
                borderRadius: 9,
                color: '#ff4d6a',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Disconnect
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default WalletModal;