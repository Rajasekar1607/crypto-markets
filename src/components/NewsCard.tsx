import React from 'react';
import { useTheme } from '../context/ThemeContext';

// ─── Types ─────────────────────────────────────────────

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  tag: string;
  tagColor: string;
  time: string;
  img: string;
}

interface Props {
  news: NewsItem;
}

// ─── Component ─────────────────────────────────────────

const NewsCard: React.FC<Props> = ({ news }) => {
  const { colors } = useTheme();

  return (
    <div
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.borderColor = 'rgba(0,144,255,0.3)';
        el.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.borderColor = colors.border;
        el.style.transform = 'translateY(0)';
      }}
      style={{
        background: colors.bgCard,
        border: `1px solid ${colors.border}`,
        borderRadius: 16,
        overflow: 'hidden',
        transition: 'all 0.25s',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Image Placeholder */}
      <div
        style={{
          height: 140,
          background: `linear-gradient(135deg, ${news.tagColor}22, ${news.tagColor}08)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 48,
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        {news.img}
      </div>

      {/* Content */}
      <div
        style={{
          padding: '14px 16px',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        {/* Tag + Time */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              padding: '2px 8px',
              background: news.tagColor + '18',
              border: `1px solid ${news.tagColor}30`,
              borderRadius: 20,
              fontSize: 10,
              color: news.tagColor,
              fontWeight: 700,
            }}
          >
            {news.tag}
          </span>

          <span
            style={{
              fontSize: 10,
              color: colors.textMuted,
            }}
          >
            {news.time}
          </span>
        </div>

        {/* Title */}
        <h4
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: colors.textPrimary,
            lineHeight: 1.4,
            margin: 0,
          }}
        >
          {news.title}
        </h4>

        {/* Summary */}
        <p
          style={{
            fontSize: 12,
            color: colors.textSecondary,
            lineHeight: 1.6,
            margin: 0,
            flex: 1,
          }}
        >
          {news.summary}
        </p>

        {/* Source */}
        <div
          style={{
            fontSize: 11,
            color: colors.textMuted,
            fontWeight: 600,
          }}
        >
          📡 {news.source}
        </div>
      </div>
    </div>
  );
};

export default NewsCard;