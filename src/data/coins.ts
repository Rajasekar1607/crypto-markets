import type { Coin } from '../types';

const generateChart = (
  base: number,
  points = 20
): { time: string; price: number }[] =>
  Array.from({ length: points }, (_, i) => ({
    time: `${i + 1}h`,
    price: parseFloat(
      (
        base +
        (Math.random() - 0.48) *
          base *
          0.06 *
          i *
          0.15
      ).toFixed(2)
    ),
  }));

export const coins: Coin[] = [
  {
    id: 'bitcoin',
    name: 'Bitcoin',
    symbol: 'BTC',
    price: 67420.5,
    change24h: 2.45,
    marketCap: 1320000000000,
    volume24h: 38500000000,
    high24h: 68900,
    low24h: 65200,
    circulatingSupply: 19600000,
    icon: '₿',
    color: '#F7931A',
    description:
      'Bitcoin is the first decentralized digital currency, operating on a peer-to-peer network without a central authority. It enables instant payments anywhere in the world.',
    chartData: generateChart(67420),
  },
  {
    id: 'ethereum',
    name: 'Ethereum',
    symbol: 'ETH',
    price: 3540.2,
    change24h: 3.12,
    marketCap: 425000000000,
    volume24h: 18200000000,
    high24h: 3680,
    low24h: 3420,
    circulatingSupply: 120000000,
    icon: 'Ξ',
    color: '#627EEA',
    description:
      'Ethereum is a decentralized platform enabling smart contracts and decentralized applications (dApps) to run without any downtime, fraud, or third-party interference.',
    chartData: generateChart(3540),
  },
  {
    id: 'solana',
    name: 'Solana',
    symbol: 'SOL',
    price: 182.75,
    change24h: -1.88,
    marketCap: 82000000000,
    volume24h: 4200000000,
    high24h: 192,
    low24h: 178,
    circulatingSupply: 441000000,
    icon: '◎',
    color: '#9945FF',
    description:
      'Solana is a high-performance blockchain supporting fast, secure, scalable decentralized apps and crypto-currencies with sub-second finality and low fees.',
    chartData: generateChart(182),
  },
  {
    id: 'binancecoin',
    name: 'BNB',
    symbol: 'BNB',
    price: 598.3,
    change24h: 0.74,
    marketCap: 91000000000,
    volume24h: 2100000000,
    high24h: 612,
    low24h: 587,
    circulatingSupply: 153000000,
    icon: 'B',
    color: '#F3BA2F',
    description:
      'BNB is the native cryptocurrency of the BNB Chain ecosystem, used for trading fees, staking, and governance within Binance and its decentralized exchange.',
    chartData: generateChart(598),
  },
  {
    id: 'xrp',
    name: 'XRP',
    symbol: 'XRP',
    price: 0.6245,
    change24h: -0.92,
    marketCap: 34000000000,
    volume24h: 1800000000,
    high24h: 0.645,
    low24h: 0.608,
    circulatingSupply: 54000000000,
    icon: 'X',
    color: '#00AAE4',
    description:
      'XRP is a digital asset built for payments, enabling financial institutions to move money globally with speed, reliability, and at minimal cost.',
    chartData: generateChart(0.62),
  },
  {
    id: 'cardano',
    name: 'Cardano',
    symbol: 'ADA',
    price: 0.452,
    change24h: 1.35,
    marketCap: 16000000000,
    volume24h: 520000000,
    high24h: 0.471,
    low24h: 0.438,
    circulatingSupply: 35500000000,
    icon: '₳',
    color: '#0033AD',
    description:
      'Cardano is a proof-of-stake blockchain platform founded on peer-reviewed research and developed through evidence-based methods for smart contracts and DApps.',
    chartData: generateChart(0.45),
  },
  {
    id: 'dogecoin',
    name: 'Dogecoin',
    symbol: 'DOGE',
    price: 0.1728,
    change24h: 5.62,
    marketCap: 24000000000,
    volume24h: 980000000,
    high24h: 0.188,
    low24h: 0.162,
    circulatingSupply: 143000000000,
    icon: 'Ð',
    color: '#C2A633',
    description:
      'Dogecoin started as a meme but evolved into a widely used cryptocurrency known for its low fees, active community, and fast transaction confirmation times.',
    chartData: generateChart(0.17),
  },
  {
    id: 'polkadot',
    name: 'Polkadot',
    symbol: 'DOT',
    price: 8.24,
    change24h: -2.14,
    marketCap: 11000000000,
    volume24h: 420000000,
    high24h: 8.72,
    low24h: 7.98,
    circulatingSupply: 1340000000,
    icon: '●',
    color: '#E6007A',
    description:
      'Polkadot enables cross-blockchain transfers of any type of data, connecting multiple specialized blockchains into one unified network for maximum interoperability.',
    chartData: generateChart(8.2),
  },
  {
    id: 'avalanche',
    name: 'Avalanche',
    symbol: 'AVAX',
    price: 39.8,
    change24h: 4.21,
    marketCap: 16500000000,
    volume24h: 730000000,
    high24h: 42.1,
    low24h: 37.6,
    circulatingSupply: 412000000,
    icon: 'A',
    color: '#E84142',
    description:
      'Avalanche is a smart contracts platform offering near-instant finality. Its unique consensus protocol enables thousands of validators to participate simultaneously.',
    chartData: generateChart(39),
  },
  {
    id: 'chainlink',
    name: 'Chainlink',
    symbol: 'LINK',
    price: 17.42,
    change24h: -0.55,
    marketCap: 10200000000,
    volume24h: 620000000,
    high24h: 18.1,
    low24h: 16.9,
    circulatingSupply: 587000000,
    icon: '⬡',
    color: '#2A5ADA',
    description:
      'Chainlink is a decentralized oracle network that provides real-world data to smart contracts on the blockchain, enabling external connectivity for blockchain ecosystems.',
    chartData: generateChart(17),
  },
];