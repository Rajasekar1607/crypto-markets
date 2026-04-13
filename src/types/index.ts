export interface Coin {
  id: string;
  name: string;
  symbol: string;
  price: number;
  change24h: number;
  marketCap: number;
  volume24h: number;
  icon: string;
  color: string;
  chartData: {
    time: string;
    price: number;
  }[];
  high24h: number;
  low24h: number;
  circulatingSupply: number;
  description: string;
}

export type FilterType =
  | 'all'
  | 'gainers'
  | 'losers'
  | 'top10';