import React, {
  createContext,
  useContext,
  useState,
} from 'react';

export type Currency = 'USD' | 'EUR' | 'INR' | 'BTC';

/* ───────────────────────── TYPES ───────────────────────── */

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  convert: (usd: number) => string;
  sym: string;
}

/* ───────────────────────── RATES ───────────────────────── */

const rates: Record<Currency, number> = {
  USD: 1,
  EUR: 0.92,
  INR: 83.5,
  BTC: 1 / 67000,
};

const syms: Record<Currency, string> = {
  USD: '$',
  EUR: '€',
  INR: '₹',
  BTC: '₿',
};

/* ───────────────────────── CONTEXT ───────────────────────── */

const CurrencyCtx = createContext<CurrencyContextType>(
  {} as CurrencyContextType
);

/* ───────────────────────── PROVIDER ───────────────────────── */

export const CurrencyProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [currency, setCurrency] =
    useState<Currency>('USD');

  const convert = (usd: number): string => {
    const value = usd * rates[currency];

    if (currency === 'BTC') {
      return `${value.toFixed(6)} BTC`;
    }

    if (currency === 'INR') {
      return `₹${value.toLocaleString('en-IN', {
        maximumFractionDigits: 0,
      })}`;
    }

    return `${syms[currency]}${value.toLocaleString(
      'en',
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    )}`;
  };

  return (
    <CurrencyCtx.Provider
      value={{
        currency,
        setCurrency,
        convert,
        sym: syms[currency],
      }}
    >
      {children}
    </CurrencyCtx.Provider>
  );
};

/* ───────────────────────── HOOK ───────────────────────── */

export const useCurrency = () =>
  useContext(CurrencyCtx);