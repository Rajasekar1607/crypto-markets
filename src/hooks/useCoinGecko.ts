import { useState, useEffect, useCallback } from 'react';

export interface GeckoCoin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  circulating_supply: number;
  sparkline_in_7d: {
    price: number[];
  };
}

export interface GeckoState {
  coins: GeckoCoin[];
  loading: boolean;
  error: string | null;
  lastFetch: number | null;
  refetch: () => void;
}

export function useCoinGecko(currency = 'usd'): GeckoState {
  const [coins, setCoins] = useState<GeckoCoin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastFetch, setLastFetch] = useState<number | null>(null);

  const fetchCoins = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `https://api.coingecko.com/api/v3/coins/markets` +
          `?vs_currency=${currency}&order=market_cap_desc` +
          `&per_page=20&page=1&sparkline=true&price_change_percentage=24h`
      );

      if (!res.ok) {
        throw new Error(`CoinGecko API ${res.status}`);
      }

      const data: GeckoCoin[] = await res.json();

      setCoins(data);
      setLastFetch(Date.now());
    } catch (err: any) {
      setError(err.message ?? 'Fetch failed');
    } finally {
      setLoading(false);
    }
  }, [currency]);

  useEffect(() => {
    fetchCoins();

    const id = setInterval(fetchCoins, 60_000);

    return () => clearInterval(id);
  }, [fetchCoins]);

  return {
    coins,
    loading,
    error,
    lastFetch,
    refetch: fetchCoins,
  };
}