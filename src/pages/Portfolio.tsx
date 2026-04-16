import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useWallet } from '../context/WalletContext';
import { useLivePrice } from '../hooks/useLivePrice';
import { usePortfolio } from '../hooks/usePortfolio';
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';

const Portfolio: React.FC = () => {
    const { colors } = useTheme();
    const { connected, usdBalance, holdings, connect } = useWallet();
    const { priceMap } = useLivePrice(2000);

    const {
        items,
    } = usePortfolio(holdings, priceMap, usdBalance);

    const navigate = useNavigate();

    // Mock additional holdings for demo (4 extra coins including LINK)
    const extraHoldings = [
        {
            coinId: 'solana',
            symbol: 'SOL',
            name: 'Solana',
            amount: 12.5,
            avgBuy: 98.50,
            currentPrice: priceMap['solana'] || 145.30,
            color: '#00ffbd',
            pnl: 0,
            pnlPct: 0,
            currentValue: 0,
        },
        {
            coinId: 'cardano',
            symbol: 'ADA',
            name: 'Cardano',
            amount: 2500,
            avgBuy: 0.38,
            currentPrice: priceMap['cardano'] || 0.52,
            color: '#0033ad',
            pnl: 0,
            pnlPct: 0,
            currentValue: 0,
        },
        {
            coinId: 'polkadot',
            symbol: 'DOT',
            name: 'Polkadot',
            amount: 85.75,
            avgBuy: 7.20,
            currentPrice: priceMap['polkadot'] || 8.95,
            color: '#e6007a',
            pnl: 0,
            pnlPct: 0,
            currentValue: 0,
        },
        {
            coinId: 'chainlink',
            symbol: 'LINK',
            name: 'Chainlink',
            amount: 125.0,
            avgBuy: 13.50,
            currentPrice: priceMap['chainlink'] || 17.25,
            color: '#3758b9',
            pnl: 0,
            pnlPct: 0,
            currentValue: 0,
        },
    ];

    // Calculate P&L for extra holdings
    const enhancedItems = [
        ...items,
        ...extraHoldings.map(holding => {
            const currentValue = holding.amount * holding.currentPrice;
            const pnl = currentValue - (holding.amount * holding.avgBuy);
            const pnlPct = ((holding.currentPrice - holding.avgBuy) / holding.avgBuy) * 100;
            return {
                ...holding,
                currentValue,
                pnl,
                pnlPct,
            };
        }),
    ];

    // Recalculate totals with extra holdings
    const enhancedTotalValue = enhancedItems.reduce((sum, item) => sum + item.currentValue, 0);
    const enhancedTotalWithCash = enhancedTotalValue + usdBalance;
    const enhancedTotalPnl = enhancedItems.reduce((sum, item) => sum + item.pnl, 0);
    const enhancedTotalPnlPct = enhancedTotalValue > 0 
        ? (enhancedTotalPnl / (enhancedTotalValue - enhancedTotalPnl)) * 100 
        : 0;

    const pieData = [
        ...enhancedItems.map((i) => ({
            name: i.symbol,
            value: i.currentValue,
            color: i.color,
        })),
        { name: 'USD', value: usdBalance, color: '#4a5568' },
    ].filter((d) => d.value > 0);

    if (!connected) {
        return (
            <div
                style={{
                    textAlign: 'center',
                    paddingTop: 120,
                    background: colors.bgPrimary,
                    minHeight: '100vh',
                    color: colors.textPrimary,
                    padding: '120px 24px',
                }}
            >
                <div style={{ fontSize: 64, marginBottom: 20 }}>💼</div>
                <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>
                    Connect Your Wallet
                </h2>
                <p
                    style={{
                        color: colors.textSecondary,
                        fontSize: 15,
                        marginBottom: 32,
                        maxWidth: 400,
                        margin: '0 auto 32px',
                    }}
                >
                    Connect to view your live portfolio, P&L tracking, and allocation chart.
                </p>
                <button
                    onClick={connect}
                    style={{
                        padding: '14px 36px',
                        background: 'linear-gradient(135deg,#0090ff,#0055cc)',
                        border: 'none',
                        borderRadius: 12,
                        color: '#fff',
                        fontSize: 15,
                        fontWeight: 800,
                        cursor: 'pointer',
                        fontFamily: 'Inter, sans-serif',
                        boxShadow: '0 0 30px rgba(0,144,255,0.3)',
                    }}
                >
                    Connect Wallet
                </button>
            </div>
        );
    }

    return (
        <div
            style={{
                minHeight: '100vh',
                background: colors.bgPrimary,
                padding: '36px 28px 80px',
            }}
        >
            <div style={{ maxWidth: 1200, margin: '0 auto' }}>
                <h1
                    style={{
                        fontSize: 30,
                        fontWeight: 900,
                        color: colors.textPrimary,
                        marginBottom: 28,
                    }}
                >
                    My Portfolio
                </h1>

                {/* Summary cards */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4,1fr)',
                        gap: 14,
                        marginBottom: 30,
                    }}
                >
                    {[
                        {
                            l: 'Total Value',
                            v: `$${enhancedTotalWithCash.toLocaleString('en', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })}`,
                            c: colors.textPrimary,
                            sub: 'Holdings + Cash',
                        },
                        {
                            l: 'Holdings',
                            v: `$${enhancedTotalValue.toLocaleString('en', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })}`,
                            c: colors.textPrimary,
                            sub: `${enhancedItems.length} assets`,
                        },
                        {
                            l: 'Total P&L',
                            v: `${enhancedTotalPnl >= 0 ? '+' : ''}$${enhancedTotalPnl.toFixed(2)}`,
                            c: enhancedTotalPnl >= 0 ? '#00d4aa' : '#ff4d6a',
                            sub: 'Unrealised',
                        },
                        {
                            l: 'P&L %',
                            v: `${enhancedTotalPnlPct >= 0 ? '+' : ''}${enhancedTotalPnlPct.toFixed(2)}%`,
                            c: enhancedTotalPnlPct >= 0 ? '#00d4aa' : '#ff4d6a',
                            sub: 'Since avg buy',
                        },
                    ].map((s) => (
                        <div
                            key={s.l}
                            style={{
                                background: colors.bgCard,
                                border: `1px solid ${colors.border}`,
                                borderRadius: 16,
                                padding: '20px 22px',
                            }}
                        >
                            <div
                                style={{
                                    fontSize: 10,
                                    color: colors.textMuted,
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                    marginBottom: 8,
                                }}
                            >
                                {s.l}
                            </div>
                            <div
                                style={{
                                    fontSize: 22,
                                    fontWeight: 900,
                                    color: s.c,
                                    fontFamily: 'JetBrains Mono, monospace',
                                    marginBottom: 4,
                                }}
                            >
                                {s.v}
                            </div>
                            <div style={{ fontSize: 11, color: colors.textMuted }}>
                                {s.sub}
                            </div>
                        </div>
                    ))}
                </div>

                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '300px 1fr',
                        gap: 22,
                        alignItems: 'start',
                    }}
                >
                    {/* Pie chart - Left side */}
                    <div
                        style={{
                            background: colors.bgCard,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 18,
                            padding: 22,
                        }}
                    >
                        <h3
                            style={{
                                fontSize: 14,
                                fontWeight: 700,
                                color: colors.textPrimary,
                                marginBottom: 18,
                            }}
                        >
                            Allocation
                        </h3>

                        <ResponsiveContainer width="100%" height={180}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={76}
                                    dataKey="value"
                                    paddingAngle={3}
                                    strokeWidth={0}
                                >
                                    {pieData.map((e, i) => (
                                        <Cell key={i} fill={e.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        background: colors.bgCard,
                                        border: `1px solid ${colors.border}`,
                                        borderRadius: 8,
                                        fontSize: 12,
                                        color: colors.textPrimary,
                                    }}
                                    formatter={(value: any) => {
                                        const v = Number(value);
                                        return [`$${v.toFixed(2)}`, 'Value'];
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>

                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 9,
                                marginTop: 14,
                            }}
                        >
                            {pieData.map((p) => (
                                <div
                                    key={p.name}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8,
                                    }}
                                >
                                    <div
                                        style={{
                                            width: 10,
                                            height: 10,
                                            borderRadius: '50%',
                                            background: p.color,
                                        }}
                                    />
                                    <span
                                        style={{
                                            fontSize: 12,
                                            color: colors.textSecondary,
                                            flex: 1,
                                        }}
                                    >
                                        {p.name}
                                    </span>
                                    <span
                                        style={{
                                            fontSize: 12,
                                            fontWeight: 700,
                                            color: colors.textPrimary,
                                            fontFamily: 'JetBrains Mono, monospace',
                                        }}
                                    >
                                        {((p.value / enhancedTotalWithCash) * 100).toFixed(1)}%
                                    </span>
                                    <span
                                        style={{
                                            fontSize: 11,
                                            color: colors.textMuted,
                                            fontFamily: 'JetBrains Mono, monospace',
                                        }}
                                    >
                                        ${p.value.toFixed(0)}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div
                            style={{
                                marginTop: 14,
                                paddingTop: 14,
                                borderTop: `1px solid ${colors.border}`,
                                display: 'flex',
                                justifyContent: 'space-between',
                            }}
                        >
                            <span style={{ fontSize: 12, color: colors.textSecondary }}>
                                💵 USD Cash
                            </span>
                            <span
                                style={{
                                    fontSize: 13,
                                    fontWeight: 800,
                                    color: colors.textPrimary,
                                    fontFamily: 'JetBrains Mono, monospace',
                                }}
                            >
                                ${usdBalance.toFixed(2)}
                            </span>
                        </div>
                    </div>

                    {/* Holdings table - Right side */}
                    <div
                        style={{
                            background: colors.bgCard,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 18,
                            overflow: 'hidden',
                        }}
                    >
                        {/* Table Header */}
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: '2fr 1.2fr 1fr 1fr 1.2fr 80px',
                                gap: 12,
                                padding: '13px 22px',
                                fontSize: 9,
                                color: colors.textMuted,
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px',
                                borderBottom: `1px solid ${colors.border}`,
                                background: colors.bgSecondary,
                            }}
                        >
                            <span>Asset</span>
                            <span>Holdings</span>
                            <span>Avg Buy</span>
                            <span>Current</span>
                            <span>P&L</span>
                            <span />
                        </div>

                        {enhancedItems.length === 0 && (
                            <div
                                style={{
                                    padding: '40px 22px',
                                    textAlign: 'center',
                                    color: colors.textMuted,
                                    fontSize: 13,
                                }}
                            >
                                No holdings yet. Start trading to build your portfolio!
                            </div>
                        )}

                        {enhancedItems.map((item, idx) => {
                            const pnlAmount = item.pnl;
                            const pnlPct = item.pnlPct;
                            const isPositive = pnlAmount >= 0;
                            
                            return (
                                <div
                                    key={item.coinId}
                                    onClick={() => navigate(`/trade/${item.coinId}`)}
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: '2fr 1.2fr 1fr 1fr 1.2fr 80px',
                                        gap: 12,
                                        padding: '16px 22px',
                                        alignItems: 'center',
                                        borderBottom:
                                            idx < enhancedItems.length - 1
                                                ? `1px solid ${colors.border}`
                                                : 'none',
                                        cursor: 'pointer',
                                        transition: 'background 0.15s',
                                        background: colors.bgCard,
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.background = colors.bgHover || (colors.bgSecondary as string);
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.background = colors.bgCard;
                                    }}
                                >
                                    {/* Asset with icon */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <div
                                            style={{
                                                width: 32,
                                                height: 32,
                                                borderRadius: '50%',
                                                background: item.color || '#333',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: 14,
                                                fontWeight: 700,
                                                color: '#fff',
                                            }}
                                        >
                                            {item.symbol.charAt(0)}
                                        </div>
                                        <div>
                                            <div
                                                style={{
                                                    fontSize: 14,
                                                    fontWeight: 700,
                                                    color: colors.textPrimary,
                                                }}
                                            >
                                                {item.symbol}
                                            </div>
                                            <div
                                                style={{
                                                    fontSize: 10,
                                                    color: colors.textMuted,
                                                }}
                                            >
                                                {item.name || item.symbol}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Holdings amount */}
                                    <div>
                                        <div
                                            style={{
                                                fontSize: 14,
                                                fontWeight: 600,
                                                color: colors.textPrimary,
                                                fontFamily: 'JetBrains Mono, monospace',
                                            }}
                                        >
                                            {item.amount.toFixed(6)}
                                        </div>
                                    </div>

                                    {/* Avg Buy Price */}
                                    <div>
                                        <div
                                            style={{
                                                fontSize: 13,
                                                color: colors.textSecondary,
                                                fontFamily: 'JetBrains Mono, monospace',
                                            }}
                                        >
                                           ${(item.avgBuy ?? 0).toFixed(2)}
                                        </div>
                                    </div>

                                    {/* Current Price & Value */}
                                    <div>
                                        <div
                                            style={{
                                                fontSize: 14,
                                                fontWeight: 600,
                                                color: colors.textPrimary,
                                                fontFamily: 'JetBrains Mono, monospace',
                                            }}
                                        >
                                            ${item.currentPrice.toFixed(2)}
                                        </div>
                                        <div
                                            style={{
                                                fontSize: 10,
                                                color: colors.textMuted,
                                            }}
                                        >
                                            ${item.currentValue.toFixed(2)}
                                        </div>
                                    </div>

                                    {/* P&L */}
                                    <div>
                                        <div
                                            style={{
                                                fontSize: 13,
                                                fontWeight: 600,
                                                color: isPositive ? '#00d4aa' : '#ff4d6a',
                                                fontFamily: 'JetBrains Mono, monospace',
                                            }}
                                        >
                                            {isPositive ? '+' : ''}{pnlAmount.toFixed(2)}
                                        </div>
                                        <div
                                            style={{
                                                fontSize: 11,
                                                color: isPositive ? '#00d4aa' : '#ff4d6a',
                                            }}
                                        >
                                            {isPositive ? '+' : ''}{pnlPct.toFixed(2)}%
                                        </div>
                                    </div>

                                    {/* Arrow indicator */}
                                    <div
                                        style={{
                                            fontSize: 20,
                                            color: colors.textMuted,
                                            textAlign: 'right',
                                        }}
                                    >
                                        →
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Portfolio;