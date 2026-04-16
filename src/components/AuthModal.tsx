import React, { useState } from 'react';

import { useTheme } from '../context/ThemeContext';
import { useWallet } from '../context/WalletContext';

const AuthModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { colors } = useTheme();
  const { connect } = useWallet();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [done, setDone] = useState(false);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(10px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: colors.bgCard,
          border: `1px solid ${colors.border}`,
          borderRadius: 24,
          padding: 30,
          width: 420,
          maxWidth: '95vw',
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
            marginBottom: 24,
          }}
        >
          <h2
            style={{
              fontSize: 20,
              fontWeight: 800,
              color: colors.textPrimary,
            }}
          >
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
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

        {/* ───────── SUCCESS STATE ───────── */}
        {done ? (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🎉</div>

            <h3
              style={{
                color: colors.textPrimary,
                marginBottom: 8,
              }}
            >
              Welcome{mode === 'signup' ? ' aboard' : ' back'}!
            </h3>

            <p
              style={{
                color: colors.textSecondary,
                fontSize: 14,
                marginBottom: 24,
              }}
            >
              You are now logged in to CryptoX PRO.
            </p>

            <button
              onClick={onClose}
              style={{
                padding: '12px 32px',
                background: 'linear-gradient(135deg,#0090ff,#0055cc)',
                border: 'none',
                borderRadius: 11,
                color: '#fff',
                fontSize: 14,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Start Trading →
            </button>
          </div>
        ) : (
          /* ───────── FORM ───────── */
          <form
            onSubmit={(e) => {
              e.preventDefault();
              connect();
              setDone(true);
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            {/* NAME (SIGNUP ONLY) */}
            {mode === 'signup' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <label
                  style={{
                    fontSize: 11,
                    color: colors.textSecondary,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Full Name
                </label>

                <input
                  type="text"
                  placeholder="Rajasekar S"
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  required
                  style={{
                    padding: '11px 14px',
                    background: colors.bgSecondary,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 10,
                    color: colors.textPrimary,
                    fontSize: 14,
                    outline: 'none',
                  }}
                />
              </div>
            )}

            {/* EMAIL */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label
                style={{
                  fontSize: 11,
                  color: colors.textSecondary,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                Email
              </label>

              <input
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
                required
                style={{
                  padding: '11px 14px',
                  background: colors.bgSecondary,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 10,
                  color: colors.textPrimary,
                  fontSize: 14,
                  outline: 'none',
                }}
              />
            </div>

            {/* PASSWORD */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label
                style={{
                  fontSize: 11,
                  color: colors.textSecondary,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                Password
              </label>

              <input
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) =>
                  setForm((f) => ({ ...f, password: e.target.value }))
                }
                required
                style={{
                  padding: '11px 14px',
                  background: colors.bgSecondary,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 10,
                  color: colors.textPrimary,
                  fontSize: 14,
                  outline: 'none',
                }}
              />
            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              style={{
                marginTop: 4,
                padding: '13px',
                background: 'linear-gradient(135deg,#0090ff,#0055cc)',
                border: 'none',
                borderRadius: 11,
                color: '#fff',
                fontSize: 14,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 0 20px rgba(0,144,255,0.3)',
              }}
            >
              {mode === 'signin' ? 'Sign In →' : 'Create Account →'}
            </button>

            {/* TOGGLE MODE */}
            <p
              style={{
                textAlign: 'center',
                color: colors.textSecondary,
                fontSize: 12,
              }}
            >
              {mode === 'signin'
                ? "Don't have an account? "
                : 'Already have an account? '}

              <button
                type="button"
                onClick={() =>
                  setMode((m) => (m === 'signin' ? 'signup' : 'signin'))
                }
                style={{
                  background: 'none',
                  border: 'none',
                  color: colors.accentBlue,
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {mode === 'signin' ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthModal;