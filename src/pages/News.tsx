import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import NewsCard, { type NewsItem } from '../components/NewsCard';

// ─── Data ───────────────────────────────────────────────

const newsData: NewsItem[] = [
  {
    id: '1',
    title: 'Bitcoin Surges Past $67K as ETF Inflows Hit Record High',
    summary:
      'Spot Bitcoin ETFs recorded their highest single-day inflows this week, pushing BTC to new monthly highs amid strong institutional demand.',
    source: 'CoinDesk',
    tag: 'Bitcoin',
    tagColor: '#F7931A',
    time: '2h ago',
    img: '₿',
  },
  {
    id: '2',
    title: 'Ethereum Dencun Upgrade Slashes Layer 2 Fees by 90%',
    summary:
      'The successful deployment of EIP-4844 proto-danksharding has dramatically reduced transaction costs on Arbitrum, Optimism, and Base.',
    source: 'The Block',
    tag: 'Ethereum',
    tagColor: '#627EEA',
    time: '4h ago',
    img: 'Ξ',
  },
  {
    id: '3',
    title: 'Solana DeFi TVL Breaks $5B Milestone',
    summary:
      "Solana's decentralized finance ecosystem hits a new all-time high in total value locked, with Jupiter and Raydium leading the surge.",
    source: 'Decrypt',
    tag: 'Solana',
    tagColor: '#9945FF',
    time: '6h ago',
    img: '◎',
  },
  {
    id: '4',
    title: 'SEC Approves New Batch of Crypto ETFs for Trading',
    summary:
      'The Securities and Exchange Commission has greenlit several new crypto-related ETF products, expanding retail investor access to digital assets.',
    source: 'Reuters',
    tag: 'Regulation',
    tagColor: '#0090ff',
    time: '8h ago',
    img: '⚖️',
  },
  {
    id: '5',
    title: 'Binance Reports Record Q1 Trading Volume of $2.3T',
    summary:
      "The world's largest crypto exchange by volume posted record quarterly trading figures despite ongoing regulatory challenges in multiple jurisdictions.",
    source: 'Bloomberg',
    tag: 'Exchange',
    tagColor: '#F3BA2F',
    time: '10h ago',
    img: 'B',
  },
  {
    id: '6',
    title:
      'Cardano Voltaire Era Brings On-Chain Governance to ADA Holders',
    summary:
      "The final era of Cardano's roadmap enables ADA holders to vote directly on protocol changes, marking a major step toward full decentralization.",
    source: 'CoinTelegraph',
    tag: 'Cardano',
    tagColor: '#0033AD',
    time: '12h ago',
    img: '₳',
  },
  {
    id: '7',
    title: 'Chainlink CCIP Integrates with 10 New Blockchains',
    summary:
      "Chainlink's Cross-Chain Interoperability Protocol expands its reach, enabling seamless token transfers and messaging across a growing multi-chain ecosystem.",
    source: 'Chainlink Blog',
    tag: 'DeFi',
    tagColor: '#2A5ADA',
    time: '1d ago',
    img: '⬡',
  },
  {
    id: '8',
    title:
      'Dogecoin Foundation Launches New Developer Grants Program',
    summary:
      'The Dogecoin Foundation announces $2M in grants to fund open-source development, tooling, and infrastructure for the DOGE ecosystem.',
    source: 'Dogecoin.com',
    tag: 'Dogecoin',
    tagColor: '#C2A633',
    time: '1d ago',
    img: 'Ð',
  },
  {
    id: '9',
    title: 'Global Crypto Adoption Reaches 600 Million Users',
    summary:
      'A new Chainalysis report reveals crypto ownership has crossed 600 million globally, with the fastest growth seen in Southeast Asia and Africa.',
    source: 'Chainalysis',
    tag: 'Adoption',
    tagColor: '#00d4aa',
    time: '2d ago',
    img: '🌍',
  },
];

const tags = [
  'All',
  'Bitcoin',
  'Ethereum',
  'Solana',
  'DeFi',
  'Regulation',
  'Adoption',
];

// ─── Component ─────────────────────────────────────────

const News: React.FC = () => {
  const { colors } = useTheme();

  const [active, setActive] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = newsData.filter((n) => {
    const matchTag = active === 'All' || n.tag === active;

    const matchSearch =
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.summary.toLowerCase().includes(search.toLowerCase());

    return matchTag && matchSearch;
  });

  return (
    <div
      style={{
        minHeight: '100vh',
        background: colors.bgPrimary,
        padding: '40px 32px',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1
            style={{
              fontSize: 30,
              fontWeight: 900,
              color: colors.textPrimary,
              marginBottom: 8,
            }}
          >
            Crypto News
          </h1>

          <p
            style={{
              fontSize: 15,
              color: colors.textSecondary,
              margin: 0,
            }}
          >
            Latest news and analysis from the crypto world
          </p>
        </div>

        {/* Search */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            background: colors.bgCard,
            border: `1px solid ${colors.border}`,
            borderRadius: 12,
            padding: '0 16px',
            gap: 10,
            marginBottom: 20,
          }}
        >
          <span style={{ fontSize: 16, opacity: 0.5 }}>🔍</span>

          <input
            type="text"
            placeholder="Search news..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: colors.textPrimary,
              fontSize: 14,
              padding: '13px 0',
              fontFamily: 'Inter, sans-serif',
            }}
          />
        </div>

        {/* Tags */}
        <div
          style={{
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            marginBottom: 28,
          }}
        >
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setActive(t)}
              style={{
                padding: '6px 16px',
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                background:
                  active === t
                    ? 'rgba(0,144,255,0.15)'
                    : 'transparent',
                color:
                  active === t
                    ? colors.accentBlue
                    : colors.textSecondary,
                border: `1px solid ${
                  active === t
                    ? 'rgba(0,144,255,0.3)'
                    : colors.border
                }`,
                transition: 'all 0.2s',
              }}
            >
              {t}
            </button>
          ))}

          <span
            style={{
              marginLeft: 'auto',
              fontSize: 12,
              color: colors.textMuted,
              lineHeight: '32px',
            }}
          >
            {filtered.length} article
            {filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 20,
          }}
        >
          {filtered.map((n) => (
            <NewsCard key={n.id} news={n} />
          ))}
        </div>

        {/* Empty State */}
        {filtered.length === 0 && (
          <div
            style={{
              textAlign: 'center',
              padding: '80px 0',
              color: colors.textMuted,
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 16 }}>
              📰
            </div>
            <p>No articles found matching "{search}"</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default News;