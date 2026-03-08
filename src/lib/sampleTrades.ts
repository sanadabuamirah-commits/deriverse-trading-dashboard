import { Trade } from './analytics';

/**
 * Generate sample trades for demo purposes
 */
export function generateSampleTrades(count: number): Trade[] {
  const trades: Trade[] = [];
  const symbols = ['SOL/USDC', 'ORCA/USDC', 'COPE/USDC', 'STEP/USDC', 'COPE/SOL', 'ORCA/SOL'];
  const now = Date.now();
  
  for (let i = 0; i < count; i++) {
    const symbol = symbols[Math.floor(Math.random() * symbols.length)];
    const side = Math.random() > 0.5 ? 'long' : 'short';
    const entryPrice = 50 + Math.random() * 200;
    const exitPrice = entryPrice * (0.95 + Math.random() * 0.1);
    const size = 10 + Math.random() * 100;
    const fees = (entryPrice * size + exitPrice * size) * 0.001; // 0.1% fees
    
    const entryTime = new Date(now - Math.random() * 30 * 24 * 60 * 60 * 1000);
    const exitTime = new Date(entryTime.getTime() + (5 * 60 + Math.random() * 24 * 60) * 60 * 1000);
    
    trades.push({
      id: `trade-${i}`,
      symbol,
      marketType: Math.random() > 0.3 ? 'Spot' : 'Perp',
      side: side as 'long' | 'short',
      entryPrice,
      exitPrice,
      size,
      fees,
      entryTime: entryTime.toISOString(),
      exitTime: exitTime.toISOString(),
      orderType: Math.random() > 0.3 ? 'Market' : 'Limit',
      status: 'closed',
    });
  }
  
  return trades;
}

/**
 * Parse CSV file and return trades
 * Expected CSV columns: symbol,side,entryPrice,exitPrice,size,fees,entryTime,exitTime,orderType,marketType
 */
export function parseCSV(csv: string): Trade[] {
  const lines = csv.trim().split('\n');
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const trades: Trade[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    if (values.length < 8) continue;
    
    const row: Record<string, string> = {};
    headers.forEach((header, idx) => {
      row[header] = values[idx] || '';
    });
    
    try {
      trades.push({
        id: `trade-${Date.now()}-${i}`,
        symbol: row.symbol || 'UNKNOWN',
        marketType: (row.markettype || 'Spot') as 'Spot' | 'Perp' | 'Options',
        side: (row.side || 'long') as 'long' | 'short',
        entryPrice: parseFloat(row.entryprice) || 0,
        exitPrice: parseFloat(row.exitprice) || 0,
        size: parseFloat(row.size) || 0,
        fees: parseFloat(row.fees) || 0,
        entryTime: row.entrytime || new Date().toISOString(),
        exitTime: row.exittime || new Date().toISOString(),
        orderType: (row.ordertype || 'Market') as 'Market' | 'Limit',
        status: 'closed',
      });
    } catch (e) {
      console.error('Error parsing CSV row:', e);
    }
  }
  
  return trades;
}
