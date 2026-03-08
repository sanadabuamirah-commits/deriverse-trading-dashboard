import { Trade } from './analytics';

export interface BehaviorFlag {
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
}

/**
 * Analyze trading behavior and generate flags for concerning patterns
 */
export function generateBehaviorFlags(trades: Trade[]): BehaviorFlag[] {
  const flags: BehaviorFlag[] = [];
  
  if (trades.length === 0) return flags;
  
  // Pattern 1: Revenge Trading (multiple losses in a row followed by larger trades)
  const revengePattern = detectRevengeTradingPattern(trades);
  if (revengePattern) {
    flags.push(revengePattern);
  }
  
  // Pattern 2: Overtrading (too many trades in short time)
  const overtradingPattern = detectOvertradingPattern(trades);
  if (overtradingPattern) {
    flags.push(overtradingPattern);
  }
  
  // Pattern 3: Inconsistent Position Sizing
  const positionSizingPattern = detectInconsistentPositionSizing(trades);
  if (positionSizingPattern) {
    flags.push(positionSizingPattern);
  }
  
  // Pattern 4: High Fee Impact
  const feePattern = detectHighFeeImpact(trades);
  if (feePattern) {
    flags.push(feePattern);
  }
  
  // Pattern 5: Directional Bias
  const biasPattern = detectDirectionalBias(trades);
  if (biasPattern) {
    flags.push(biasPattern);
  }
  
  // Pattern 6: Drawdown Risk
  const drawdownPattern = detectDrawdownRisk(trades);
  if (drawdownPattern) {
    flags.push(drawdownPattern);
  }
  
  return flags;
}

/**
 * Detect revenge trading: losses followed by larger position sizes
 */
function detectRevengeTradingPattern(trades: Trade[]): BehaviorFlag | null {
  let consecutiveLosses = 0;
  let maxConsecutiveLosses = 0;
  let averageSize = 0;
  let largeTradeAfterLoss = 0;
  
  for (let i = 0; i < trades.length; i++) {
    const trade = trades[i];
    const pnl = (trade.side === 'long' 
      ? (trade.exitPrice - trade.entryPrice) * trade.size
      : (trade.entryPrice - trade.exitPrice) * trade.size) - trade.fees;
    
    averageSize += trade.size;
    
    if (pnl < 0) {
      consecutiveLosses++;
      maxConsecutiveLosses = Math.max(maxConsecutiveLosses, consecutiveLosses);
    } else {
      if (consecutiveLosses >= 2 && trade.size > averageSize / (i + 1) * 1.5) {
        largeTradeAfterLoss++;
      }
      consecutiveLosses = 0;
    }
  }
  
  averageSize /= trades.length;
  
  if (maxConsecutiveLosses >= 3 && largeTradeAfterLoss >= 2) {
    return {
      title: '⚠️ Revenge Trading Detected',
      message: `${maxConsecutiveLosses} consecutive losses followed by oversized positions. This indicates emotional trading.`,
      severity: 'high',
    };
  }
  
  return null;
}

/**
 * Detect overtrading: too many trades in short time periods
 */
function detectOvertradingPattern(trades: Trade[]): BehaviorFlag | null {
  if (trades.length < 10) return null;
  
  // Count trades per hour
  const tradesPerHour = new Map<string, number>();
  
  trades.forEach(trade => {
    const hour = new Date(trade.entryTime).toISOString().slice(0, 13);
    tradesPerHour.set(hour, (tradesPerHour.get(hour) || 0) + 1);
  });
  
  const maxTradesInHour = Math.max(...tradesPerHour.values());
  const avgTradesPerHour = trades.length / tradesPerHour.size;
  
  if (maxTradesInHour > avgTradesPerHour * 3) {
    return {
      title: '⚠️ Overtrading Detected',
      message: `${maxTradesInHour} trades in a single hour. High frequency trading increases fees and reduces edge.`,
      severity: 'medium',
    };
  }
  
  return null;
}

/**
 * Detect inconsistent position sizing
 */
function detectInconsistentPositionSizing(trades: Trade[]): BehaviorFlag | null {
  const sizes = trades.map(t => t.size);
  const avgSize = sizes.reduce((a, b) => a + b, 0) / sizes.length;
  const maxSize = Math.max(...sizes);
  const minSize = Math.min(...sizes);
  
  const variance = sizes.reduce((sum, size) => sum + Math.pow(size - avgSize, 2), 0) / sizes.length;
  const stdDev = Math.sqrt(variance);
  
  if (stdDev > avgSize * 0.5) {
    return {
      title: '⚠️ Inconsistent Position Sizing',
      message: `Position sizes vary from ${minSize.toFixed(0)} to ${maxSize.toFixed(0)}. Consistent sizing improves risk management.`,
      severity: 'low',
    };
  }
  
  return null;
}

/**
 * Detect high fee impact
 */
function detectHighFeeImpact(trades: Trade[]): BehaviorFlag | null {
  const totalPnL = trades.reduce((sum, t) => {
    const pnl = (t.side === 'long'
      ? (t.exitPrice - t.entryPrice) * t.size
      : (t.entryPrice - t.exitPrice) * t.size);
    return sum + pnl;
  }, 0);
  
  const totalFees = trades.reduce((sum, t) => sum + t.fees, 0);
  
  if (totalPnL === 0) return null;
  
  const feeImpact = (totalFees / Math.abs(totalPnL)) * 100;
  
  if (feeImpact > 30) {
    return {
      title: '⚠️ High Fee Impact',
      message: `Fees consume ${feeImpact.toFixed(1)}% of gross profit. Consider using limit orders or reducing trade frequency.`,
      severity: 'high',
    };
  }
  
  if (feeImpact > 15) {
    return {
      title: '⚠️ Moderate Fee Impact',
      message: `Fees consume ${feeImpact.toFixed(1)}% of gross profit. Monitor fee structure.`,
      severity: 'medium',
    };
  }
  
  return null;
}

/**
 * Detect directional bias (too many long or short trades)
 */
function detectDirectionalBias(trades: Trade[]): BehaviorFlag | null {
  const longs = trades.filter(t => t.side === 'long').length;
  const shorts = trades.filter(t => t.side === 'short').length;
  const total = trades.length;
  
  const longPercent = (longs / total) * 100;
  const shortPercent = (shorts / total) * 100;
  
  if (longPercent > 75 || shortPercent > 75) {
    const biasedDirection = longPercent > 75 ? 'LONG' : 'SHORT';
    return {
      title: `⚠️ Strong ${biasedDirection} Bias`,
      message: `${Math.max(longPercent, shortPercent).toFixed(0)}% of trades are ${biasedDirection}. Consider diversifying direction.`,
      severity: 'low',
    };
  }
  
  return null;
}

/**
 * Detect drawdown risk
 */
function detectDrawdownRisk(trades: Trade[]): BehaviorFlag | null {
  let cumulative = 0;
  let peak = 0;
  let maxDD = 0;
  
  for (const trade of trades) {
    const pnl = (trade.side === 'long'
      ? (trade.exitPrice - trade.entryPrice) * trade.size
      : (trade.entryPrice - trade.exitPrice) * trade.size) - trade.fees;
    
    cumulative += pnl;
    
    if (cumulative > peak) {
      peak = cumulative;
    }
    
    const dd = peak - cumulative;
    if (dd > maxDD) {
      maxDD = dd;
    }
  }
  
  const maxDDPercent = peak === 0 ? 0 : (maxDD / Math.abs(peak)) * 100;
  
  if (maxDDPercent > 40) {
    return {
      title: '⚠️ Severe Drawdown Risk',
      message: `Maximum drawdown of ${maxDDPercent.toFixed(1)}%. Consider tighter stop losses or smaller positions.`,
      severity: 'high',
    };
  }
  
  if (maxDDPercent > 25) {
    return {
      title: '⚠️ Moderate Drawdown Risk',
      message: `Maximum drawdown of ${maxDDPercent.toFixed(1)}%. Monitor risk exposure.`,
      severity: 'medium',
    };
  }
  
  return null;
}
