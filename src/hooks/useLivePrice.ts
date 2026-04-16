import {
  useState,
  useEffect,
  useCallback,
} from 'react';

import { coins as initial } from '../data/coins';
import type { Coin } from '../types';

/* ───────────────────────── TYPES ───────────────────────── */

export interface LiveCoin extends Coin {
  prevPrice: number;
  flash: 'up' | 'down' | null;
}

/* ───────────────────────── HOOK ───────────────────────── */

export function useLivePrice(ms = 1400) {
  const [liveCoins, setLiveCoins] = useState<LiveCoin[]>(
    initial.map((c) => ({
      ...c,
      prevPrice: c.price,
      flash: null,
    }))
  );

  const tick = useCallback(() => {
    setLiveCoins((prev) =>
      prev.map((c) => {
        const volatility =
          c.price > 1000
            ? 0.0008
            : c.price > 1
            ? 0.0015
            : 0.004;

        const delta =
          (Math.random() - 0.495) *
          c.price *
          volatility;

        const newPrice = parseFloat(
          Math.max(c.price + delta, 0.0001).toFixed(
            c.price >= 1 ? 2 : 6
          )
        );

        const flash: 'up' | 'down' | null =
          newPrice > c.price
            ? 'up'
            : newPrice < c.price
            ? 'down'
            : null;

        return {
          ...c,
          prevPrice: c.price,
          price: newPrice,
          change24h: parseFloat(
            (
              c.change24h +
              (Math.random() - 0.5) * 0.04
            ).toFixed(2)
          ),
          flash,
        };
      })
    );

    setTimeout(() => {
      setLiveCoins((prev) =>
        prev.map((c) => ({
          ...c,
          flash: null,
        }))
      );
    }, 400);
  }, []);

  useEffect(() => {
    const id = setInterval(tick, ms);
    return () => clearInterval(id);
  }, [tick, ms]);

  /* ───────────────────────── PRICE MAP ───────────────────────── */

  const priceMap: Record<string, number> = {};

  liveCoins.forEach((c) => {
    priceMap[c.id] = c.price;
  });

  return {
    liveCoins,
    priceMap,
  };
}