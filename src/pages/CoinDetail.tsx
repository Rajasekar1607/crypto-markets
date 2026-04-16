import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { coins as STATIC_COINS } from '../data/coins';
import { useTheme } from '../context/ThemeContext';
import { useWallet } from '../context/WalletContext';
import { useCurrency } from '../context/CurrencyContext';
import {
  AreaChart,
  Area,
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';

/* ─────────────────────────── Types ─────────────────────────── */
type ChartMode = 'area' | 'candle' | 'depth';
type TradeTab = 'spot' | 'futures';
type OrderType = 'market' | 'limit' | 'stop';
type TradeMode = 'buy' | 'sell';
type FutSide = 'long' | 'short';

interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  isUp: boolean;
}

interface DepthPt {
  price: number;
  bids: number;
  asks: number;
}

interface BookRow {
  price: number;
  amount: number;
  total: number;
}

interface Trade {
  id: number;
  price: number;
  amount: number;
  side: 'buy' | 'sell';
  time: string;
}

interface FutPos {
  id: string;
  side: FutSide;
  leverage: number;
  entry: number;
  size: number;
  notional: number;
  liq: number;
  coinId: string;
}

interface OpenOrder {
  id: string;
  side: TradeMode;
  type: 'limit' | 'stop';
  price: number;
  amount: number;
}

/* ─────────────────────────── Helpers ────────────────────────── */
const fp = (n: number) =>
  n >= 1
    ? `$${n.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : `$${n.toFixed(6)}`;

const fb = (n: number) =>
  n >= 1e9
    ? `$${(n / 1e9).toFixed(2)}B`
    : n >= 1e6
      ? `$${(n / 1e6).toFixed(2)}M`
      : `$${n.toFixed(2)}`;

const genCandles = (base: number, n = 40): Candle[] => {
  let p = base;
  return Array.from({ length: n }, (_, i) => {
    const o = p;
    const d = (Math.random() - 0.48) * p * 0.022;
    const c = Math.max(o + d, 0.0001);
    const h = Math.max(o, c) * (1 + Math.random() * 0.008);
    const l = Math.min(o, c) * (1 - Math.random() * 0.008);
    p = c;
    const dt = new Date();
    dt.setHours(dt.getHours() - (n - i));
    return {
      time: `${dt.getMonth() + 1}/${dt.getDate()} ${dt.getHours()}h`,
      open: parseFloat(o.toFixed(base >= 1 ? 2 : 6)),
      high: parseFloat(h.toFixed(base >= 1 ? 2 : 6)),
      low: parseFloat(l.toFixed(base >= 1 ? 2 : 6)),
      close: parseFloat(c.toFixed(base >= 1 ? 2 : 6)),
      volume: Math.floor(Math.random() * 6000 + 500),
      isUp: c >= o,
    };
  });
};

const genDepth = (base: number): DepthPt[] => {
  let b = 0, a = 0;
  const pts: DepthPt[] = [];
  for (let i = 20; i >= 1; i--) {
    b += Math.random() * 3 + 0.5;
    pts.push({
      price: parseFloat((base * (1 - i * 0.002)).toFixed(2)),
      bids: b,
      asks: 0,
    });
  }
  for (let i = 1; i <= 20; i++) {
    a += Math.random() * 3 + 0.5;
    pts.push({
      price: parseFloat((base * (1 + i * 0.002)).toFixed(2)),
      bids: 0,
      asks: a,
    });
  }
  return pts;
};

const LEV = [1, 2, 5, 10, 20, 50, 125];

/* ═══════════════════════════════════════════════════════════════ COMPONENT ══════════════════════════════════════════════════════════════ */
const CoinDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { colors } = useTheme();
  const { convert } = useCurrency();
  const { connected, usdBalance, holdings, buy, sell } = useWallet();
  const staticCoin = STATIC_COINS.find(c => c.id === id);

  /* live price ticker */
  const [livePrice, setLivePrice] = useState(staticCoin?.price ?? 0);
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);
  const [change24h, setChange24h] = useState(staticCoin?.change24h ?? 0);

  useEffect(() => {
    if (!staticCoin) return;
    setLivePrice(staticCoin.price);
    setChange24h(staticCoin.change24h);
    const t = setInterval(() => {
      setLivePrice(prev => {
        const v = prev > 1000 ? 0.0008 : prev > 1 ? 0.0015 : 0.004;
        const d = (Math.random() - 0.495) * prev * v;
        const nxt = parseFloat(Math.max(prev + d, 0.0001).toFixed(prev >= 1 ? 2 : 6));
        setFlash(nxt > prev ? 'up' : 'down');
        setTimeout(() => setFlash(null), 400);
        return nxt;
      });
      setChange24h(p => parseFloat((p + (Math.random() - 0.5) * 0.04).toFixed(2)));
    }, 1200);
    return () => clearInterval(t);
  }, [staticCoin]);

  /* chart data */
  const candles = useMemo(() => genCandles(staticCoin?.price ?? 100), [staticCoin]);
  const depthPts = useMemo(() => genDepth(staticCoin?.price ?? 100), [staticCoin]);
  const areaData = staticCoin?.chartData ?? [];

  /* order book */
  const [asks, setAsks] = useState<BookRow[]>([]);
  const [bids, setBids] = useState<BookRow[]>([]);

  useEffect(() => {
    const build = () => {
      const mk = (side: 'ask' | 'bid', rows = 8) =>
        Array.from({ length: rows }, (_, i) => {
          const p = parseFloat(
            (
              livePrice *
              (side === 'ask' ? 1 + (i + 1) * 0.0015 : 1 - (i + 1) * 0.0015)
            ).toFixed(livePrice >= 1 ? 2 : 6)
          );
          const a = parseFloat((Math.random() * 2 + 0.1).toFixed(4));
          return {
            price: p,
            amount: a,
            total: parseFloat((p * a).toFixed(2)),
          };
        });
      setAsks(mk('ask').reverse());
      setBids(mk('bid'));
    };
    build();
    const t = setInterval(build, 2000);
    return () => clearInterval(t);
  }, [livePrice]);

  /* trade history */
  const [trades, setTrades] = useState<Trade[]>([]);

  useEffect(() => {
    const make = () => ({
      id: Date.now() + Math.random(),
      price: parseFloat(
        (livePrice * (1 + (Math.random() - 0.5) * 0.004)).toFixed(livePrice >= 1 ? 2 : 6)
      ),
      amount: parseFloat((Math.random() * 1.5).toFixed(4)),
      side: Math.random() > 0.5 ? 'buy' : ('sell' as 'buy' | 'sell'),
      time: new Date().toLocaleTimeString(),
    });
    setTrades(
      Array.from({ length: 14 }, (_, i) => ({
        ...make(),
        id: i,
        time: new Date(Date.now() - i * 3000).toLocaleTimeString(),
      }))
    );
    const t = setInterval(
      () => setTrades(p => [make(), ...p.slice(0, 13)]),
      1200
    );
    return () => clearInterval(t);
  }, [livePrice]);

  /* UI state */
  const [chartMode, setChartMode] = useState<ChartMode>('candle');
  const [tradeTab, setTradeTab] = useState<TradeTab>('spot');
  const [orderType, setOrderType] = useState<OrderType>('market');
  const [tradeMode, setTradeMode] = useState<TradeMode>('buy');
  const [usdAmount, setUsdAmount] = useState('');
  const [limitPrice, setLimitPrice] = useState('');
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  /* futures state */
  const [futSide, setFutSide] = useState<FutSide>('long');
  const [futLev, setFutLev] = useState(10);
  const [futSize, setFutSize] = useState('');
  const [futPositions, setFutPositions] = useState<FutPos[]>([]);

  /* open orders */
  const [openOrders, setOpenOrders] = useState<OpenOrder[]>([]);
  const [closedOrders, setClosedOrders] = useState<OpenOrder[]>([]);
  const [orderTab, setOrderTab] = useState<'open' | 'history'>('open');

  /* ── not found ── */
  if (!staticCoin)
    return (
      <div style={{ textAlign: 'center', paddingTop: 100, color: colors.textPrimary }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>🔍</div>
        <h2 style={{ marginBottom: 16 }}>Coin not found</h2>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '10px 24px',
            background: colors.accentBlue,
            border: 'none',
            borderRadius: 8,
            color: '#fff',
            cursor: 'pointer',
            fontWeight: 700,
            fontFamily: 'Inter, sans-serif',
          }}
        >
          ← Back to Market
        </button>
      </div>
    );

  const coin = staticCoin;
  const isPos = change24h >= 0;
  const holding = holdings.find(h => h.coinId === coin.id);
  const parsedAmt = parseFloat(usdAmount) || 0;
  const fee = parsedAmt * 0.001;
  const holdingVal = holding ? holding.amount * livePrice : 0;
  const sliderBal = tradeMode === 'buy' ? usdBalance : holdingVal;
  const sliderPct = sliderBal > 0 ? Math.min((parsedAmt / sliderBal) * 100, 100) : 0;

  /* handlers */
  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  };

  const handleTrade = () => {
    const amt = parseFloat(usdAmount);
    if (isNaN(amt) || amt <= 0) return showToast('Enter a valid amount.', false);
    if (orderType !== 'market') {
      const lp = parseFloat(limitPrice);
      if (isNaN(lp) || lp <= 0) return showToast('Enter a valid price.', false);
      setOpenOrders(p => [
        {
          id: Math.random().toString(36).slice(2, 8).toUpperCase(),
          side: tradeMode,
          type: orderType as 'limit' | 'stop',
          price: lp,
          amount: amt,
        },
        ...p,
      ]);
      showToast(
        `${orderType.toUpperCase()} order placed: ${tradeMode} ${coin.symbol} @ $${lp}`,
        true
      );
      setUsdAmount('');
      return;
    }
    const result = tradeMode === 'buy' ? buy(coin, amt) : sell(coin, amt);
    if (result === 'success') {
      showToast(
        `✅ ${tradeMode === 'buy' ? 'Bought' : 'Sold'} ${(amt / livePrice).toFixed(6)} ${coin.symbol
        }`,
        true
      );
      setUsdAmount('');
    } else {
      showToast(`⚠️ ${result}`, false);
    }
  };

  const handleFutOpen = () => {
    if (!connected) return showToast('Connect wallet first.', false);
    const sz = parseFloat(futSize);
    if (isNaN(sz) || sz <= 0) return showToast('Enter margin size.', false);
    if (sz > usdBalance) return showToast('Insufficient balance.', false);
    const liq =
      futSide === 'long'
        ? livePrice * (1 - 0.9 / futLev)
        : livePrice * (1 + 0.9 / futLev);
    setFutPositions(p => [
      {
        id: Math.random().toString(36).slice(2, 10).toUpperCase(),
        coinId: coin.id,
        side: futSide,
        leverage: futLev,
        entry: livePrice,
        size: sz,
        notional: sz * futLev,
        liq: parseFloat(liq.toFixed(2)),
      },
      ...p,
    ]);
    showToast(`${futSide.toUpperCase()} ${coin.symbol} ×${futLev} opened!`, true);
    setFutSize('');
  };

  /* shared style helpers */
  const C: React.CSSProperties = {
    background: colors.bgCard,
    border: `1px solid ${colors.border}`,
    borderRadius: 16,
  };
  const L: React.CSSProperties = {
    fontSize: 10,
    color: colors.textSecondary,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    display: 'block',
    marginBottom: 6,
  };
  const IW: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    background: colors.bgSecondary,
    border: `1px solid ${colors.border}`,
    borderRadius: 10,
    padding: '0 12px',
    gap: 8,
  };
  const IS: React.CSSProperties = {
    flex: 1,
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: colors.textPrimary,
    fontFamily: 'JetBrains Mono, monospace',
    fontWeight: 800,
    padding: '10px 0',
  };

  /* futures pnl */
  const fPnl = (pos: FutPos) =>
    ((livePrice - pos.entry) / pos.entry) * pos.notional * (pos.side === 'long' ? 1 : -1);
  const fPnlPct = (pos: FutPos) =>
    ((livePrice - pos.entry) / pos.entry) * pos.leverage * 100 * (pos.side === 'long' ? 1 : -1);

  /* ═══════════════════ RENDER ═══════════════════ */
  return (
    <div style={{ minHeight: '100vh', background: colors.bgPrimary, paddingBottom: 60 }}>
      <div style={{ maxWidth: 1700, margin: '0 auto', padding: '20px 24px' }}>
        {/* Back */}
        <button
          onClick={() => navigate('/')}
          style={{
            background: 'none',
            border: 'none',
            color: colors.textSecondary,
            fontSize: 13,
            cursor: 'pointer',
            marginBottom: 16,
            fontFamily: 'Inter, sans-serif',
          }}
        >
          ← Back to Market
        </button>

        {/* ═══ TWO-COLUMN OUTER GRID ═══ LEFT : 58% — Chart + Stats + About RIGHT : 42% — Trade + OrderBook split horizontally */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '58% 42%',
            gap: 18,
            alignItems: 'start',
          }}
        >
          {/* ████████████ LEFT COLUMN ████████████ */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Coin header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: '50%',
                    background: coin.color + '22',
                    border: `2px solid ${coin.color}55`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <span style={{ color: coin.color, fontSize: 24, fontWeight: 900 }}>
                    {coin.icon}
                  </span>
                </div>
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                      marginBottom: 5,
                    }}
                  >
                    <h1
                      style={{
                        fontSize: 26,
                        fontWeight: 900,
                        color: colors.textPrimary,
                        margin: 0,
                      }}
                    >
                      {coin.name}
                    </h1>
                    <span
                      style={{
                        padding: '2px 9px',
                        background: 'rgba(255,255,255,0.05)',
                        border: `1px solid ${colors.border}`,
                        borderRadius: 20,
                        fontSize: 10,
                        color: colors.textSecondary,
                        fontWeight: 600,
                      }}
                    >
                      {coin.symbol}/USD
                    </span>
                    <span
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 9,
                        fontWeight: 700,
                        color: '#00d4aa',
                      }}
                    >
                      <span
                        style={{
                          width: 5,
                          height: 5,
                          borderRadius: '50%',
                          background: '#00d4aa',
                          boxShadow: '0 0 5px #00d4aa',
                          display: 'inline-block',
                        }}
                      />
                      LIVE
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 5 }}>
                    {['Layer 1', 'PoW', 'DeFi'].map(t => (
                      <span
                        key={t}
                        style={{
                          padding: '2px 7px',
                          background: 'rgba(0,144,255,0.07)',
                          border: '1px solid rgba(0,144,255,0.15)',
                          borderRadius: 8,
                          fontSize: 9,
                          color: colors.accentBlue,
                          fontWeight: 700,
                        }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div
                  style={{
                    fontSize: 36,
                    fontWeight: 900,
                    fontFamily: 'JetBrains Mono, monospace',
                    color:
                      flash === 'up'
                        ? '#00d4aa'
                        : flash === 'down'
                          ? '#ff4d6a'
                          : colors.textPrimary,
                    transition: 'color 0.3s',
                    marginBottom: 5,
                  }}
                >
                  {convert(livePrice)}
                </div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '5px 14px',
                    borderRadius: 20,
                    fontSize: 13,
                    fontWeight: 700,
                    color: isPos ? '#00d4aa' : '#ff4d6a',
                    background: isPos
                      ? 'rgba(0,212,170,0.1)'
                      : 'rgba(255,77,106,0.1)',
                    border: `1px solid ${isPos ? 'rgba(0,212,170,0.25)' : 'rgba(255,77,106,0.25)'
                      }`,
                  }}
                >
                  {isPos ? '▲' : '▼'} {Math.abs(change24h).toFixed(2)}% (24h)
                </div>
              </div>
            </div>

            {/* 24h stat strip */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
              {[
                { l: '24h High', v: fp(coin.high24h) },
                { l: '24h Low', v: fp(coin.low24h) },
                { l: 'Market Cap', v: fb(coin.marketCap) },
                { l: 'Volume', v: fb(coin.volume24h) },
              ].map(s => (
                <div key={s.l} style={{ ...C, padding: '11px 14px' }}>
                  <div
                    style={{
                      fontSize: 9,
                      color: colors.textMuted,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      marginBottom: 4,
                    }}
                  >
                    {s.l}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 800,
                      color: colors.textPrimary,
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                  >
                    {s.v}
                  </div>
                </div>
              ))}
            </div>

            {/* Chart card */}
            <div style={{ ...C, padding: 18 }}>
              {/* Toolbar */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 14,
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', gap: 5 }}>
                  {(['area', 'candle', 'depth'] as ChartMode[]).map(m => (
                    <button
                      key={m}
                      onClick={() => setChartMode(m)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: 7,
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'Inter, sans-serif',
                        background:
                          chartMode === m ? 'rgba(0,144,255,0.15)' : 'transparent',
                        color: chartMode === m ? colors.accentBlue : colors.textSecondary,
                        border: `1px solid ${chartMode === m ? 'rgba(0,144,255,0.3)' : 'transparent'
                          }`,
                      }}
                    >
                      {m === 'area' ? '📈 Area' : m === 'candle' ? '🕯 Candle' : '📊 Depth'}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  {['1H', '4H', '1D', '1W'].map(tf => (
                    <button
                      key={tf}
                      style={{
                        padding: '4px 9px',
                        borderRadius: 20,
                        fontSize: 10,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'Inter, sans-serif',
                        background: 'rgba(0,144,255,0.1)',
                        color: colors.accentBlue,
                        border: '1px solid rgba(0,144,255,0.2)',
                      }}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>

              {/* Area */}
              {chartMode === 'area' && (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={areaData}>
                    <defs>
                      <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor={isPos ? '#00d4aa' : '#ff4d6a'}
                          stopOpacity={0.15}
                        />
                        <stop
                          offset="95%"
                          stopColor={isPos ? '#00d4aa' : '#ff4d6a'}
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis
                      dataKey="time"
                      stroke={colors.textMuted}
                      tick={{ fontSize: 9, fill: colors.textMuted }}
                    />
                    <YAxis
                      stroke={colors.textMuted}
                      tick={{ fontSize: 9, fill: colors.textMuted }}
                      width={80}
                      tickFormatter={fp}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        return (
                          <div style={{
                            background: colors.bgCard,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 10,
                            padding: '8px 12px',
                            fontSize: 11,
                            color: colors.textPrimary,
                          }}>
                            <div>Price: {fp(payload[0].value as number)}</div>
                          </div>
                        );
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="price"
                      stroke={isPos ? '#00d4aa' : '#ff4d6a'}
                      strokeWidth={2.5}
                      fill="url(#ag)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}

              {/* Candle */}
              {chartMode === 'candle' && (
                <>
                  <ResponsiveContainer width="100%" height={260}>
                    <ComposedChart data={candles}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(255,255,255,0.04)"
                      />
                      <XAxis
                        dataKey="time"
                        stroke={colors.textMuted}
                        tick={{ fontSize: 9, fill: colors.textMuted }}
                        interval={Math.floor(candles.length / 7)}
                      />
                      <YAxis
                        stroke={colors.textMuted}
                        tick={{ fontSize: 9, fill: colors.textMuted }}
                        width={80}
                        tickFormatter={fp}
                        domain={['auto', 'auto']}
                      />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0].payload as Candle;
                          return (
                            <div
                              style={{
                                padding: '10px 13px',
                                background: colors.bgCard,
                                border: `1px solid ${colors.border}`,
                                borderRadius: 10,
                              }}
                            >
                              <div
                                style={{
                                  fontWeight: 700,
                                  color: colors.textPrimary,
                                  marginBottom: 7,
                                  fontSize: 11,
                                }}
                              >
                                {coin.symbol} · {d.time}
                              </div>
                              {[
                                { l: 'O', v: fp(d.open), c: '#8892a4' },
                                { l: 'H', v: fp(d.high), c: '#00d4aa' },
                                { l: 'L', v: fp(d.low), c: '#ff4d6a' },
                                {
                                  l: 'C',
                                  v: fp(d.close),
                                  c: d.isUp ? '#00d4aa' : '#ff4d6a',
                                },
                              ].map(r => (
                                <div
                                  key={r.l}
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    gap: 16,
                                    fontSize: 11,
                                    marginBottom: 3,
                                  }}
                                >
                                  <span style={{ color: colors.textSecondary }}>
                                    {r.l}
                                  </span>
                                  <span
                                    style={{
                                      color: r.c,
                                      fontFamily: 'JetBrains Mono, monospace',
                                      fontWeight: 600,
                                    }}
                                  >
                                    {r.v}
                                  </span>
                                </div>
                              ))}
                            </div>
                          );
                        }}
                      />
                      <Bar dataKey="close" minPointSize={2}>
                        {candles.map((c, i) => (
                          <Cell
                            key={i}
                            fill={
                              c.isUp
                                ? 'rgba(0,212,170,0.75)'
                                : 'rgba(255,77,106,0.75)'
                            }
                          />
                        ))}
                      </Bar>
                    </ComposedChart>
                  </ResponsiveContainer>
                  <ResponsiveContainer width="100%" height={44}>
                    <ComposedChart
                      data={candles}
                      margin={{ top: 2, right: 0, left: 0, bottom: 0 }}
                    >
                      <XAxis hide />
                      <YAxis hide />
                      <Bar dataKey="volume">
                        {candles.map((c, i) => (
                          <Cell
                            key={i}
                            fill={
                              c.isUp
                                ? 'rgba(0,212,170,0.4)'
                                : 'rgba(255,77,106,0.4)'
                            }
                          />
                        ))}
                      </Bar>
                    </ComposedChart>
                  </ResponsiveContainer>
                  <div
                    style={{
                      textAlign: 'right',
                      fontSize: 9,
                      color: colors.textMuted,
                      marginTop: -4,
                    }}
                  >
                    VOL
                  </div>
                </>
              )}

              {/* Depth */}
              {chartMode === 'depth' && (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={depthPts}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis
                      dataKey="price"
                      stroke={colors.textMuted}
                      tick={{ fontSize: 9, fill: colors.textMuted }}
                      tickFormatter={v => `$${Number(v).toLocaleString()}`}
                    />
                    <YAxis
                      stroke={colors.textMuted}
                      tick={{ fontSize: 9, fill: colors.textMuted }}
                      width={36}
                    />
                    <Tooltip
                      contentStyle={{
                        background: colors.bgCard,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                        fontSize: 11,
                        color: colors.textPrimary,
                      }}
                      formatter={(value: any, name: any) => [
                        Number(value).toFixed(2),
                        name === 'bids' ? 'Bid Depth' : 'Ask Depth',
                      ]}
                      labelFormatter={v => `$${Number(v).toLocaleString()}`}
                    />
                    <Area
                      type="stepAfter"
                      dataKey="bids"
                      stroke="#00d4aa"
                      fill="rgba(0,212,170,0.15)"
                      strokeWidth={1.5}
                    />
                    <Area
                      type="stepBefore"
                      dataKey="asks"
                      stroke="#ff4d6a"
                      fill="rgba(255,77,106,0.15)"
                      strokeWidth={1.5}
                    />
                    <ReferenceLine
                      x={livePrice}
                      stroke={colors.accentBlue}
                      strokeDasharray="4 4"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Stats grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
              {[
                { l: 'Market Cap', v: fb(coin.marketCap) },
                { l: '24h Volume', v: fb(coin.volume24h) },
                { l: '24h High', v: fp(coin.high24h) },
                { l: '24h Low', v: fp(coin.low24h) },
                {
                  l: 'Circ. Supply',
                  v: `${(coin.circulatingSupply / 1e6).toFixed(1)}M ${coin.symbol}`,
                },
                { l: 'My Holdings', v: holding ? `${holding.amount.toFixed(4)} ${coin.symbol}` : '—' },
              ].map(s => (
                <div key={s.l} style={{ ...C, padding: '12px 14px' }}>
                  <div
                    style={{
                      fontSize: 9,
                      color: colors.textMuted,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      marginBottom: 4,
                    }}
                  >
                    {s.l}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 800,
                      color:
                        s.l === 'My Holdings' && holding ? coin.color : colors.textPrimary,
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                  >
                    {s.v}
                  </div>
                </div>
              ))}
            </div>

            {/* About */}
            <div style={{ ...C, padding: 18 }}>
              <h3
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: colors.textPrimary,
                  marginBottom: 10,
                }}
              >
                About {coin.name}
              </h3>
              <p
                style={{
                  fontSize: 13,
                  color: colors.textSecondary,
                  lineHeight: 1.8,
                  margin: 0,
                }}
              >
                {coin.description}
              </p>
            </div>

            {/* Open Orders */}
            <div style={{ ...C, overflow: 'hidden' }}>
              <div
                style={{
                  display: 'flex',
                  background: colors.bgSecondary,
                  borderBottom: `1px solid ${colors.border}`,
                }}
              >
                {(['open', 'history'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setOrderTab(t)}
                    style={{
                      flex: 1,
                      padding: '11px 0',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: `2px solid ${orderTab === t ? colors.accentBlue : 'transparent'
                        }`,
                      color: orderTab === t ? colors.accentBlue : colors.textSecondary,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'Inter, sans-serif',
                      transition: 'all 0.2s',
                    }}
                  >
                    {t === 'open' ? `Open Orders (${openOrders.length})` : 'Order History'}
                  </button>
                ))}
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1fr 1fr 64px',
                  gap: 8,
                  padding: '9px 16px',
                  fontSize: 9,
                  color: colors.textMuted,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  borderBottom: `1px solid ${colors.border}`,
                }}
              >
                <span>Side</span>
                <span>Type</span>
                <span>Price</span>
                <span>Amount</span>
                <span></span>
              </div>
              {(orderTab === 'open' ? openOrders : closedOrders).length === 0 ? (
                <div
                  style={{
                    padding: '22px 16px',
                    textAlign: 'center',
                    color: colors.textMuted,
                    fontSize: 12,
                  }}
                >
                  No orders
                </div>
              ) : (
                (orderTab === 'open' ? openOrders : closedOrders).map(o => (
                  <div
                    key={o.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr 1fr 1fr 64px',
                      gap: 8,
                      padding: '10px 16px',
                      alignItems: 'center',
                      borderBottom: `1px solid ${colors.border}`,
                      fontSize: 12,
                    }}
                  >
                    <span
                      style={{
                        fontWeight: 700,
                        color: o.side === 'buy' ? '#00d4aa' : '#ff4d6a',
                        textTransform: 'uppercase',
                      }}
                    >
                      {o.side}
                    </span>
                    <span
                      style={{
                        color: colors.textSecondary,
                        textTransform: 'capitalize',
                      }}
                    >
                      {o.type}
                    </span>
                    <span
                      style={{
                        fontFamily: 'JetBrains Mono, monospace',
                        color: colors.textPrimary,
                      }}
                    >
                      {o.price >= 1 ? `$${o.price.toLocaleString()}` : `$${o.price.toFixed(6)}`}
                    </span>
                    <span
                      style={{
                        fontFamily: 'JetBrains Mono, monospace',
                        color: colors.textSecondary,
                      }}
                    >
                      ${o.amount.toFixed(2)}
                    </span>
                    {orderTab === 'open' ? (
                      <button
                        onClick={() => {
                          setClosedOrders(p => [o, ...p]);
                          setOpenOrders(p => p.filter(x => x.id !== o.id));
                        }}
                        style={{
                          padding: '3px 8px',
                          background: 'rgba(255,77,106,0.08)',
                          border: '1px solid rgba(255,77,106,0.2)',
                          borderRadius: 5,
                          color: '#ff4d6a',
                          fontSize: 10,
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontFamily: 'Inter, sans-serif',
                        }}
                      >
                        Cancel
                      </button>
                    ) : (
                      <span style={{ fontSize: 10, color: '#ff4d6a', fontWeight: 700 }}>
                        Cancelled
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
          {/* ████████████ END LEFT ████████████ */}

          {/* ████████████ RIGHT COLUMN ████████████ */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* ─── INNER 2-COL: Trade Panel | Order Book ─── */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 14,
                alignItems: 'start',
              }}
            >
              {/* ══ TRADE PANEL ══ */}
              <div
                style={{
                  ...C,
                  padding: 18,
                  position: 'sticky',
                  top: 72,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 13,
                }}
              >
                <h3
                  style={{
                    fontSize: 14,
                    fontWeight: 800,
                    color: colors.textPrimary,
                    margin: 0,
                  }}
                >
                  Trade {coin.symbol}
                </h3>

                {/* Spot / Futures */}
                <div
                  style={{
                    display: 'flex',
                    gap: 3,
                    background: colors.bgSecondary,
                    borderRadius: 9,
                    padding: 3,
                  }}
                >
                  {(['spot', 'futures'] as TradeTab[]).map(t => (
                    <button
                      key={t}
                      onClick={() => setTradeTab(t)}
                      style={{
                        flex: 1,
                        padding: '7px 0',
                        borderRadius: 7,
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'Inter, sans-serif',
                        textTransform: 'capitalize',
                        background: tradeTab === t ? colors.bgCard : 'transparent',
                        color: tradeTab === t ? colors.textPrimary : colors.textMuted,
                        border: `1px solid ${tradeTab === t ? colors.border : 'transparent'}`,
                        boxShadow: tradeTab === t ? '0 2px 8px rgba(0,0,0,0.2)' : 'none',
                        transition: 'all 0.2s',
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {/* ─── SPOT TAB ─── */}
                {tradeTab === 'spot' && (
                  <>
                    {!connected && (
                      <div
                        style={{
                          padding: '8px 11px',
                          borderRadius: 8,
                          fontSize: 11,
                          background: 'rgba(251,191,36,0.07)',
                          border: '1px solid rgba(251,191,36,0.2)',
                          color: '#fbbf24',
                          fontWeight: 500,
                        }}
                      >
                        ⚠️ Connect wallet to trade
                      </div>
                    )}

                    {/* Buy / Sell */}
                    <div style={{ display: 'flex', gap: 6 }}>
                      {(['buy', 'sell'] as TradeMode[]).map(m => (
                        <button
                          key={m}
                          onClick={() => setTradeMode(m)}
                          style={{
                            flex: 1,
                            padding: '10px 0',
                            borderRadius: 9,
                            fontSize: 13,
                            fontWeight: 800,
                            cursor: 'pointer',
                            fontFamily: 'Inter, sans-serif',
                            background:
                              tradeMode === m
                                ? m === 'buy'
                                  ? 'rgba(0,212,170,0.16)'
                                  : 'rgba(255,77,106,0.16)'
                                : 'transparent',
                            color:
                              tradeMode === m
                                ? m === 'buy'
                                  ? '#00d4aa'
                                  : '#ff4d6a'
                                : colors.textSecondary,
                            border: `1px solid ${tradeMode === m
                              ? m === 'buy'
                                ? 'rgba(0,212,170,0.4)'
                                : 'rgba(255,77,106,0.4)'
                              : colors.border
                              }`,
                            transition: 'all 0.2s',
                          }}
                        >
                          {m === 'buy' ? '↑ Buy' : '↓ Sell'}
                        </button>
                      ))}
                    </div>

                    {/* Order type */}
                    <div style={{ display: 'flex', gap: 4 }}>
                      {(['market', 'limit', 'stop'] as OrderType[]).map(ot => (
                        <button
                          key={ot}
                          onClick={() => setOrderType(ot)}
                          style={{
                            flex: 1,
                            padding: '5px 0',
                            borderRadius: 6,
                            fontSize: 10,
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontFamily: 'Inter, sans-serif',
                            textTransform: 'capitalize',
                            background:
                              orderType === ot ? 'rgba(0,144,255,0.12)' : 'transparent',
                            color: orderType === ot ? colors.accentBlue : colors.textMuted,
                            border: `1px solid ${orderType === ot
                              ? 'rgba(0,144,255,0.25)'
                              : colors.border
                              }`,
                          }}
                        >
                          {ot}
                        </button>
                      ))}
                    </div>

                    {/* Limit price */}
                    {orderType !== 'market' && (
                      <div>
                        <label style={L}>
                          {orderType === 'limit' ? 'Limit Price' : 'Stop Price'}
                        </label>
                        <div style={IW}>
                          <span style={{ color: colors.textMuted, fontSize: 15 }}>$</span>
                          <input
                            type="number"
                            placeholder={livePrice.toFixed(2)}
                            value={limitPrice}
                            onChange={e => setLimitPrice(e.target.value)}
                            style={{ ...IS, fontSize: 15 }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Amount */}
                    <div>
                      <label style={L}>Amount (USD)</label>
                      <div style={IW}>
                        <span style={{ color: colors.textMuted, fontSize: 18, fontWeight: 700 }}>
                          $
                        </span>
                        <input
                          type="number"
                          min="0"
                          placeholder="0.00"
                          value={usdAmount}
                          onChange={e => setUsdAmount(e.target.value)}
                          style={{ ...IS, fontSize: 22 }}
                        />
                      </div>
                    </div>

                    {/* % slider */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      <div style={{ position: 'relative', height: 20, display: 'flex', alignItems: 'center' }}>
                        <div
                          style={{
                            position: 'absolute',
                            left: 0,
                            right: 0,
                            height: 4,
                            background: colors.border,
                            borderRadius: 2,
                          }}
                        />
                        <div
                          style={{
                            position: 'absolute',
                            left: 0,
                            height: 4,
                            width: `${sliderPct}%`,
                            background: 'linear-gradient(90deg,#0090ff,#00d4aa)',
                            borderRadius: 2,
                            transition: 'width 0.1s',
                          }}
                        />
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={sliderPct}
                          onChange={e =>
                            setUsdAmount(((parseFloat(e.target.value) / 100) * sliderBal).toFixed(2))
                          }
                          style={{
                            position: 'absolute',
                            width: '100%',
                            opacity: 0,
                            cursor: 'pointer',
                            height: 20,
                            margin: 0,
                          }}
                        />
                        <div
                          style={{
                            position: 'absolute',
                            left: `calc(${sliderPct}% - 8px)`,
                            width: 16,
                            height: 16,
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg,#0090ff,#00d4aa)',
                            boxShadow: '0 0 8px rgba(0,144,255,0.4)',
                            transition: 'left 0.1s',
                            pointerEvents: 'none',
                          }}
                        />
                      </div>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {[25, 50, 75, 100].map(p => (
                          <button
                            key={p}
                            onClick={() => setUsdAmount(((p / 100) * sliderBal).toFixed(2))}
                            style={{
                              flex: 1,
                              padding: '4px 0',
                              borderRadius: 5,
                              fontSize: 10,
                              fontWeight: 700,
                              cursor: 'pointer',
                              fontFamily: 'Inter, sans-serif',
                              background:
                                Math.abs(sliderPct - p) < 1
                                  ? 'rgba(0,144,255,0.15)'
                                  : 'rgba(255,255,255,0.04)',
                              color:
                                Math.abs(sliderPct - p) < 1
                                  ? colors.accentBlue
                                  : colors.textMuted,
                              border: `1px solid ${Math.abs(sliderPct - p) < 1
                                ? 'rgba(0,144,255,0.3)'
                                : colors.border
                                }`,
                            }}
                          >
                            {p}%
                          </button>
                        ))}
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: 10,
                          color: colors.textMuted,
                        }}
                      >
                        <span>Available</span>
                        <span
                          style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            fontWeight: 600,
                            color: colors.textSecondary,
                          }}
                        >
                          {tradeMode === 'buy'
                            ? `$${usdBalance.toFixed(2)}`
                            : holding
                              ? `${holding.amount.toFixed(4)} ${coin.symbol}`
                              : `0 ${coin.symbol}`}
                        </span>
                      </div>
                    </div>

                    {/* Quick amounts */}
                    <div style={{ display: 'flex', gap: 4 }}>
                      {[100, 500, 1000, 5000].map(a => (
                        <button
                          key={a}
                          onClick={() => setUsdAmount(String(a))}
                          style={{
                            flex: 1,
                            padding: '4px 0',
                            background: 'rgba(255,255,255,0.04)',
                            border: `1px solid ${colors.border}`,
                            borderRadius: 5,
                            color: colors.textMuted,
                            fontSize: 10,
                            cursor: 'pointer',
                            fontWeight: 600,
                            fontFamily: 'Inter, sans-serif',
                          }}
                        >
                          ${a >= 1000 ? `${a / 1000}K` : a}
                        </button>
                      ))}
                    </div>

                    {/* Summary */}
                    <div
                      style={{
                        background: colors.bgSecondary,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 11,
                        padding: '11px 13px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      {[
                        { l: 'Price', v: fp(livePrice) },
                        {
                          l: 'You Get',
                          v:
                            parsedAmt > 0
                              ? `${(parsedAmt / livePrice).toFixed(6)} ${coin.symbol}`
                              : '—',
                        },
                        { l: 'Fee (0.1%)', v: parsedAmt > 0 ? `$${fee.toFixed(2)}` : '—' },
                        { l: 'Total', v: parsedAmt > 0 ? `$${(parsedAmt + fee).toFixed(2)}` : '—' },
                      ].map(r => (
                        <div
                          key={r.l}
                          style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}
                        >
                          <span style={{ color: colors.textSecondary }}>{r.l}</span>
                          <span
                            style={{
                              color: colors.textPrimary,
                              fontFamily: 'JetBrains Mono, monospace',
                              fontWeight: 700,
                            }}
                          >
                            {r.v}
                          </span>
                        </div>
                      ))}
                      <div
                        style={{
                          borderTop: `1px solid ${colors.border}`,
                          paddingTop: 8,
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: 11,
                        }}
                      >
                        <span style={{ color: colors.textSecondary }}>USD Balance</span>
                        <span
                          style={{
                            color: colors.accentBlue,
                            fontFamily: 'JetBrains Mono, monospace',
                            fontWeight: 800,
                          }}
                        >
                          ${usdBalance.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Execute */}
                    <button
                      onClick={handleTrade}
                      style={{
                        padding: '14px',
                        border: 'none',
                        borderRadius: 11,
                        color: '#fff',
                        fontSize: 15,
                        fontWeight: 900,
                        cursor: connected ? 'pointer' : 'not-allowed',
                        opacity: connected ? 1 : 0.55,
                        fontFamily: 'Inter, sans-serif',
                        background:
                          tradeMode === 'buy'
                            ? 'linear-gradient(135deg,#00d4aa,#00a080)'
                            : 'linear-gradient(135deg,#ff4d6a,#cc2040)',
                        boxShadow:
                          tradeMode === 'buy'
                            ? '0 4px 24px rgba(0,212,170,0.3)'
                            : '0 4px 24px rgba(255,77,106,0.3)',
                        transition: 'all 0.2s',
                      }}
                    >
                      {tradeMode === 'buy' ? `↑ Buy ${coin.symbol}` : `↓ Sell ${coin.symbol}`}
                      {orderType !== 'market' && ` · ${orderType}`}
                    </button>

                    {/* Holding badge */}
                    {holding && (
                      <div
                        style={{
                          padding: '10px 12px',
                          background: `${coin.color}0f`,
                          border: `1px solid ${coin.color}28`,
                          borderRadius: 10,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span style={{ fontSize: 11, color: colors.textSecondary }}>
                          Your {coin.symbol}
                        </span>
                        <div style={{ textAlign: 'right' }}>
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 700,
                              color: coin.color,
                              fontFamily: 'JetBrains Mono, monospace',
                            }}
                          >
                            {holding.amount.toFixed(6)} {coin.symbol}
                          </div>
                          <div style={{ fontSize: 10, color: colors.textMuted }}>
                            ≈ ${holdingVal.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Toast */}
                    {toast && (
                      <div
                        style={{
                          padding: '10px 13px',
                          borderRadius: 10,
                          fontSize: 12,
                          fontWeight: 600,
                          lineHeight: 1.5,
                          background: toast.ok
                            ? 'rgba(0,212,170,0.1)'
                            : 'rgba(255,77,106,0.1)',
                          border: `1px solid ${toast.ok ? 'rgba(0,212,170,0.3)' : 'rgba(255,77,106,0.3)'
                            }`,
                          color: toast.ok ? '#00d4aa' : '#ff4d6a',
                          animation: 'fadeInUp 0.3s ease both',
                        }}
                      >
                        {toast.msg}
                      </div>
                    )}
                  </>
                )}

                {/* ─── FUTURES TAB ─── */}
                {tradeTab === 'futures' && (
                  <>
                    {!connected && (
                      <div
                        style={{
                          padding: '8px 11px',
                          borderRadius: 8,
                          fontSize: 11,
                          background: 'rgba(251,191,36,0.07)',
                          border: '1px solid rgba(251,191,36,0.2)',
                          color: '#fbbf24',
                          fontWeight: 500,
                        }}
                      >
                        ⚠️ Connect wallet to trade futures
                      </div>
                    )}

                    {/* Long / Short */}
                    <div style={{ display: 'flex', gap: 6 }}>
                      {(['long', 'short'] as FutSide[]).map(s => (
                        <button
                          key={s}
                          onClick={() => setFutSide(s)}
                          style={{
                            flex: 1,
                            padding: '10px 0',
                            borderRadius: 9,
                            fontSize: 13,
                            fontWeight: 800,
                            cursor: 'pointer',
                            fontFamily: 'Inter, sans-serif',
                            textTransform: 'capitalize',
                            background:
                              futSide === s
                                ? s === 'long'
                                  ? 'rgba(0,212,170,0.16)'
                                  : 'rgba(255,77,106,0.16)'
                                : 'transparent',
                            color:
                              futSide === s
                                ? s === 'long'
                                  ? '#00d4aa'
                                  : '#ff4d6a'
                                : colors.textSecondary,
                            border: `1px solid ${futSide === s
                              ? s === 'long'
                                ? 'rgba(0,212,170,0.4)'
                                : 'rgba(255,77,106,0.4)'
                              : colors.border
                              }`,
                            transition: 'all 0.2s',
                          }}
                        >
                          {s === 'long' ? '↑ Long' : '↓ Short'}
                        </button>
                      ))}
                    </div>

                    {/* Leverage */}
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          marginBottom: 7,
                          fontSize: 10,
                          color: colors.textSecondary,
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                        }}
                      >
                        <span>Leverage</span>
                        <span
                          style={{
                            color:
                              futLev >= 50
                                ? '#ff4d6a'
                                : futLev >= 20
                                  ? '#fbbf24'
                                  : '#00d4aa',
                            fontFamily: 'JetBrains Mono, monospace',
                            fontSize: 13,
                            fontWeight: 900,
                          }}
                        >
                          {futLev}×
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 9 }}>
                        {LEV.map(lv => (
                          <button
                            key={lv}
                            onClick={() => setFutLev(lv)}
                            style={{
                              padding: '4px 8px',
                              borderRadius: 5,
                              fontSize: 10,
                              fontWeight: 700,
                              cursor: 'pointer',
                              fontFamily: 'Inter, sans-serif',
                              background:
                                futLev === lv ? 'rgba(0,144,255,0.15)' : 'rgba(255,255,255,0.04)',
                              color: futLev === lv ? colors.accentBlue : colors.textMuted,
                              border: `1px solid ${futLev === lv ? 'rgba(0,144,255,0.3)' : colors.border
                                }`,
                            }}
                          >
                            {lv}×
                          </button>
                        ))}
                      </div>

                      {/* Lever slider */}
                      <div
                        style={{
                          position: 'relative',
                          height: 20,
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            left: 0,
                            right: 0,
                            height: 4,
                            background: colors.border,
                            borderRadius: 2,
                          }}
                        />
                        <div
                          style={{
                            position: 'absolute',
                            left: 0,
                            height: 4,
                            width: `${((futLev - 1) / 124) * 100}%`,
                            background: 'linear-gradient(90deg,#00d4aa,#fbbf24,#ff4d6a)',
                            borderRadius: 2,
                            transition: 'width 0.15s',
                          }}
                        />
                        <input
                          type="range"
                          min={1}
                          max={125}
                          step={1}
                          value={futLev}
                          onChange={e => setFutLev(Number(e.target.value))}
                          style={{
                            position: 'absolute',
                            width: '100%',
                            opacity: 0,
                            cursor: 'pointer',
                            height: 20,
                            margin: 0,
                          }}
                        />
                        <div
                          style={{
                            position: 'absolute',
                            left: `calc(${((futLev - 1) / 124) * 100}% - 8px)`,
                            width: 16,
                            height: 16,
                            borderRadius: '50%',
                            background:
                              futLev >= 50
                                ? '#ff4d6a'
                                : futLev >= 20
                                  ? '#fbbf24'
                                  : '#00d4aa',
                            boxShadow: `0 0 10px ${futLev >= 50
                              ? '#ff4d6a'
                              : futLev >= 20
                                ? '#fbbf24'
                                : '#00d4aa'
                              }80`,
                            transition: 'left 0.15s',
                            pointerEvents: 'none',
                          }}
                        />
                      </div>
                    </div>

                    {futLev > 20 && (
                      <div
                        style={{
                          padding: '7px 10px',
                          borderRadius: 7,
                          fontSize: 10,
                          background: 'rgba(255,77,106,0.07)',
                          border: '1px solid rgba(255,77,106,0.2)',
                          color: '#ff4d6a',
                          fontWeight: 600,
                        }}
                      >
                        ⚠️ High liquidation risk at {futLev}×
                      </div>
                    )}

                    {/* Margin */}
                    <div>
                      <label style={L}>Margin (USD)</label>
                      <div style={IW}>
                        <span style={{ color: colors.textMuted, fontSize: 18 }}>$</span>
                        <input
                          type="number"
                          min="0"
                          placeholder="0.00"
                          value={futSize}
                          onChange={e => setFutSize(e.target.value)}
                          style={{ ...IS, fontSize: 22 }}
                        />
                      </div>
                      <div style={{ display: 'flex', gap: 4, marginTop: 7 }}>
                        {[50, 100, 250, 500].map(a => (
                          <button
                            key={a}
                            onClick={() => setFutSize(String(a))}
                            style={{
                              flex: 1,
                              padding: '4px 0',
                              background: 'rgba(255,255,255,0.04)',
                              border: `1px solid ${colors.border}`,
                              borderRadius: 5,
                              color: colors.textMuted,
                              fontSize: 10,
                              cursor: 'pointer',
                              fontWeight: 600,
                              fontFamily: 'Inter, sans-serif',
                            }}
                          >
                            ${a}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Futures summary */}
                    {(() => {
                      const sz = parseFloat(futSize) || 0;
                      const notional = sz * futLev;
                      const liqP =
                        futSide === 'long'
                          ? livePrice * (1 - 0.9 / futLev)
                          : livePrice * (1 + 0.9 / futLev);
                      return (
                        <div
                          style={{
                            background: colors.bgSecondary,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 11,
                            padding: '11px 13px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 8,
                          }}
                        >
                          {[
                            {
                              l: 'Notional',
                              v:
                                notional > 0
                                  ? `$${notional.toLocaleString('en', { maximumFractionDigits: 2 })}`
                                  : '—',
                              c: colors.textPrimary,
                            },
                            { l: 'Entry Price', v: fp(livePrice), c: colors.textPrimary },
                            { l: 'Liq. Price', v: sz > 0 ? fp(liqP) : '—', c: '#ff4d6a' },
                            { l: 'Max Loss', v: sz > 0 ? `-$${sz.toFixed(2)}` : '—', c: '#ff4d6a' },
                          ].map(r => (
                            <div
                              key={r.l}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: 11,
                              }}
                            >
                              <span style={{ color: colors.textSecondary }}>{r.l}</span>
                              <span
                                style={{
                                  color: r.c,
                                  fontFamily: 'JetBrains Mono, monospace',
                                  fontWeight: 700,
                                }}
                              >
                                {r.v}
                              </span>
                            </div>
                          ))}
                        </div>
                      );
                    })()}

                    {/* Open button */}
                    <button
                      onClick={handleFutOpen}
                      style={{
                        padding: '14px',
                        border: 'none',
                        borderRadius: 11,
                        color: '#fff',
                        fontSize: 14,
                        fontWeight: 900,
                        cursor: connected ? 'pointer' : 'not-allowed',
                        opacity: connected ? 1 : 0.55,
                        fontFamily: 'Inter, sans-serif',
                        background:
                          futSide === 'long'
                            ? 'linear-gradient(135deg,#00d4aa,#00a080)'
                            : 'linear-gradient(135deg,#ff4d6a,#cc2040)',
                        boxShadow:
                          futSide === 'long'
                            ? '0 4px 24px rgba(0,212,170,0.3)'
                            : '0 4px 24px rgba(255,77,106,0.3)',
                      }}
                    >
                      {futSide === 'long' ? '↑ Open Long' : '↓ Open Short'} {futLev}× · {coin.symbol}
                    </button>

                    {toast && (
                      <div
                        style={{
                          padding: '10px 13px',
                          borderRadius: 10,
                          fontSize: 12,
                          fontWeight: 600,
                          background: toast.ok
                            ? 'rgba(0,212,170,0.1)'
                            : 'rgba(255,77,106,0.1)',
                          border: `1px solid ${toast.ok ? 'rgba(0,212,170,0.3)' : 'rgba(255,77,106,0.3)'
                            }`,
                          color: toast.ok ? '#00d4aa' : '#ff4d6a',
                        }}
                      >
                        {toast.msg}
                      </div>
                    )}

                    {/* Futures positions */}
                    {futPositions
                      .filter(p => p.coinId === coin.id)
                      .map(pos => {
                        const pnl = fPnl(pos);
                        const pnlPct = fPnlPct(pos);
                        const pp = pnl >= 0;
                        return (
                          <div
                            key={pos.id}
                            style={{
                              background: colors.bgSecondary,
                              border: `1px solid ${colors.border}`,
                              borderRadius: 11,
                              padding: '12px 13px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 9,
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                              }}
                            >
                              <div style={{ display: 'flex', gap: 5 }}>
                                <span
                                  style={{
                                    padding: '2px 7px',
                                    borderRadius: 5,
                                    fontSize: 10,
                                    fontWeight: 800,
                                    background:
                                      pos.side === 'long'
                                        ? 'rgba(0,212,170,0.12)'
                                        : 'rgba(255,77,106,0.12)',
                                    color: pos.side === 'long' ? '#00d4aa' : '#ff4d6a',
                                    textTransform: 'uppercase',
                                  }}
                                >
                                  {pos.side}
                                </span>
                                <span
                                  style={{
                                    fontSize: 10,
                                    fontWeight: 700,
                                    color: colors.accentBlue,
                                    background: 'rgba(0,144,255,0.1)',
                                    border: '1px solid rgba(0,144,255,0.2)',
                                    borderRadius: 5,
                                    padding: '1px 5px',
                                  }}
                                >
                                  {pos.leverage}×
                                </span>
                              </div>
                              <button
                                onClick={() =>
                                  setFutPositions(p => p.filter(x => x.id !== pos.id))
                                }
                                style={{
                                  padding: '3px 8px',
                                  background: 'rgba(255,77,106,0.08)',
                                  border: '1px solid rgba(255,77,106,0.2)',
                                  borderRadius: 5,
                                  color: '#ff4d6a',
                                  fontSize: 10,
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                  fontFamily: 'Inter, sans-serif',
                                }}
                              >
                                Close
                              </button>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6 }}>
                              {[
                                { l: 'Entry', v: fp(pos.entry) },
                                { l: 'Mark', v: fp(livePrice) },
                                { l: 'Liq.', v: fp(pos.liq), c: '#ff4d6a' },
                              ].map(s => (
                                <div key={s.l}>
                                  <div
                                    style={{
                                      fontSize: 9,
                                      color: colors.textMuted,
                                      fontWeight: 700,
                                      textTransform: 'uppercase',
                                      marginBottom: 2,
                                    }}
                                  >
                                    {s.l}
                                  </div>
                                  <div
                                    style={{
                                      fontSize: 11,
                                      fontWeight: 700,
                                      color: (s as any).c ?? colors.textPrimary,
                                      fontFamily: 'JetBrains Mono, monospace',
                                    }}
                                  >
                                    {s.v}
                                  </div>
                                </div>
                              ))}
                            </div>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                padding: '8px 10px',
                                borderRadius: 8,
                                background: pp
                                  ? 'rgba(0,212,170,0.07)'
                                  : 'rgba(255,77,106,0.07)',
                                border: `1px solid ${pp ? 'rgba(0,212,170,0.18)' : 'rgba(255,77,106,0.18)'
                                  }`,
                              }}
                            >
                              <span style={{ fontSize: 11, color: colors.textSecondary }}>
                                PnL
                              </span>
                              <div>
                                <span
                                  style={{
                                    fontSize: 13,
                                    fontWeight: 900,
                                    color: pp ? '#00d4aa' : '#ff4d6a',
                                    fontFamily: 'JetBrains Mono, monospace',
                                  }}
                                >
                                  {pp ? '+' : ''}${pnl.toFixed(2)}
                                </span>
                                <span
                                  style={{
                                    fontSize: 10,
                                    color: pp ? '#00d4aa' : '#ff4d6a',
                                    fontWeight: 700,
                                    marginLeft: 6,
                                  }}
                                >
                                  ({pp ? '+' : ''}
                                  {pnlPct.toFixed(2)}%)
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </>
                )}
              </div>
              {/* ══ END TRADE PANEL ══ */}

              {/* ══ ORDER BOOK + TRADE HISTORY ══ */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Order Book */}
                <div style={{ ...C, overflow: 'hidden' }}>
                  <div
                    style={{
                      padding: '12px 14px',
                      fontSize: 12,
                      fontWeight: 700,
                      color: colors.textPrimary,
                      borderBottom: `1px solid ${colors.border}`,
                      background: colors.bgSecondary,
                    }}
                  >
                    Order Book
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr 1fr',
                      gap: 4,
                      padding: '7px 10px 5px',
                      fontSize: 9,
                      color: colors.textMuted,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      borderBottom: `1px solid ${colors.border}`,
                    }}
                  >
                    <span>Price</span>
                    <span style={{ textAlign: 'center' }}>Amt</span>
                    <span style={{ textAlign: 'right' }}>Total</span>
                  </div>

                  {/* Asks */}
                  {asks.map((o, i) => {
                    const mx = Math.max(...asks.map(x => x.total));
                    return (
                      <div
                        key={i}
                        style={{
                          position: 'relative',
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr 1fr',
                          gap: 4,
                          padding: '3px 10px',
                          fontSize: 11,
                        }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            top: 0,
                            bottom: 0,
                            right: 0,
                            width: `${(o.total / mx) * 100}%`,
                            background: 'rgba(255,77,106,0.07)',
                            transition: 'width 0.4s',
                          }}
                        />
                        <span
                          style={{
                            color: '#ff4d6a',
                            fontFamily: 'JetBrains Mono, monospace',
                            fontWeight: 600,
                            position: 'relative',
                            fontSize: 10,
                          }}
                        >
                          {o.price >= 1 ? o.price.toFixed(1) : o.price.toFixed(5)}
                        </span>
                        <span
                          style={{
                            color: colors.textPrimary,
                            fontFamily: 'JetBrains Mono, monospace',
                            textAlign: 'center',
                            position: 'relative',
                            fontSize: 10,
                          }}
                        >
                          {o.amount}
                        </span>
                        <span
                          style={{
                            color: colors.textSecondary,
                            fontFamily: 'JetBrains Mono, monospace',
                            textAlign: 'right',
                            position: 'relative',
                            fontSize: 10,
                          }}
                        >
                          {o.total.toFixed(1)}
                        </span>
                      </div>
                    );
                  })}

                  {/* Spread */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '7px 10px',
                      background: colors.bgSecondary,
                      borderTop: `1px solid ${colors.border}`,
                      borderBottom: `1px solid ${colors.border}`,
                      margin: '3px 0',
                    }}
                  >
                    <span
                      style={{
                        fontSize: 14,
                        fontWeight: 900,
                        color:
                          flash === 'up'
                            ? '#00d4aa'
                            : flash === 'down'
                              ? '#ff4d6a'
                              : colors.textPrimary,
                        fontFamily: 'JetBrains Mono, monospace',
                        transition: 'color 0.3s',
                      }}
                    >
                      {livePrice >= 1 ? `$${livePrice.toLocaleString()}` : `$${livePrice.toFixed(6)}`}
                    </span>
                    <span style={{ fontSize: 9, color: colors.textMuted }}>Spread</span>
                  </div>

                  {/* Bids */}
                  {bids.map((o, i) => {
                    const mx = Math.max(...bids.map(x => x.total));
                    return (
                      <div
                        key={i}
                        style={{
                          position: 'relative',
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr 1fr',
                          gap: 4,
                          padding: '3px 10px',
                          fontSize: 11,
                        }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            top: 0,
                            bottom: 0,
                            right: 0,
                            width: `${(o.total / mx) * 100}%`,
                            background: 'rgba(0,212,170,0.07)',
                            transition: 'width 0.4s',
                          }}
                        />
                        <span
                          style={{
                            color: '#00d4aa',
                            fontFamily: 'JetBrains Mono, monospace',
                            fontWeight: 600,
                            position: 'relative',
                            fontSize: 10,
                          }}
                        >
                          {o.price >= 1 ? o.price.toFixed(1) : o.price.toFixed(5)}
                        </span>
                        <span
                          style={{
                            color: colors.textPrimary,
                            fontFamily: 'JetBrains Mono, monospace',
                            textAlign: 'center',
                            position: 'relative',
                            fontSize: 10,
                          }}
                        >
                          {o.amount}
                        </span>
                        <span
                          style={{
                            color: colors.textSecondary,
                            fontFamily: 'JetBrains Mono, monospace',
                            textAlign: 'right',
                            position: 'relative',
                            fontSize: 10,
                          }}
                        >
                          {o.total.toFixed(1)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Trade History */}
                <div style={{ ...C, overflow: 'hidden' }}>
                  <div
                    style={{
                      padding: '12px 14px',
                      fontSize: 12,
                      fontWeight: 700,
                      color: colors.textPrimary,
                      borderBottom: `1px solid ${colors.border}`,
                      background: colors.bgSecondary,
                    }}
                  >
                    Trade History
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr 1fr',
                      gap: 4,
                      padding: '7px 10px 5px',
                      fontSize: 9,
                      color: colors.textMuted,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      borderBottom: `1px solid ${colors.border}`,
                    }}
                  >
                    <span>Price</span>
                    <span style={{ textAlign: 'center' }}>Amt</span>
                    <span style={{ textAlign: 'right' }}>Time</span>
                  </div>
                  <div style={{ maxHeight: 260, overflowY: 'auto' }}>
                    {trades.map(t => (
                      <div
                        key={t.id}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr 1fr',
                          gap: 4,
                          padding: '4px 10px',
                          fontSize: 10,
                        }}
                      >
                        <span
                          style={{
                            color: t.side === 'buy' ? '#00d4aa' : '#ff4d6a',
                            fontFamily: 'JetBrains Mono, monospace',
                            fontWeight: 600,
                          }}
                        >
                          {t.price >= 1 ? t.price.toFixed(1) : t.price.toFixed(5)}
                        </span>
                        <span
                          style={{
                            color: colors.textPrimary,
                            fontFamily: 'JetBrains Mono, monospace',
                            textAlign: 'center',
                          }}
                        >
                          {t.amount}
                        </span>
                        <span style={{ color: colors.textMuted, textAlign: 'right' }}>
                          {t.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {/* ══ END ORDER BOOK / HISTORY ══ */}
            </div>
            {/* ─── END INNER 2-COL ─── */}
          </div>
          {/* ████████████ END RIGHT ████████████ */}
        </div>
      </div>
    </div>
  );
};

export default CoinDetail;