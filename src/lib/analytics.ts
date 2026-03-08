/**
 * Analytics functions for trading dashboard
 * Provides simplified interface to metrics engine
 */

export interface Trade {
  id: string;
  symbol: string;
  marketType: 'Spot' | 'Perp' | 'Options';
  side: 'long' | 'short';
  entryPrice: number;
  exitPrice: number;
  size: number;
  fees: number;
  entryTime: string;
  exitTime: string;
  orderType: 'Market' | 'Limit';
  notes?: string;
  status: 'open' | 'closed';
}

export interface PerformanceMetric {
  category: string;
  tradeCount: number;
  winRate: number;
  totalPnL: number;
  averagePnL: number;
}

export interface EquityCurvePoint {
  timestamp: number;
  equity: number;
  drawdown: number;
}

// ============================================
// CORE METRICS
// ============================================

export function calculateTradePnL(trade: Trade): number {
  if (trade.side === 'long') {
    return (trade.exitPrice - trade.entryPrice) * trade.size;
  } else {
    return (trade.entryPrice - trade.exitPrice) * trade.size;
  }
}

export function netPnLAfterFees(trades: Trade[]): number {
  const gross = trades.reduce((sum, t) => sum + calculateTradePnL(t), 0);
  const totalFees = trades.reduce((sum, t) => sum + t.fees, 0);
  return gross - totalFees;
}

export function winRate(trades: Trade[]): number {
  if (trades.length === 0) return 0;
  const wins = trades.filter(t => calculateTradePnL(t) > 0).length;
  return (wins / trades.length) * 100;
}

export function profitFactor(trades: Trade[]): number {
  const wins = trades
    .filter(t => calculateTradePnL(t) > 0)
    .reduce((sum, t) => sum + calculateTradePnL(t), 0);
  
  const losses = trades
    .filter(t => calculateTradePnL(t) < 0)
    .reduce((sum, t) => sum + Math.abs(calculateTradePnL(t)), 0);
  
  if (losses === 0) return wins === 0 ? 0 : Infinity;
  return wins / losses;
}

export function expectancy(trades: Trade[]): number {
  if (trades.length === 0) return 0;
  const avgPnL = netPnLAfterFees(trades) / trades.length;
  return avgPnL;
}

export function totalFees(trades: Trade[]): number {
  return trades.reduce((sum, t) => sum + t.fees, 0);
}

export function maxDrawdownPercent(trades: Trade[]): number {
  if (trades.length === 0) return 0;
  
  let peak = 0;
  let maxDD = 0;
  let cumulative = 0;
  
  for (const trade of trades) {
    const pnl = calculateTradePnL(trade) - trade.fees;
    cumulative += pnl;
    
    if (cumulative > peak) {
      peak = cumulative;
    }
    
    const dd = peak - cumulative;
    if (dd > maxDD) {
      maxDD = dd;
    }
  }
  
  return peak === 0 ? 0 : (maxDD / Math.abs(peak)) * 100;
}

export function kellyPositionSize(trades: Trade[]): { percentage: number; amount: number } {
  if (trades.length === 0) return { percentage: 0, amount: 0 };
  
  const wr = winRate(trades) / 100;
  const avgWin = trades
    .filter(t => calculateTradePnL(t) > 0)
    .reduce((sum, t) => sum + calculateTradePnL(t), 0) / Math.max(1, trades.filter(t => calculateTradePnL(t) > 0).length);
  
  const avgLoss = trades
    .filter(t => calculateTradePnL(t) < 0)
    .reduce((sum, t) => sum + Math.abs(calculateTradePnL(t)), 0) / Math.max(1, trades.filter(t => calculateTradePnL(t) < 0).length);
  
  if (avgLoss === 0) return { percentage: 0, amount: 0 };
  
  const kelly = (wr * avgWin - (1 - wr) * avgLoss) / avgWin;
  const percentage = Math.max(0, Math.min(kelly * 100, 25)); // Cap at 25%
  const amount = netPnLAfterFees(trades) * (percentage / 100);
  
  return { percentage, amount };
}

export function feeImpactPercent(trades: Trade[]): number {
  const gross = trades.reduce((sum, t) => sum + calculateTradePnL(t), 0);
  const totalFees = trades.reduce((sum, t) => sum + t.fees, 0);
  
  if (gross === 0) return 0;
  return (totalFees / Math.abs(gross)) * 100;
}

// ============================================
// PERFORMANCE BY CATEGORY
// ============================================

export function pnlBySymbol(trades: Trade[]): PerformanceMetric[] {
  const grouped = new Map<string, Trade[]>();
  
  trades.forEach(t => {
    if (!grouped.has(t.symbol)) {
      grouped.set(t.symbol, []);
    }
    grouped.get(t.symbol)!.push(t);
  });
  
  return Array.from(grouped.entries()).map(([symbol, symbolTrades]) => ({
    category: symbol,
    tradeCount: symbolTrades.length,
    winRate: winRate(symbolTrades),
    totalPnL: netPnLAfterFees(symbolTrades),
    averagePnL: netPnLAfterFees(symbolTrades) / symbolTrades.length,
  }));
}

export function performanceBySide(trades: Trade[]): PerformanceMetric[] {
  const longs = trades.filter(t => t.side === 'long');
  const shorts = trades.filter(t => t.side === 'short');
  
  return [
    {
      category: 'Long',
      tradeCount: longs.length,
      winRate: winRate(longs),
      totalPnL: netPnLAfterFees(longs),
      averagePnL: longs.length > 0 ? netPnLAfterFees(longs) / longs.length : 0,
    },
    {
      category: 'Short',
      tradeCount: shorts.length,
      winRate: winRate(shorts),
      totalPnL: netPnLAfterFees(shorts),
      averagePnL: shorts.length > 0 ? netPnLAfterFees(shorts) / shorts.length : 0,
    },
  ];
}

export function performanceByOrderType(trades: Trade[]): PerformanceMetric[] {
  const market = trades.filter(t => t.orderType === 'Market');
  const limit = trades.filter(t => t.orderType === 'Limit');
  
  return [
    {
      category: 'Market',
      tradeCount: market.length,
      winRate: winRate(market),
      totalPnL: netPnLAfterFees(market),
      averagePnL: market.length > 0 ? netPnLAfterFees(market) / market.length : 0,
    },
    {
      category: 'Limit',
      tradeCount: limit.length,
      winRate: winRate(limit),
      totalPnL: netPnLAfterFees(limit),
      averagePnL: limit.length > 0 ? netPnLAfterFees(limit) / limit.length : 0,
    },
  ];
}

export function performanceBySession(trades: Trade[]): PerformanceMetric[] {
  const grouped = new Map<string, Trade[]>();
  
  trades.forEach(t => {
    const hour = new Date(t.entryTime).getUTCHours();
    const session = `${hour.toString().padStart(2, '0')}:00 UTC`;
    
    if (!grouped.has(session)) {
      grouped.set(session, []);
    }
    grouped.get(session)!.push(t);
  });
  
  return Array.from(grouped.entries())
    .map(([session, sessionTrades]) => ({
      category: session,
      tradeCount: sessionTrades.length,
      winRate: winRate(sessionTrades),
      totalPnL: netPnLAfterFees(sessionTrades),
      averagePnL: netPnLAfterFees(sessionTrades) / sessionTrades.length,
    }))
    .sort((a, b) => parseInt(a.category) - parseInt(b.category));
}

export function bestSession(trades: Trade[]): PerformanceMetric | null {
  const sessions = performanceBySession(trades);
  if (sessions.length === 0) return null;
  return sessions.reduce((best, current) => 
    current.totalPnL > best.totalPnL ? current : best
  );
}

export function worstSymbol(symbols: PerformanceMetric[]): PerformanceMetric | null {
  if (symbols.length === 0) return null;
  return symbols.reduce((worst, current) => 
    current.totalPnL < worst.totalPnL ? current : worst
  );
}

// ============================================
// EQUITY CURVE
// ============================================

export function equityCurve(trades: Trade[]): EquityCurvePoint[] {
  const points: EquityCurvePoint[] = [];
  let cumulative = 0;
  let peak = 0;
  
  trades.forEach(trade => {
    const pnl = calculateTradePnL(trade) - trade.fees;
    cumulative += pnl;
    
    if (cumulative > peak) {
      peak = cumulative;
    }
    
    const drawdown = peak - cumulative;
    
    points.push({
      timestamp: new Date(trade.exitTime).getTime(),
      equity: cumulative,
      drawdown: drawdown,
    });
  });
  
  return points;
}
