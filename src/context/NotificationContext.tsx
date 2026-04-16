import React, { createContext, useContext, useState } from 'react';

// ─── Types ─────────────────────────────────────────────

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'trade' | 'alert' | 'news' | 'system';
  read: boolean;
  createdAt: number;
}

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  addNotification: (
    n: Omit<AppNotification, 'id' | 'read' | 'createdAt'>
  ) => void;
  markAllRead: () => void;
  clearAll: () => void;
}

// ─── Context ───────────────────────────────────────────

const NotificationContext = createContext<NotificationContextType>(
  {} as NotificationContextType
);

// ─── Provider ──────────────────────────────────────────

export const NotificationProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: '1',
      title: 'BTC Alert Triggered',
      message: 'Bitcoin crossed $67,000',
      type: 'alert',
      read: false,
      createdAt: Date.now() - 60000,
    },
    {
      id: '2',
      title: 'Order Filled',
      message: 'Buy 0.01 BTC @ $67,200',
      type: 'trade',
      read: false,
      createdAt: Date.now() - 180000,
    },
    {
      id: '3',
      title: 'Market Update',
      message: 'ETH up 5% in last hour',
      type: 'news',
      read: true,
      createdAt: Date.now() - 600000,
    },
  ]);

  // ─── Derived State ───────────────────────────────────

  const unreadCount = notifications.filter((n) => !n.read).length;

  // ─── Actions ─────────────────────────────────────────

  const addNotification = (
    n: Omit<AppNotification, 'id' | 'read' | 'createdAt'>
  ) => {
    setNotifications((prev) => [
      {
        ...n,
        id: Math.random().toString(36).slice(2),
        read: false,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
  };

  const markAllRead = () => {
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, read: true }))
    );
  };

  const clearAll = () => {
    setNotifications([]);
  };

  // ─── Provider Value ──────────────────────────────────

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAllRead,
        clearAll,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

// ─── Hook ──────────────────────────────────────────────

export const useNotifications = () => useContext(NotificationContext);