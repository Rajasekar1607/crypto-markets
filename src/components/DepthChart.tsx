import React, { useMemo } from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
} from 'recharts';
import { useTheme } from '../context/ThemeContext';

// ─── Types ───────────────────────────────────────────────

interface Props {
    price: number;
    symbol: string;
}

// ─── Component ──────────────────────────────────────────

const DepthChart: React.FC<Props> = ({ price }) => {
    const { colors } = useTheme();

    // ─── Generate Depth Data ──────────────────────────────

    const data = useMemo(() => {
        const points: {
            price: number;
            bids: number;
            asks: number;
        }[] = [];

        let bidAccum = 0;
        let askAccum = 0;

        // Bids (below market price)
        for (let i = 20; i >= 1; i--) {
            bidAccum += Math.random() * 3 + 0.5;

            points.push({
                price: parseFloat(
                    (price * (1 - i * 0.002)).toFixed(2)
                ),
                bids: bidAccum,
                asks: 0,
            });
        }

        // Asks (above market price)
        for (let i = 1; i <= 20; i++) {
            askAccum += Math.random() * 3 + 0.5;

            points.push({
                price: parseFloat(
                    (price * (1 + i * 0.002)).toFixed(2)
                ),
                bids: 0,
                asks: askAccum,
            });
        }

        return points;
    }, [price]);

    return (
        <ResponsiveContainer width="100%" height={160}>
            <AreaChart
                data={data}
                margin={{ top: 8, right: 0, bottom: 0, left: 10 }}
            >
                <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.03)"
                />

                <XAxis
                    dataKey="price"
                    stroke={colors.textMuted}
                    tick={{ fontSize: 9, fill: colors.textMuted }}
                    tickFormatter={(v) =>
                        `$${Number(v).toLocaleString()}`
                    }
                />

                <YAxis
                    stroke={colors.textMuted}
                    tick={{ fontSize: 9, fill: colors.textMuted }}
                    width={40}
                />

                <Tooltip
                    contentStyle={{
                        background: colors.bgCard,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                        fontSize: 11,
                    }}
                    formatter={(val: any, name: any) => [
                        Number(val).toFixed(2),
                        name === 'bids' ? 'Bid Depth' : 'Ask Depth',
                    ]}

                    labelFormatter={(label: any) =>
                        `Price: $${Number(label).toLocaleString()}`
                    }
                />

                {/* Bid Side */}
                <Area
                    type="stepAfter"
                    dataKey="bids"
                    stroke="#00d4aa"
                    fill="rgba(0,212,170,0.15)"
                    strokeWidth={1.5}
                />

                {/* Ask Side */}
                <Area
                    type="stepBefore"
                    dataKey="asks"
                    stroke="#ff4d6a"
                    fill="rgba(255,77,106,0.15)"
                    strokeWidth={1.5}
                />
            </AreaChart>
        </ResponsiveContainer>
    );
};

export default DepthChart;