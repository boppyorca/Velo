'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface StockUpdate {
  ticker: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: Date;
}

export interface AlertNotification {
  id: string;
  userId: string;
  ticker: string;
  condition: 'above' | 'below';
  targetPrice: number;
  currentPrice: number;
  triggered: boolean;
  timestamp: Date;
}

export interface PortfolioUpdate {
  portfolioId: string;
  userId: string;
  holdings: {
    ticker: string;
    value: number;
    change: number;
    changePercent: number;
  }[];
  totalValue: number;
  timestamp: Date;
}

export interface Web3Update {
  address: string;
  balance: number;
  tokens: {
    symbol: string;
    balance: number;
    value: number;
  }[];
  timestamp: Date;
}

export interface UseRealtimeOptions {
  autoConnect?: boolean;
  onStockUpdate?: (update: StockUpdate) => void;
  onAlertTriggered?: (alert: AlertNotification) => void;
  onPortfolioUpdate?: (update: PortfolioUpdate) => void;
  onWeb3Update?: (update: Web3Update) => void;
  onMarketUpdate?: (updates: StockUpdate[]) => void;
}

export interface UseRealtimeReturn {
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
  subscribeToStocks: (tickers: string[]) => void;
  unsubscribeFromStocks: (tickers: string[]) => void;
  subscribeToPortfolio: (portfolioId: string) => void;
  lastStockUpdate: StockUpdate | null;
  lastAlert: AlertNotification | null;
  lastPortfolioUpdate: PortfolioUpdate | null;
  lastWeb3Update: Web3Update | null;
}

export function useRealtime(options: UseRealtimeOptions = {}): UseRealtimeReturn {
  const {
    autoConnect = true,
    onStockUpdate,
    onAlertTriggered,
    onPortfolioUpdate,
    onWeb3Update,
    onMarketUpdate,
  } = options;

  const { data: session } = useSession();
  const socketRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastStockUpdate, setLastStockUpdate] = useState<StockUpdate | null>(null);
  const [lastAlert, setLastAlert] = useState<AlertNotification | null>(null);
  const [lastPortfolioUpdate, setLastPortfolioUpdate] = useState<PortfolioUpdate | null>(null);
  const [lastWeb3Update, setLastWeb3Update] = useState<Web3Update | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

  const connect = useCallback(() => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    const wsUrl = API_URL.replace(/^http/, 'ws') + '/realtime';
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      console.log('Realtime: Connected');
      setIsConnected(true);

      // Authenticate if user is logged in
      const userId = (session?.user as any)?.id;
      if (userId) {
        socket.send(JSON.stringify({ type: 'authenticate', userId }));
      }
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        switch (data.type || event.type) {
          case 'stock:update':
          case 'stockUpdate':
            setLastStockUpdate(data);
            onStockUpdate?.(data);
            break;

          case 'alert:triggered':
          case 'alertTriggered':
            setLastAlert(data);
            onAlertTriggered?.(data);
            break;

          case 'portfolio:update':
          case 'portfolioUpdate':
            setLastPortfolioUpdate(data);
            onPortfolioUpdate?.(data);
            break;

          case 'web3:update':
          case 'web3Update':
            setLastWeb3Update(data);
            onWeb3Update?.(data);
            break;

          case 'market:updates':
          case 'marketUpdates':
            onMarketUpdate?.(data.updates || data);
            break;

          default:
            console.log('Realtime: Unknown message type', data);
        }
      } catch (err) {
        console.error('Realtime: Failed to parse message', err);
      }
    };

    socket.onclose = () => {
      console.log('Realtime: Disconnected');
      setIsConnected(false);
      socketRef.current = null;
    };

    socket.onerror = (error) => {
      console.error('Realtime: Error', error);
    };

    socketRef.current = socket;
  }, [session, API_URL, onStockUpdate, onAlertTriggered, onPortfolioUpdate, onWeb3Update, onMarketUpdate]);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
      setIsConnected(false);
    }
  }, []);

  const subscribeToStocks = useCallback((tickers: string[]) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type: 'subscribe:stocks', tickers }));
    }
  }, []);

  const unsubscribeFromStocks = useCallback((tickers: string[]) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type: 'unsubscribe:stocks', tickers }));
    }
  }, []);

  const subscribeToPortfolio = useCallback((portfolioId: string) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type: 'subscribe:portfolio', portfolioId }));
    }
  }, []);

  // Auto-connect on mount
  useEffect(() => {
    if (autoConnect) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [autoConnect, connect, disconnect]);

  // Re-authenticate when session changes
  useEffect(() => {
    const userId = (session?.user as any)?.id;
    if (isConnected && userId && socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type: 'authenticate', userId }));
    }
  }, [session, isConnected]);

  return {
    isConnected,
    connect,
    disconnect,
    subscribeToStocks,
    unsubscribeFromStocks,
    subscribeToPortfolio,
    lastStockUpdate,
    lastAlert,
    lastPortfolioUpdate,
    lastWeb3Update,
  };
}

// Hook for subscribing to specific stock tickers
export function useStockSubscription(tickers: string[], enabled: boolean = true) {
  const { subscribeToStocks, unsubscribeFromStocks, lastStockUpdate } = useRealtime({
    autoConnect: false,
  });

  useEffect(() => {
    if (enabled && tickers.length > 0) {
      subscribeToStocks(tickers);
    }

    return () => {
      if (tickers.length > 0) {
        unsubscribeFromStocks(tickers);
      }
    };
  }, [enabled, tickers, subscribeToStocks, unsubscribeFromStocks]);

  return { lastStockUpdate };
}

// Hook for real-time alerts
export function useAlertSubscription() {
  const { lastAlert } = useRealtime({
    autoConnect: true,
  });

  return { lastAlert };
}

// Hook for real-time portfolio updates
export function usePortfolioSubscription(portfolioId: string) {
  const { subscribeToPortfolio, lastPortfolioUpdate } = useRealtime({
    autoConnect: true,
  });

  useEffect(() => {
    if (portfolioId) {
      subscribeToPortfolio(portfolioId);
    }
  }, [portfolioId, subscribeToPortfolio]);

  return { lastPortfolioUpdate };
}
