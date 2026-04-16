import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

interface Props {
  symbol?: string;
  interval?: string;
  height?: number;
}

const TradingViewWidget: React.FC<Props> = ({
  symbol = 'BTCUSDT',
  interval = '60',
  height = 440,
}) => {
  const { isDark } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    containerRef.current.innerHTML = '';

    const widgetDiv = document.createElement('div');
    widgetDiv.style.height = `${height}px`;
    widgetDiv.style.width = '100%';

    containerRef.current.appendChild(widgetDiv);

    const script = document.createElement('script');
    script.src =
      'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;

    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: `BINANCE:${symbol}`,
      interval,
      timezone: 'Asia/Kolkata',
      theme: isDark ? 'dark' : 'light',
      style: '1',
      locale: 'en',
      enable_publishing: false,
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: true,
      backgroundColor: isDark
        ? 'rgba(4,8,15,1)'
        : 'rgba(248,250,255,1)',
      gridColor: isDark
        ? 'rgba(255,255,255,0.03)'
        : 'rgba(0,0,0,0.04)',
      studies: [
        'RSI@tv-basicstudies',
        'MACD@tv-basicstudies',
        'BB@tv-basicstudies',
      ],
      container_id: 'tv_chart_container',
    });

    containerRef.current.appendChild(script);

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [symbol, interval, isDark, height]);

  return (
    <div
      id="tv_chart_container"
      ref={containerRef}
      style={{
        height,
        width: '100%',
        borderRadius: 10,
        overflow: 'hidden',
      }}
    />
  );
};

export default TradingViewWidget;