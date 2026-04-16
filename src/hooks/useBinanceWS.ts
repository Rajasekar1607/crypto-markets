import { useState, useEffect, useRef } from 'react';

export interface WSPrice {
  symbol: string;
  price: number;
  change24h: number;
  volume: number;
  high: number;
  low: number;
  flash: 'up' | 'down' | null;
}

const SYMBOLS = [
  'btcusdt',
  'ethusdt',
  'solusdt',
  'bnbusdt',
  'xrpusdt',
  'adausdt',
  'dogeusdt',
  'dotusdt',
  'avaxusdt',
  'linkusdt',
];

export function useBinanceWS() {
  const [prices, setPrices] = useState<Record<string, WSPrice>>({});
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const streams = SYMBOLS.map((s) => `${s}@ticker`).join('/');
    const url = `wss://stream.binance.com:9443/stream?streams=${streams}`;

    const connect = () => {
      try {
        const ws = new WebSocket(url);
        wsRef.current = ws;

        ws.onopen = () => setConnected(true);

        ws.onmessage = (evt) => {
          try {
            const { data: d } = JSON.parse(evt.data) as {
              data: {
                s: string;
                c: string;
                P: string;
                v: string;
                h: string;
                l: string;
              };
            };

            const sym = d.s.toLowerCase();
            const price = parseFloat(d.c);

            setPrices((prev) => {
              const old = prev[sym];

              const flash: 'up' | 'down' | null = old
                ? price > old.price
                  ? 'up'
                  : price < old.price
                  ? 'down'
                  : null
                : null;

              return {
                ...prev,
                [sym]: {
                  symbol: sym,
                  price,
                  change24h: parseFloat(d.P),
                  volume: parseFloat(d.v),
                  high: parseFloat(d.h),
                  low: parseFloat(d.l),
                  flash,
                },
              };
            });

            setTimeout(() => {
              setPrices((prev) =>
                prev[sym]
                  ? {
                      ...prev,
                      [sym]: {
                        ...prev[sym],
                        flash: null,
                      },
                    }
                  : prev
              );
            }, 400);
          } catch {
            // ignore parse errors
          }
        };

        ws.onerror = () => setConnected(false);

        ws.onclose = () => {
          setConnected(false);
          setTimeout(connect, 3000);
        };
      } catch {
        setTimeout(connect, 3000);
      }
    };

    connect();

    return () => {
      wsRef.current?.close();
    };
  }, []);

  return { prices, connected };
}