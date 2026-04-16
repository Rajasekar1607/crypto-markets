import React, {
  createContext,
  useContext,
  useState,
} from 'react';

import type { Coin } from '../types';

/* ───────────────────────── TYPES ───────────────────────── */

export interface Holding {
  coinId: string;
  symbol: string;
  name: string;
  amount: number;
  avgBuyPrice: number;
  color: string;
  icon: string;
}

interface WalletContextType {
  connected: boolean;
  usdBalance: number;
  holdings: Holding[];

  connect: () => void;
  disconnect: () => void;

  buy: (coin: Coin, usd: number) => string;
  sell: (coin: Coin, usd: number) => string;

  deposit: (n: number) => void;
  withdraw: (n: number) => void;
}

/* ───────────────────────── CONTEXT ───────────────────────── */

const WalletCtx = createContext<WalletContextType>(
  {} as WalletContextType
);

/* ───────────────────────── PROVIDER ───────────────────────── */

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [connected, setConnected] = useState(false);
  const [usdBalance, setUsdBalance] = useState(10000);

 const [holdings, setHoldings] = useState<Holding[]>([
  {
    coinId: 'bitcoin',
    symbol: 'BTC',
    name: 'Bitcoin',
    amount: 0.15,
    avgBuyPrice: 62000,
    color: '#F7931A',
    icon: '₿',
  },
  {
    coinId: 'ethereum',
    symbol: 'ETH',
    name: 'Ethereum',
    amount: 2.5,
    avgBuyPrice: 3200,
    color: '#627EEA',
    icon: 'Ξ',
  },
  {
    coinId: 'solana',
    symbol: 'SOL',
    name: 'Solana',
    amount: 12,
    avgBuyPrice: 165,
    color: '#9945FF',
    icon: '◎',
  }
]);

  /* ───────────────────────── WALLET ACTIONS ───────────────────────── */

  const connect = () => setConnected(true);

  const disconnect = () => setConnected(false);

  const deposit = (n: number) =>
    setUsdBalance((b) => b + n);

  const withdraw = (n: number) =>
    setUsdBalance((b) => Math.max(0, b - n));

  const buy = (coin: Coin, usd: number): string => {
    if (!connected) return 'Please connect your wallet.';
    if (usd <= 0) return 'Enter a valid amount.';
    if (usd > usdBalance) return 'Insufficient USD balance.';

    const qty = usd / coin.price;

    setUsdBalance((b) =>
      parseFloat((b - usd).toFixed(2))
    );

    setHoldings((prev) => {
      const existing = prev.find(
        (h) => h.coinId === coin.id
      );

      if (existing) {
        return prev.map((h) =>
          h.coinId === coin.id
            ? {
                ...h,
                avgBuyPrice:
                  (h.avgBuyPrice * h.amount + usd) /
                  (h.amount + qty),
                amount: h.amount + qty,
              }
            : h
        );
      }

      return [
        ...prev,
        {
          coinId: coin.id,
          symbol: coin.symbol,
          name: coin.name,
          amount: qty,
          avgBuyPrice: coin.price,
          color: coin.color,
          icon: coin.icon,
        },
      ];
    });

    return 'success';
  };

  const sell = (coin: Coin, usd: number): string => {
    if (!connected) return 'Please connect your wallet.';
    if (usd <= 0) return 'Enter a valid amount.';

    const holding = holdings.find(
      (h) => h.coinId === coin.id
    );

    const qty = usd / coin.price;

    if (!holding || holding.amount < qty) {
      return `Insufficient ${coin.symbol}.`;
    }

    setUsdBalance((b) =>
      parseFloat((b + usd).toFixed(2))
    );

    setHoldings((prev) =>
      prev
        .map((h) =>
          h.coinId === coin.id
            ? { ...h, amount: h.amount - qty }
            : h
        )
        .filter((h) => h.amount > 0.000001)
    );

    return 'success';
  };

  return (
    <WalletCtx.Provider
      value={{
        connected,
        usdBalance,
        holdings,
        connect,
        disconnect,
        buy,
        sell,
        deposit,
        withdraw,
      }}
    >
      {children}
    </WalletCtx.Provider>
  );
};

/* ───────────────────────── HOOK ───────────────────────── */

export const useWallet = () =>
  useContext(WalletCtx);