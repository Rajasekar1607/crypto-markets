import React from 'react';
import { useTheme } from '../context/ThemeContext';

// ─── Props ─────────────────────────────────────────────

interface Props {
  balance: number;
  value: string;
  onChange: (val: string) => void;
  label?: string;
}

const PERCENTAGES = [25, 50, 75, 100];

// ─── Component ─────────────────────────────────────────

const AmountSlider: React.FC<Props> = ({
  balance,
  value,
  onChange,
  label = 'USD',
}) => {
  const { colors } = useTheme();

  const numVal = parseFloat(value) || 0;
  const pct =
    balance > 0 ? Math.min((numVal / balance) * 100, 100) : 0;

  // ─── Handlers ───────────────────────────────────────

  const handleSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    const p = parseFloat(e.target.value);
    onChange(((p / 100) * balance).toFixed(2));
  };

  // ─── UI ─────────────────────────────────────────────

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Slider Track */}
      <div
        style={{
          position: 'relative',
          height: 20,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {/* Track Background */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            height: 4,
            background: colors.border,
            borderRadius: 2,
          }}
        />

        {/* Fill */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            height: 4,
            width: `${pct}%`,
            background: 'linear-gradient(90deg, #0090ff, #00d4aa)',
            borderRadius: 2,
            transition: 'width 0.1s',
          }}
        />

        {/* Hidden Range Input */}
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={pct}
          onChange={handleSlider}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            width: '100%',
            opacity: 0,
            cursor: 'pointer',
            height: 20,
            margin: 0,
          }}
        />

        {/* Thumb */}
        <div
          style={{
            position: 'absolute',
            left: `calc(${pct}% - 8px)`,
            width: 16,
            height: 16,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #0090ff, #00d4aa)',
            boxShadow: '0 0 10px rgba(0,144,255,0.4)',
            transition: 'left 0.1s',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Quick Percentage Buttons */}
      <div style={{ display: 'flex', gap: 6 }}>
        {PERCENTAGES.map((p) => {
          const isActive = Math.abs(pct - p) < 1;

          return (
            <button
              key={p}
              onClick={() =>
                onChange(((p / 100) * balance).toFixed(2))
              }
              style={{
                flex: 1,
                padding: '5px 0',
                borderRadius: 6,
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'Inter, sans-serif',
                background: isActive
                  ? 'rgba(0,144,255,0.15)'
                  : 'rgba(255,255,255,0.04)',
                color: isActive
                  ? colors.accentBlue
                  : colors.textMuted,
                border: `1px solid ${
                  isActive
                    ? 'rgba(0,144,255,0.3)'
                    : colors.border
                }`,
                transition: 'all 0.15s',
              }}
            >
              {p}%
            </button>
          );
        })}
      </div>

      {/* Available Balance */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 11,
          color: colors.textMuted,
        }}
      >
        <span>Available</span>

        <span
          style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontWeight: 600,
            color: colors.textSecondary,
          }}
        >
          $
          {balance.toLocaleString('en', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{' '}
          {label}
        </span>
      </div>
    </div>
  );
};

export default AmountSlider;