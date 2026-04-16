import { useMemo } from 'react';

import type { Holding } from '../context/WalletContext';

/* ───────────────────────── TYPES ───────────────────────── */

export interface PortfolioItem extends Holding {
  currentPrice: number;
  currentValue: number;
  costBasis: number;
  pnl: number;
  pnlPct: number;
  allocation: number;
}

/* ───────────────────────── HOOK ───────────────────────── */

export function usePortfolio(
  holdings: Holding[],
  prices: Record<string, number>,
  usdBalance: number
) {
  return useMemo(() => {
    const items: PortfolioItem[] = holdings.map((h) => {
      const currentPrice =
        prices[h.coinId] ?? h.avgBuyPrice;

      const currentValue = h.amount * currentPrice;
      const costBasis = h.amount * h.avgBuyPrice;

      const pnl = currentValue - costBasis;

      return {
        ...h,
        currentPrice,
        currentValue,
        costBasis,
        pnl,
        pnlPct: costBasis > 0 ? (pnl / costBasis) * 100 : 0,
        allocation: 0,
      };
    });

    const totalAssetValue = items.reduce(
      (sum, i) => sum + i.currentValue,
      0
    );

    const totalPortfolioValue =
      totalAssetValue + usdBalance;

    items.forEach((i) => {
      i.allocation =
        totalPortfolioValue > 0
          ? (i.currentValue / totalPortfolioValue) *
            100
          : 0;
    });

    const totalCostBasis = items.reduce(
      (sum, i) => sum + i.costBasis,
      0
    );

    const totalPnl = items.reduce(
      (sum, i) => sum + i.pnl,
      0
    );

    return {
      items,
      totalValue: totalAssetValue,
      totalPnl,
      totalPnlPct:
        totalCostBasis > 0
          ? (totalPnl / totalCostBasis) * 100
          : 0,
      totalWithCash: totalAssetValue + usdBalance,
    };
  }, [holdings, prices, usdBalance]);
}