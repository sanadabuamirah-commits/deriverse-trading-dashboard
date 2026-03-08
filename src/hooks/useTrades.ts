'use client';

import { useState, useEffect } from 'react';
import { Trade } from '@/lib/analytics';

const STORAGE_KEY = 'deriverse_trades';

export function useTrades() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load trades from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setTrades(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load trades from localStorage:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save trades to localStorage whenever they change
  useEffect(() => {
    if (!isLoading) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(trades));
      } catch (error) {
        console.error('Failed to save trades to localStorage:', error);
      }
    }
  }, [trades, isLoading]);

  const addTrade = (trade: Omit<Trade, 'id'>) => {
    const newTrade: Trade = {
      ...trade,
      id: `trade-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    setTrades(prev => [...prev, newTrade]);
  };

  const importTrades = (newTrades: Trade[]) => {
    setTrades(prev => [...prev, ...newTrades]);
  };

  const clearAll = () => {
    setTrades([]);
  };

  const removeTrade = (id: string) => {
    setTrades(prev => prev.filter(t => t.id !== id));
  };

  const updateTrade = (id: string, updates: Partial<Trade>) => {
    setTrades(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  return {
    trades,
    isLoading,
    addTrade,
    importTrades,
    clearAll,
    removeTrade,
    updateTrade,
  };
}
