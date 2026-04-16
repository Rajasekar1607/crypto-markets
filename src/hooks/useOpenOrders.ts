import { useState, useEffect } from 'react';
import type { Coin } from '../types';

// ─── Types ─────────────────────────────────────────────

export type OrderStatus = 'open' | 'filled' | 'cancelled';
export type OrderSide = 'buy' | 'sell';
export type OpenOrderType = 'limit' | 'stop';

export interface OpenOrder {
  id: string;
  coinId: string;
  symbol: string;
  icon: string;
  color: string;
  side: OrderSide;
  type: OpenOrderType;
  price: number;
  amount: number; // in USD
  qty: number;    // in coin units
  status: OrderStatus;
  createdAt: number;
  filledAt?: number;
}

// ─── Hook ──────────────────────────────────────────────

export function useOpenOrders() {
  const [orders, setOrders] = useState<OpenOrder[]>([]);

  // ─── Place Order ─────────────────────────────────────

  const placeOrder = (
    coin: Coin,
    side: OrderSide,
    type: OpenOrderType,
    price: number,
    usdAmount: number
  ) => {
    const order: OpenOrder = {
      id: Math.random().toString(36).slice(2, 10).toUpperCase(),
      coinId: coin.id,
      symbol: coin.symbol,
      icon: coin.icon,
      color: coin.color,
      side,
      type,
      price,
      amount: usdAmount,
      qty: parseFloat((usdAmount / price).toFixed(6)),
      status: 'open',
      createdAt: Date.now(),
    };

    setOrders((prev) => [order, ...prev]);
    return order.id;
  };

  // ─── Cancel Order ────────────────────────────────────

  const cancelOrder = (id: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, status: 'cancelled' } : o
      )
    );
  };

  // ─── Simulate Random Fills ───────────────────────────

  useEffect(() => {
    const t = setInterval(() => {
      setOrders((prev) =>
        prev.map((o) => {
          if (o.status !== 'open') return o;

          if (Math.random() < 0.12) {
            return {
              ...o,
              status: 'filled',
              filledAt: Date.now(),
            };
          }

          return o;
        })
      );
    }, 8000);

    return () => clearInterval(t);
  }, []);

  // ─── Derived Data ────────────────────────────────────

  const openOrders = orders.filter((o) => o.status === 'open');
  const closedOrders = orders.filter((o) => o.status !== 'open');

  // ─── Exports ─────────────────────────────────────────

  return {
    orders,
    openOrders,
    closedOrders,
    placeOrder,
    cancelOrder,
  };
}