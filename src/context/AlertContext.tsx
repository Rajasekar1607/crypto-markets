import React, {
  createContext,
  useContext,
  useState,
} from 'react';

/* ───────────────────────── TYPES ───────────────────────── */

export interface PriceAlert {
  id: string;
  coinId: string;
  symbol: string;
  targetPrice: number;
  direction: 'above' | 'below';
  triggered: boolean;
  createdAt: number;
}

interface AlertContextType {
  alerts: PriceAlert[];

  addAlert: (
    coinId: string,
    symbol: string,
    price: number,
    dir: 'above' | 'below'
  ) => void;

  removeAlert: (id: string) => void;

  checkAlerts: (
    prices: Record<string, number>
  ) => void;
}

/* ───────────────────────── CONTEXT ───────────────────────── */

const AlertCtx = createContext<AlertContextType>(
  {} as AlertContextType
);

/* ───────────────────────── PROVIDER ───────────────────────── */

export const AlertProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [alerts, setAlerts] =
    useState<PriceAlert[]>([]);

  const addAlert = (
    coinId: string,
    symbol: string,
    price: number,
    dir: 'above' | 'below'
  ) =>
    setAlerts((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).slice(2),
        coinId,
        symbol,
        targetPrice: price,
        direction: dir,
        triggered: false,
        createdAt: Date.now(),
      },
    ]);

  const removeAlert = (id: string) =>
    setAlerts((prev) =>
      prev.filter((a) => a.id !== id)
    );

  const checkAlerts = (
    prices: Record<string, number>
  ) =>
    setAlerts((prev) =>
      prev.map((a) => {
        if (a.triggered) return a;

        const current = prices[a.coinId];
        if (!current) return a;

        const hit =
          (a.direction === 'above' &&
            current >= a.targetPrice) ||
          (a.direction === 'below' &&
            current <= a.targetPrice);

        return hit
          ? { ...a, triggered: true }
          : a;
      })
    );

  return (
    <AlertCtx.Provider
      value={{
        alerts,
        addAlert,
        removeAlert,
        checkAlerts,
      }}
    >
      {children}
    </AlertCtx.Provider>
  );
};

/* ───────────────────────── HOOK ───────────────────────── */

export const useAlerts = () =>
  useContext(AlertCtx);