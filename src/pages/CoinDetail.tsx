import React, { useState } from 'react';
import {
    useParams,
    useNavigate,
} from 'react-router-dom';
import { coins } from '../data/coins';
import ExchangePanel from '../components/ExchangePanel';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';

const CoinDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [timeframe, setTimeframe] =
        useState('24H');

    const coin = coins.find((c) => c.id === id);

    if (!coin) {
        return (
            <div style={styles.notFound}>
                <h2>Coin not found</h2>
                <button
                    style={styles.backBtn}
                    onClick={() => navigate('/')}
                >
                    ← Back to Market
                </button>
            </div>
        );
    }

    const isPositive = coin.change24h >= 0;

    const formatNum = (n: number): string => {
        if (n >= 1e12)
            return `$${(n / 1e12).toFixed(2)}T`;
        if (n >= 1e9)
            return `$${(n / 1e9).toFixed(2)}B`;
        if (n >= 1e6)
            return `$${(n / 1e6).toFixed(2)}M`;
        return `$${n.toFixed(2)}`;
    };

    return (
        <div style={styles.page}>
            <div style={styles.container}>
                {/* Back */}
                <button
                    style={styles.backLink}
                    onClick={() => navigate('/')}
                >
                    ← Market
                </button>

                {/* Header */}
                <div style={styles.header}>
                    <div style={styles.coinMeta}>
                        <div
                            style={{
                                ...styles.bigIcon,
                                background: coin.color + '22',
                                border: `2px solid ${coin.color}44`,
                            }}
                        >
                            <span
                                style={{
                                    color: coin.color,
                                    fontSize: 32,
                                    fontWeight: 900,
                                }}
                            >
                                {coin.icon}
                            </span>
                        </div>

                        <div>
                            <h1 style={styles.coinTitle}>
                                {coin.name}
                            </h1>

                            <div style={styles.coinTags}>
                                <span style={styles.tag}>
                                    {coin.symbol}/USD
                                </span>
                                <span style={styles.tag}>
                                    Layer 1
                                </span>
                                <span style={styles.tag}>
                                    Proof of Work
                                </span>
                            </div>
                        </div>
                    </div>

                    <div style={styles.priceBlock}>
                        <div
                            style={styles.bigPrice}
                            className="mono"
                        >
                            {coin.price >= 1
                                ? `$${coin.price.toLocaleString()}`
                                : `$${coin.price.toFixed(4)}`}
                        </div>

                        <div
                            style={{
                                ...styles.bigChange,
                                color: isPositive
                                    ? '#00d4aa'
                                    : '#ff4d6a',
                                background: isPositive
                                    ? 'rgba(0,212,170,0.1)'
                                    : 'rgba(255,77,106,0.1)',
                                border: `1px solid ${isPositive
                                        ? 'rgba(0,212,170,0.25)'
                                        : 'rgba(255,77,106,0.25)'
                                    }`,
                            }}
                        >
                            {isPositive ? '▲' : '▼'}{' '}
                            {Math.abs(coin.change24h).toFixed(2)}%
                            (24h)
                        </div>
                    </div>
                </div>

                {/* Main Grid */}
                <div style={styles.mainGrid}>
                    {/* LEFT */}
                    <div style={styles.leftCol}>
                        {/* Chart */}
                        <div style={styles.chartCard}>
                            <div style={styles.chartTop}>
                                <h3 style={styles.sectionTitle}>
                                    Price Chart
                                </h3>

                                <div style={styles.timeframes}>
                                    {[
                                        '1H',
                                        '24H',
                                        '7D',
                                        '1M',
                                        '1Y',
                                    ].map((tf) => (
                                        <button
                                            key={tf}
                                            onClick={() =>
                                                setTimeframe(tf)
                                            }
                                            style={{
                                                ...styles.tfBtn,
                                                background:
                                                    timeframe === tf
                                                        ? 'rgba(0,144,255,0.15)'
                                                        : 'transparent',
                                                color:
                                                    timeframe === tf
                                                        ? '#0090ff'
                                                        : '#8892a4',
                                                border: `1px solid ${timeframe === tf
                                                        ? 'rgba(0,144,255,0.3)'
                                                        : 'transparent'
                                                    }`,
                                            }}
                                        >
                                            {tf}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div
                                style={{
                                    height: 280,
                                    marginTop: 16,
                                }}
                            >
                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >
                                    <AreaChart
                                        data={coin.chartData}
                                    >
                                        <defs>
                                            <linearGradient
                                                id="colorGrad"
                                                x1="0"
                                                y1="0"
                                                x2="0"
                                                y2="1"
                                            >
                                                <stop
                                                    offset="5%"
                                                    stopColor={
                                                        isPositive
                                                            ? '#00d4aa'
                                                            : '#ff4d6a'
                                                    }
                                                    stopOpacity={0.15}
                                                />
                                                <stop
                                                    offset="95%"
                                                    stopColor={
                                                        isPositive
                                                            ? '#00d4aa'
                                                            : '#ff4d6a'
                                                    }
                                                    stopOpacity={0}
                                                />
                                            </linearGradient>
                                        </defs>

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="rgba(255,255,255,0.04)"
                                        />

                                        <XAxis
                                            dataKey="time"
                                            stroke="#4a5568"
                                            tick={{ fontSize: 11 }}
                                        />

                                        <YAxis
                                            stroke="#4a5568"
                                            tick={{ fontSize: 11 }}
                                            width={80}
                                            tickFormatter={(v) =>
                                                v >= 1
                                                    ? `$${v.toLocaleString()}`
                                                    : `$${v.toFixed(4)}`
                                            }
                                        />

                                        <Tooltip
                                            contentStyle={{
                                                background: '#0f1520',
                                                border:
                                                    '1px solid rgba(255,255,255,0.1)',
                                                borderRadius: 10,
                                                color: '#f0f4ff',
                                                fontSize: 13,
                                            }}
                                            formatter={(v: any) => [
                                                `$${Number(v).toFixed(2)}`,
                                                'Price'
                                            ]}
                                        />

                                        <Area
                                            type="monotone"
                                            dataKey="price"
                                            stroke={
                                                isPositive
                                                    ? '#00d4aa'
                                                    : '#ff4d6a'
                                            }
                                            strokeWidth={2.5}
                                            fill="url(#colorGrad)"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Stats */}
                        <div style={styles.statsGrid}>
                            {[
                                {
                                    label: 'Market Cap',
                                    value: formatNum(
                                        coin.marketCap
                                    ),
                                },
                                {
                                    label: '24h Volume',
                                    value: formatNum(
                                        coin.volume24h
                                    ),
                                },
                                {
                                    label: '24h High',
                                    value:
                                        coin.high24h >= 1
                                            ? `$${coin.high24h.toLocaleString()}`
                                            : `$${coin.high24h.toFixed(
                                                4
                                            )}`,
                                },
                                {
                                    label: '24h Low',
                                    value:
                                        coin.low24h >= 1
                                            ? `$${coin.low24h.toLocaleString()}`
                                            : `$${coin.low24h.toFixed(
                                                4
                                            )}`,
                                },
                                {
                                    label: 'Circulating Supply',
                                    value: `${(
                                        coin.circulatingSupply /
                                        1e6
                                    ).toFixed(2)}M ${coin.symbol
                                        }`,
                                },
                                {
                                    label: 'All-Time High',
                                    value:
                                        coin.price >= 1
                                            ? `$${(
                                                coin.price * 1.3
                                            ).toLocaleString()}`
                                            : `$${(
                                                coin.price * 1.3
                                            ).toFixed(4)}`,
                                },
                            ].map((stat) => (
                                <div
                                    key={stat.label}
                                    style={styles.statBox}
                                >
                                    <div
                                        style={styles.statLabel}
                                    >
                                        {stat.label}
                                    </div>
                                    <div
                                        style={styles.statValue}
                                        className="mono"
                                    >
                                        {stat.value}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Description */}
                        <div style={styles.descCard}>
                            <h3 style={styles.sectionTitle}>
                                About {coin.name}
                            </h3>
                            <p style={styles.descText}>
                                {coin.description}
                            </p>
                        </div>
                    </div>

                    {/* RIGHT */}
                    <div style={styles.rightCol}>
                        <ExchangePanel
                            defaultCoin={coin}
                        />

                        {/* Related */}
                        <div style={styles.relatedCard}>
                            <h3
                                style={{
                                    ...styles.sectionTitle,
                                    marginBottom: 16,
                                }}
                            >
                                Related Assets
                            </h3>

                            {coins
                                .filter(
                                    (c) => c.id !== coin.id
                                )
                                .slice(0, 5)
                                .map((c) => (
                                    <div
                                        key={c.id}
                                        style={styles.relatedRow}
                                        onClick={() =>
                                            navigate(`/coin/${c.id}`)
                                        }
                                    >
                                        <div
                                            style={{
                                                ...styles.relatedIcon,
                                                background:
                                                    c.color + '22',
                                                border: `1px solid ${c.color}44`,
                                            }}
                                        >
                                            <span
                                                style={{
                                                    color: c.color,
                                                    fontWeight: 700,
                                                }}
                                            >
                                                {c.icon}
                                            </span>
                                        </div>

                                        <div>
                                            <div>
                                                {c.name}
                                            </div>
                                            <div
                                                style={{
                                                    fontSize: 11,
                                                    color: '#8892a4',
                                                }}
                                            >
                                                {c.symbol}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles: Record<string, React.CSSProperties> = {
    page: {
        minHeight: '100vh',
        paddingBottom: 80,
    },
    container: {
        maxWidth: 1400,
        margin: '0 auto',
        padding: '32px',
    },
    notFound: {
        textAlign: 'center',
        paddingTop: 100,
        color: '#f0f4ff',
    },
    backBtn: {
        marginTop: 24,
        padding: '10px 24px',
        background: '#0090ff',
        border: 'none',
        borderRadius: 8,
        color: '#fff',
        cursor: 'pointer',
        fontWeight: 700,
    },
    backLink: {
        background: 'none',
        border: 'none',
        color: '#8892a4',
        cursor: 'pointer',
        marginBottom: 24,
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: 32,
        flexWrap: 'wrap',
        gap: 20,
    },
    coinMeta: {
        display: 'flex',
        alignItems: 'center',
        gap: 16,
    },
    bigIcon: {
        width: 72,
        height: 72,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    coinTitle: {
        fontSize: 36,
        fontWeight: 900,
        color: '#f0f4ff',
    },
    coinTags: {
        display: 'flex',
        gap: 8,
    },
    tag: {
        fontSize: 11,
        color: '#8892a4',
    },
    priceBlock: {
        textAlign: 'right',
    },
    bigPrice: {
        fontSize: 42,
        fontWeight: 900,
    },
    bigChange: {
        padding: '6px 16px',
        borderRadius: 20,
        fontSize: 15,
        fontWeight: 700,
    },
    mainGrid: {
        display: 'grid',
        gridTemplateColumns: '1fr 360px',
        gap: 24,
    },
    leftCol: {
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
    },
    rightCol: {
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
    },
    chartCard: {
        background: '#0f1520',
        borderRadius: 20,
        padding: 24,
    },
    chartTop: {
        display: 'flex',
        justifyContent: 'space-between',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 700,
    },
    timeframes: {
        display: 'flex',
        gap: 4,
    },
    tfBtn: {
        padding: '5px 12px',
        borderRadius: 20,
        cursor: 'pointer',
    },
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 12,
    },
    statBox: {
        background: '#0f1520',
        borderRadius: 14,
        padding: 16,
    },
    statLabel: {
        fontSize: 11,
        color: '#8892a4',
    },
    statValue: {
        fontSize: 16,
        fontWeight: 800,
    },
    descCard: {
        background: '#0f1520',
        borderRadius: 20,
        padding: 24,
    },
    descText: {
        fontSize: 14,
        color: '#8892a4',
        lineHeight: 1.7,
    },
    relatedCard: {
        background: '#0f1520',
        borderRadius: 20,
        padding: 20,
    },
    relatedRow: {
        display: 'flex',
        gap: 12,
        padding: 10,
        cursor: 'pointer',
    },
    relatedIcon: {
        width: 36,
        height: 36,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
};

export default CoinDetail;