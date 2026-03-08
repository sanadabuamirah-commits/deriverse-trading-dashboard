import { Trade } from "./analytics";

/**
 * Calculate largest winning trade
 */
export function getLargestWin(trades: Trade[]): number {
  if (trades.length === 0) return 0;
  
  const pnls = trades
    .map(t => (t.side === 'long' ? (t.exitPrice - t.entryPrice) * t.size : (t.entryPrice - t.exitPrice) * t.size) - t.fees)
    .filter(pnl => pnl > 0);
  
  return pnls.length > 0 ? Math.max(...pnls) : 0;
}

/**
 * Calculate largest losing trade
 */
export function getLargestLoss(trades: Trade[]): number {
  if (trades.length === 0) return 0;
  
  const pnls = trades
    .map(t => (t.side === 'long' ? (t.exitPrice - t.entryPrice) * t.size : (t.entryPrice - t.exitPrice) * t.size) - t.fees)
    .filter(pnl => pnl < 0);
  
  return pnls.length > 0 ? Math.abs(Math.min(...pnls)) : 0;
}

/**
 * Calculate average winning trade
 */
export function getAverageWin(trades: Trade[]): number {
  if (trades.length === 0) return 0;
  
  const pnls = trades
    .map(t => (t.side === 'long' ? (t.exitPrice - t.entryPrice) * t.size : (t.entryPrice - t.exitPrice) * t.size) - t.fees)
    .filter(pnl => pnl > 0);
  
  if (pnls.length === 0) return 0;
  return pnls.reduce((a, b) => a + b, 0) / pnls.length;
}

/**
 * Calculate average losing trade
 */
export function getAverageLoss(trades: Trade[]): number {
  if (trades.length === 0) return 0;
  
  const pnls = trades
    .map(t => (t.side === 'long' ? (t.exitPrice - t.entryPrice) * t.size : (t.entryPrice - t.exitPrice) * t.size) - t.fees)
    .filter(pnl => pnl < 0);
  
  if (pnls.length === 0) return 0;
  return Math.abs(pnls.reduce((a, b) => a + b, 0)) / pnls.length;
}

/**
 * Calculate risk/reward ratio
 */
export function getRiskRewardRatio(trades: Trade[]): number {
  const avgWin = getAverageWin(trades);
  const avgLoss = getAverageLoss(trades);
  
  if (avgLoss === 0) return 0;
  return avgWin / avgLoss;
}

/**
 * Format duration in milliseconds to readable string
 */
export function formatDuration(ms: number): string {
  if (ms === 0) return "0m";
  
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days}d ${hours % 24}h`;
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m`;
  return `${seconds}s`;
}

/**
 * Get shortest trade duration
 */
export function getShortestTrade(trades: Trade[]): number {
  if (trades.length === 0) return 0;
  
  const durations = trades
    .map(t => new Date(t.exitTime).getTime() - new Date(t.entryTime).getTime());
  
  return durations.length > 0 ? Math.min(...durations) : 0;
}

/**
 * Get longest trade duration
 */
export function getLongestTrade(trades: Trade[]): number {
  if (trades.length === 0) return 0;
  
  const durations = trades
    .map(t => new Date(t.exitTime).getTime() - new Date(t.entryTime).getTime());
  
  return durations.length > 0 ? Math.max(...durations) : 0;
}

/**
 * Get performance by order type
 */
export function getPerformanceByOrderType(trades: Trade[]): Array<{
  orderType: string;
  count: number;
  winRate: number;
  totalPnL: number;
}> {
  const grouped = trades.reduce((acc, trade) => {
    const type = trade.orderType || "Unknown";
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(trade);
    return acc;
  }, {} as Record<string, Trade[]>);

  return Object.entries(grouped).map(([orderType, typeTrades]) => {
    const pnls = typeTrades.map(t => (t.side === 'long' ? (t.exitPrice - t.entryPrice) * t.size : (t.entryPrice - t.exitPrice) * t.size) - t.fees);
    const wins = pnls.filter(pnl => pnl > 0).length;
    const totalPnL = pnls.reduce((a, b) => a + b, 0);
    
    return {
      orderType,
      count: typeTrades.length,
      winRate: typeTrades.length > 0 ? (wins / typeTrades.length) * 100 : 0,
      totalPnL,
    };
  });
}

/**
 * Get performance by hour
 */
export function getPerformanceByHour(trades: Trade[]): Array<{
  hour: number;
  count: number;
  winRate: number;
  totalPnL: number;
}> {
  const hourlyData: Record<number, Trade[]> = {};

  for (let i = 0; i < 24; i++) {
    hourlyData[i] = [];
  }

  trades.forEach(trade => {
    const hour = new Date(trade.entryTime).getUTCHours();
    hourlyData[hour].push(trade);
  });

  return Object.entries(hourlyData).map(([hour, hourTrades]) => {
    const pnls = hourTrades.map(t => (t.side === 'long' ? (t.exitPrice - t.entryPrice) * t.size : (t.entryPrice - t.exitPrice) * t.size) - t.fees);
    const wins = pnls.filter(pnl => pnl > 0).length;
    const totalPnL = pnls.reduce((a, b) => a + b, 0);
    
    return {
      hour: parseInt(hour),
      count: hourTrades.length,
      winRate: hourTrades.length > 0 ? (wins / hourTrades.length) * 100 : 0,
      totalPnL,
    };
  });
}
