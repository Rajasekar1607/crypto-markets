import React from 'react';
import { useCurrency, type Currency } from '../context/CurrencyContext';
import { useTheme } from '../context/ThemeContext';

const CURRENCIES: Currency[] = ['USD', 'EUR', 'INR', 'BTC'];

const CurrencyToggle: React.FC = () => {
  const { currency, setCurrency } = useCurrency();
  const { colors } = useTheme();

  return (
    <div style={{ display: 'flex', gap: 3 }}>
      {CURRENCIES.map((c) => (
        <button
          key={c}
          onClick={() => setCurrency(c)}
          style={{
            padding: '4px 8px',
            borderRadius: 6,
            fontSize: 10,
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: 'Inter, sans-serif',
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
            transition: 'all 0.15s',
          }}
        >
          {c}
        </button>
      ))}
    </div>
  );
};

export default CurrencyToggle;