import React, { useState, useRef, useEffect } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';

// ─── Icons ─────────────────────────────────────────────

const typeIcon: Record<string, string> = {
  trade: '💹',
  alert: '🔔',
  news: '📰',
  system: '⚙️',
};

// ─── Component ─────────────────────────────────────────

const NotificationCenter: React.FC = () => {
  const { colors } = useTheme();
  const { notifications, unreadCount, markAllRead, clearAll } =
    useNotifications();

  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // ─── Close on outside click ──────────────────────────

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ─── Time Formatter ─────────────────────────────────

  const timeAgo = (ts: number) => {
    const s = Math.floor((Date.now() - ts) / 1000);

    if (s < 60) return `${s}s ago`;
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;

    return `${Math.floor(s / 3600)}h ago`;
  };

  // ─── UI ─────────────────────────────────────────────

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {/* Bell Button */}
      <button
        onClick={() => {
          setOpen((o) => !o);
          if (!open) markAllRead();
        }}
        style={{
          position: 'relative',
          background: 'rgba(255,255,255,0.05)',
          border: `1px solid ${colors.border}`,
          borderRadius: 8,
          padding: '7px 10px',
          cursor: 'pointer',
          fontSize: 16,
          lineHeight: 1,
          transition: 'all 0.2s',
        }}
      >
        🔔

        {unreadCount > 0 && (
          <div
            style={{
              position: 'absolute',
              top: -5,
              right: -5,
              width: 18,
              height: 18,
              borderRadius: '50%',
              background: '#ff4d6a',
              color: '#fff',
              fontSize: 10,
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {unreadCount}
          </div>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div
          style={{
            position: 'absolute',
            top: 44,
            right: 0,
            width: 340,
            background: colors.bgCard,
            border: `1px solid ${colors.border}`,
            borderRadius: 16,
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            zIndex: 200,
            overflow: 'hidden',
            animation: 'fadeInUp 0.2s ease both',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '14px 16px',
              borderBottom: `1px solid ${colors.border}`,
              background: colors.bgSecondary,
            }}
          >
            <span
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: colors.textPrimary,
              }}
            >
              Notifications
            </span>

            <button
              onClick={clearAll}
              style={{
                background: 'none',
                border: 'none',
                color: colors.accentBlue,
                fontSize: 12,
                cursor: 'pointer',
                fontWeight: 600,
                fontFamily: 'Inter, sans-serif',
              }}
            >
              Clear all
            </button>
          </div>

          {/* List */}
          <div style={{ maxHeight: 360, overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div
                style={{
                  padding: '32px 16px',
                  textAlign: 'center',
                  color: colors.textMuted,
                  fontSize: 13,
                }}
              >
                No notifications
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    display: 'flex',
                    gap: 12,
                    padding: '12px 16px',
                    borderBottom: `1px solid ${colors.border}`,
                    background: !n.read
                      ? `${colors.accentBlue}08`
                      : 'transparent',
                    transition: 'background 0.2s',
                  }}
                >
                  {/* Icon */}
                  <span style={{ fontSize: 20, flexShrink: 0 }}>
                    {typeIcon[n.type]}
                  </span>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: colors.textPrimary,
                        marginBottom: 2,
                      }}
                    >
                      {n.title}
                    </div>

                    <div
                      style={{
                        fontSize: 12,
                        color: colors.textSecondary,
                        marginBottom: 4,
                        lineHeight: 1.4,
                      }}
                    >
                      {n.message}
                    </div>

                    <div
                      style={{
                        fontSize: 10,
                        color: colors.textMuted,
                      }}
                    >
                      {timeAgo(n.createdAt)}
                    </div>
                  </div>

                  {/* Unread Dot */}
                  {!n.read && (
                    <div
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: colors.accentBlue,
                        flexShrink: 0,
                        marginTop: 4,
                      }}
                    />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;