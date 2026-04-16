import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useWallet } from '../context/WalletContext';

interface Props {
  onDone: () => void;
}

const STEPS = [
  {
    icon: '👋',
    title: 'Welcome to CryptoX PRO',
    body:
      "The most advanced crypto trading simulator. Let's set you up in seconds.",
  },
  {
    icon: '💼',
    title: 'Connect Your Wallet',
    body:
      'Get $10,000 simulated USD to practice real trading strategies risk-free.',
  },
  {
    icon: '📺',
    title: 'Live TradingView Charts',
    body:
      'Access professional candlestick charts with RSI, MACD, and Bollinger Bands.',
  },
  {
    icon: '📉',
    title: 'Trade Futures',
    body:
      'Go long or short with up to 125× leverage. Set your liquidation price upfront.',
  },
  {
    icon: '🚀',
    title: "You're All Set!",
    body:
      'Track your P&L, compete on the leaderboard, and get real-time price alerts.',
  },
];

const OnboardingModal: React.FC<Props> = ({ onDone }) => {
  const { colors } = useTheme();
  const { connect } = useWallet();

  const [step, setStep] = useState(0);
  const isLast = step === STEPS.length - 1;

  const next = () => {
    if (step === 1) connect();

    if (isLast) {
      onDone();
      return;
    }

    setStep((s) => s + 1);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.88)',
        backdropFilter: 'blur(14px)',
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          background: colors.bgCard,
          border: `1px solid ${colors.border}`,
          borderRadius: 28,
          padding: '40px 36px',
          width: 460,
          maxWidth: '94vw',
          textAlign: 'center',
          animation: 'fadeInUp 0.3s ease both',
        }}
      >
        {/* Progress dots */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 6,
            marginBottom: 32,
          }}
        >
          {STEPS.map((_, i) => (
            <div
              key={i}
              style={{
                width: i === step ? 28 : 8,
                height: 8,
                borderRadius: 4,
                background:
                  i === step
                    ? colors.accentBlue
                    : i < step
                    ? 'rgba(0,144,255,0.3)'
                    : colors.border,
                transition: 'all 0.3s',
              }}
            />
          ))}
        </div>

        {/* Icon */}
        <div style={{ fontSize: 60, marginBottom: 20 }}>
          {STEPS[step].icon}
        </div>

        {/* Title */}
        <h2
          style={{
            fontSize: 22,
            fontWeight: 900,
            color: colors.textPrimary,
            marginBottom: 12,
          }}
        >
          {STEPS[step].title}
        </h2>

        {/* Body */}
        <p
          style={{
            fontSize: 15,
            color: colors.textSecondary,
            lineHeight: 1.7,
            margin: '0 auto 36px',
            maxWidth: 340,
          }}
        >
          {STEPS[step].body}
        </p>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: 10 }}>
          {step > 0 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              style={{
                flex: 1,
                padding: '13px',
                background: 'transparent',
                border: `1px solid ${colors.border}`,
                borderRadius: 12,
                color: colors.textSecondary,
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              ← Back
            </button>
          )}

          <button
            onClick={next}
            style={{
              flex: 2,
              padding: '13px',
              background: 'linear-gradient(135deg,#0090ff,#0055cc)',
              border: 'none',
              borderRadius: 12,
              color: '#fff',
              fontSize: 14,
              fontWeight: 900,
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
              boxShadow: '0 0 24px rgba(0,144,255,0.3)',
            }}
          >
            {isLast ? '🚀 Start Trading' : 'Continue →'}
          </button>
        </div>

        {/* Skip */}
        {!isLast && (
          <button
            onClick={onDone}
            style={{
              background: 'none',
              border: 'none',
              color: colors.textMuted,
              fontSize: 11,
              cursor: 'pointer',
              marginTop: 16,
              fontFamily: 'Inter, sans-serif',
            }}
          >
            Skip for now
          </button>
        )}
      </div>
    </div>
  );
};

export default OnboardingModal;