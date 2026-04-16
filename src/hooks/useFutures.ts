import { useState } from 'react';

export type FuturesSide = 'long' | 'short';

export interface FuturesPosition {
  id: string;
  coinId: string;
  symbol: string;
  icon: string;
  color: string;
  side: FuturesSide;
  leverage: number;
  entryPrice: number;
  size: number;
  notional: number;
  liquidationPrice: number;
  openedAt: number;
}

export function useFutures() {
  const [positions, setPositions] = useState<FuturesPosition[]>([]);

  const openPosition = (
    coin: {
      id: string;
      symbol: string;
      icon: string;
      color: string;
      price: number;
    },
    side: FuturesSide,
    leverage: number,
    sizeUSD: number
  ): string => {
    const liqDist = 0.9 / leverage;

    const liq =
      side === 'long'
        ? coin.price * (1 - liqDist)
        : coin.price * (1 + liqDist);

    const pos: FuturesPosition = {
      id: Math.random().toString(36).slice(2, 10).toUpperCase(),
      coinId: coin.id,
      symbol: coin.symbol,
      icon: coin.icon,
      color: coin.color,
      side,
      leverage,
      entryPrice: coin.price,
      size: sizeUSD,
      notional: sizeUSD * leverage,
      liquidationPrice: parseFloat(liq.toFixed(2)),
      openedAt: Date.now(),
    };

    setPositions((prev) => [pos, ...prev]);

    return pos.id;
  };

  const closePosition = (id: string) =>
    setPositions((prev) => prev.filter((p) => p.id !== id));

  const getPnl = (pos: FuturesPosition, mark: number): number => {
    const dir = pos.side === 'long' ? 1 : -1;

    return (
      ((mark - pos.entryPrice) / pos.entryPrice) *
      pos.notional *
      dir
    );
  };

  const getPnlPct = (pos: FuturesPosition, mark: number): number => {
    const dir = pos.side === 'long' ? 1 : -1;

    return (
      ((mark - pos.entryPrice) / pos.entryPrice) *
      pos.leverage *
      100 *
      dir
    );
  };

  return {
    positions,
    openPosition,
    closePosition,
    getPnl,
    getPnlPct,
  };
}