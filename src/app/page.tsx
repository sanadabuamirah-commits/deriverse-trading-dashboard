'use client';

import { useState, useMemo } from 'react';
import { useTrades } from '@/hooks/useTrades';
import { generateSampleTrades, parseCSV } from '@/lib/sampleTrades';
import * as analytics from '@/lib/analytics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { generateBehaviorFlags } from "@/lib/behaviorEngine";
import { Wallet } from 'lucide-react';
import WalletModal from '@/components/WalletModal';

export default function DashboardPage() {
  // =========================================================================
  // 1. ALL HOOKS
  // =========================================================================
  const { trades, isLoading, addTrade, clearAll, importTrades } = useTrades();
  const [showAddTrade, setShowAddTrade] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'analytics' | 'journal' | 'risk'>('analytics');
  const [journalEntry, setJournalEntry] = useState({
    tradeId: '',
    emotion: 'neutral' as const,
    strategy: '',
    mistakes: '',
    notes: '',
  });
  const [formData, setFormData] = useState({
    symbol: '',
    marketType: 'Spot' as const,
    side: 'long' as const,
    entryPrice: '',
    exitPrice: '',
    size: '',
    fees: '',
    entryTime: '',
    exitTime: '',
    orderType: 'Market' as const,
    notes: '',
  });

  // =========================================================================
  // 2. DERIVED DATA
  // =========================================================================
  const closedTrades = useMemo(
    () => trades?.filter(t => t?.status === 'closed') || [],
    [trades]
  );

  // Core metrics
  const netPnL = useMemo(() => {
    try { return analytics.netPnLAfterFees(closedTrades); }
    catch { return 0; }
  }, [closedTrades]);

  const wr = useMemo(() => {
    try { return analytics.winRate(closedTrades); }
    catch { return 0; }
  }, [closedTrades]);

  const pf = useMemo(() => {
    try { return analytics.profitFactor(closedTrades); }
    catch { return 0; }
  }, [closedTrades]);

  const exp = useMemo(() => {
    try { return analytics.expectancy(closedTrades); }
    catch { return 0; }
  }, [closedTrades]);

  const totalFees = useMemo(() => {
    try { return analytics.totalFees(closedTrades); }
    catch { return 0; }
  }, [closedTrades]);

  const curve = useMemo(() => {
    try { return analytics.equityCurve(closedTrades); }
    catch { return []; }
  }, [closedTrades]);

  const maxDD = useMemo(() => {
    try { return analytics.maxDrawdownPercent(closedTrades); }
    catch { return 0; }
  }, [closedTrades]);

  const kelly = useMemo(() => {
    try { return analytics.kellyPositionSize(closedTrades); }
    catch { return { percentage: 0, amount: 0 }; }
  }, [closedTrades]);

  const bestSess = useMemo(() => {
    try { return analytics.bestSession(closedTrades); }
    catch { return null; }
  }, [closedTrades]);

  const feeImpact = useMemo(() => {
    try { return analytics.feeImpactPercent(closedTrades); }
    catch { return 0; }
  }, [closedTrades]);

  const symbolPerf = useMemo(() => {
    try {
      const perf = analytics.pnlBySymbol(closedTrades) || [];
      return perf.sort((a, b) => (b?.totalPnL || 0) - (a?.totalPnL || 0));
    }
    catch { return []; }
  }, [closedTrades]);

  const worstSym = useMemo(() => {
    try { return analytics.worstSymbol(symbolPerf); }
    catch { return null; }
  }, [symbolPerf]);

  const sessionPerf = useMemo(() => {
    try { return analytics.performanceBySession(closedTrades) || []; }
    catch { return []; }
  }, [closedTrades]);

  // FIXED: Enhanced sidePerf with proper fallbacks and data validation
  // FIXED: Manual calculation of side performance
  const sidePerf = useMemo(() => {
    try {
      // Separate long and short trades
      const longTrades = closedTrades.filter(t => t.side === 'long');
      const shortTrades = closedTrades.filter(t => t.side === 'short');

      // Calculate PnL for each side (including fees)
      const longPnL = longTrades.reduce((sum, t) => {
        const pnl = (t.exitPrice - t.entryPrice) * t.size * (t.side === 'long' ? 1 : -1) - (t.fees || 0);
        return sum + pnl;
      }, 0);

      const shortPnL = shortTrades.reduce((sum, t) => {
        const pnl = (t.exitPrice - t.entryPrice) * t.size * (t.side === 'long' ? 1 : -1) - (t.fees || 0);
        return sum + pnl;
      }, 0);

      // Calculate win rates
      const longWins = longTrades.filter(t => {
        const pnl = (t.exitPrice - t.entryPrice) * t.size * (t.side === 'long' ? 1 : -1) - (t.fees || 0);
        return pnl > 0;
      }).length;

      const shortWins = shortTrades.filter(t => {
        const pnl = (t.exitPrice - t.entryPrice) * t.size * (t.side === 'long' ? 1 : -1) - (t.fees || 0);
        return pnl > 0;
      }).length;

      // Calculate average PnL
      const longAvg = longTrades.length > 0 ? longPnL / longTrades.length : 0;
      const shortAvg = shortTrades.length > 0 ? shortPnL / shortTrades.length : 0;

      return [
        {
          category: 'long',
          totalPnL: longPnL,
          tradeCount: longTrades.length,
          winRate: longTrades.length > 0 ? (longWins / longTrades.length) * 100 : 0,
          averagePnL: longAvg
        },
        {
          category: 'short',
          totalPnL: shortPnL,
          tradeCount: shortTrades.length,
          winRate: shortTrades.length > 0 ? (shortWins / shortTrades.length) * 100 : 0,
          averagePnL: shortAvg
        }
      ];
    } catch (error) {
      console.error('Error calculating side performance:', error);
      return [
        { category: 'long', totalPnL: 0, tradeCount: 0, winRate: 0, averagePnL: 0 },
        { category: 'short', totalPnL: 0, tradeCount: 0, winRate: 0, averagePnL: 0 }
      ];
    }
  }, [closedTrades]);

  const orderTypePerf = useMemo(() => {
    try { return analytics.performanceByOrderType(closedTrades) || []; }
    catch { return []; }
  }, [closedTrades]);

  const behaviorFlags = useMemo(() => {
    try { return generateBehaviorFlags(closedTrades) || []; }
    catch { return []; }
  }, [closedTrades]);

  const behaviorScore = useMemo(() => {
    try {
      if (!behaviorFlags || behaviorFlags.length === 0) return 100;
      let score = 100;
      behaviorFlags.forEach(flag => {
        const severityStr = String(flag?.severity || '').toLowerCase();
        if (severityStr === 'high') score -= 15;
        else if (severityStr === 'medium') score -= 8;
        else if (severityStr === 'low') score -= 4;
      });
      return Math.max(0, score);
    } catch {
      return 100;
    }
  }, [behaviorFlags]);

  // =========================================================================
  // 3. HANDLERS
  // =========================================================================
  const handleAddTrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.symbol || !formData.entryPrice || !formData.exitPrice || !formData.size || !formData.entryTime || !formData.exitTime) {
      alert('Please fill all required fields');
      return;
    }

    addTrade({
      symbol: formData.symbol,
      marketType: formData.marketType,
      side: formData.side,
      entryPrice: parseFloat(formData.entryPrice),
      exitPrice: parseFloat(formData.exitPrice),
      size: parseFloat(formData.size),
      fees: parseFloat(formData.fees) || 0,
      entryTime: formData.entryTime,
      exitTime: formData.exitTime,
      orderType: formData.orderType,
      notes: formData.notes,
      status: 'closed' as const,
    });

    setFormData({
      symbol: '',
      marketType: 'Spot',
      side: 'long',
      entryPrice: '',
      exitPrice: '',
      size: '',
      fees: '',
      entryTime: '',
      exitTime: '',
      orderType: 'Market',
      notes: '',
    });
    setShowAddTrade(false);
  };

  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const csv = event.target?.result as string;
        const newTrades = parseCSV(csv);

        if (newTrades.length === 0) {
          alert('No valid trades found in CSV. Please check the format.');
          return;
        }

        importTrades(newTrades);
        alert(`Successfully imported ${newTrades.length} trades`);
      } catch (error) {
        console.error('CSV parsing error:', error);
        alert('Error parsing CSV. Please check the format.');
      }
    };
    reader.readAsText(file);
  };

  // =========================================================================
  // 4. CONDITIONAL RETURN
  // =========================================================================
  if (isLoading) {
    return <div className="p-8">Loading dashboard...</div>;
  }

  // Colors for pie chart
  const COLORS = ['#10b981', '#ef4444']; // Green for long, Red for short

  // Filter data for pie chart (only non-zero values)
  // Filter data for pie chart - show all data, even negative values
  const pieData = sidePerf.filter(item => item && item.tradeCount > 0); // Only filter out if no trades

  // =========================================================================
  // 5. JSX
  // =========================================================================
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A0F1C] to-[#0F1419]">
      {/* Header */}
      <div className="border-b border-blue-900/30 bg-[#0F1419]/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="p-6 flex justify-between items-center max-w-7xl mx-auto">
          <div>
            <h1 className="text-3xl font-bold text-white">Deriverse Trading Analytics</h1>
            <p className="text-gray-400 text-sm mt-1">Professional analytics for on-chain traders</p>
          </div>
          <button
            onClick={() => setWalletModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
          >
            <Wallet className="w-4 h-4" />
            Connect Wallet
          </button>
        </div>
      </div>

      <WalletModal isOpen={walletModalOpen} onClose={() => setWalletModalOpen(false)} />

      {/* Main Content */}
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Action Buttons */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setShowAddTrade(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
          >
            + Add Trade
          </button>
          <label className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium cursor-pointer transition-colors">
            Import CSV
            <input type="file" accept=".csv" onChange={handleCSVImport} className="hidden" />
          </label>
          <button
            onClick={() => importTrades(generateSampleTrades(200))}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
          >
            Load Sample Data
          </button>
          {closedTrades.length > 0 && (
            <button
              onClick={() => {
                if (confirm('Clear all trades?')) clearAll();
              }}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Add Trade Modal */}
        {showAddTrade && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-full max-w-2xl bg-[#0F1419] border-blue-900/30">
              <CardHeader>
                <CardTitle className="text-white">Add Trade</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddTrade} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Symbol"
                      value={formData.symbol}
                      onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                      className="px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white"
                    />
                    <select
                      value={formData.marketType}
                      onChange={(e) => setFormData({ ...formData, marketType: e.target.value as any })}
                      className="px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white"
                    >
                      <option>Spot</option>
                      <option>Perp</option>
                      <option>Options</option>
                    </select>
                    <select
                      value={formData.side}
                      onChange={(e) => setFormData({ ...formData, side: e.target.value as any })}
                      className="px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white"
                    >
                      <option value="long">Long</option>
                      <option value="short">Short</option>
                    </select>
                    <select
                      value={formData.orderType}
                      onChange={(e) => setFormData({ ...formData, orderType: e.target.value as any })}
                      className="px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white"
                    >
                      <option>Market</option>
                      <option>Limit</option>
                    </select>
                    <input
                      type="number"
                      step="0.00001"
                      placeholder="Entry Price"
                      value={formData.entryPrice}
                      onChange={(e) => setFormData({ ...formData, entryPrice: e.target.value })}
                      className="px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white"
                    />
                    <input
                      type="number"
                      step="0.00001"
                      placeholder="Exit Price"
                      value={formData.exitPrice}
                      onChange={(e) => setFormData({ ...formData, exitPrice: e.target.value })}
                      className="px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white"
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Size"
                      value={formData.size}
                      onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                      className="px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white"
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Fees"
                      value={formData.fees}
                      onChange={(e) => setFormData({ ...formData, fees: e.target.value })}
                      className="px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white"
                    />
                    <input
                      type="datetime-local"
                      value={formData.entryTime}
                      onChange={(e) => setFormData({ ...formData, entryTime: e.target.value })}
                      className="px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white"
                    />
                    <input
                      type="datetime-local"
                      value={formData.exitTime}
                      onChange={(e) => setFormData({ ...formData, exitTime: e.target.value })}
                      className="px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white"
                    />
                  </div>
                  <textarea
                    placeholder="Notes (optional)"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white"
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors">
                      Add Trade
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddTrade(false)}
                      className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Empty State */}
        {closedTrades.length === 0 ? (
          <Card className="border-dashed border-blue-900/30 bg-[#0F1419]">
            <CardContent className="pt-6 text-center py-12">
              <p className="text-gray-400 text-lg">No trades yet. Add a trade, import CSV, or load sample data to get started.</p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Tab Navigation */}
            <div className="flex gap-2 border-b border-blue-900/30">
              {(['analytics', 'journal', 'risk'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-3 font-medium transition-colors border-b-2 ${activeTab === tab
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-gray-400 hover:text-gray-300'
                    }`}
                >
                  {tab === 'analytics' ? '📊 Analytics' : tab === 'journal' ? '📝 Journal' : '⚠️ Risk Management'}
                </button>
              ))}
            </div>

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <div className="space-y-6">
                {/* Trade Count */}
                <p className="text-gray-400 text-sm">Based on {closedTrades.length} closed trades</p>

                {/* Insights Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card className="bg-[#0F1419] border-blue-900/30 hover:border-blue-700/50 transition-colors">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-gray-300">Fee Impact</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className={`text-2xl font-bold ${feeImpact > 20 ? 'text-red-400' : feeImpact > 10 ? 'text-yellow-400' : 'text-green-400'}`}>
                        {feeImpact.toFixed(1)}%
                      </div>
                      <p className="text-xs text-gray-500 mt-1">of gross profit</p>
                    </CardContent>
                  </Card>

                  {bestSess && (
                    <Card className="bg-[#0F1419] border-blue-900/30 hover:border-blue-700/50 transition-colors">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-300">Best Session</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-green-400">{bestSess.category}</div>
                        <p className="text-xs text-gray-500 mt-1">${bestSess.totalPnL.toFixed(0)} ({bestSess.winRate.toFixed(0)}% WR)</p>
                      </CardContent>
                    </Card>
                  )}

                  {worstSym && (
                    <Card className="bg-[#0F1419] border-blue-900/30 hover:border-blue-700/50 transition-colors">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-300">Worst Symbol</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-red-400">{worstSym.category}</div>
                        <p className="text-xs text-gray-500 mt-1">${worstSym.totalPnL.toFixed(0)} ({worstSym.winRate.toFixed(0)}% WR)</p>
                      </CardContent>
                    </Card>
                  )}

                  <Card className="bg-[#0F1419] border-blue-900/30 hover:border-blue-700/50 transition-colors">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-gray-300">Kelly Position</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-blue-400">{kelly.percentage.toFixed(1)}%</div>
                      <p className="text-xs text-gray-500 mt-1">${kelly.amount.toFixed(0)} of capital</p>
                    </CardContent>
                  </Card>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card className="bg-[#0F1419] border-blue-900/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-gray-400">Net PnL</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className={`text-2xl font-bold ${netPnL > 0 ? 'text-green-400' : 'text-red-400'}`}>
                        ${netPnL.toFixed(2)}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">After fees</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-[#0F1419] border-blue-900/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-gray-400">Win Rate</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className={`text-2xl font-bold ${wr >= 50 ? "text-green-400" : wr >= 40 ? "text-yellow-400" : "text-red-400"}`}>
                        {wr.toFixed(1)}%
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{closedTrades.filter(t => {
                        try { return analytics.calculateTradePnL(t) > 0; }
                        catch { return false; }
                      }).length}/{closedTrades.length} trades</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-[#0F1419] border-blue-900/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-gray-400">Profit Factor</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className={`text-2xl font-bold ${pf >= 1.5 ? "text-green-400" : pf >= 1.2 ? "text-yellow-400" : "text-red-400"}`}>
                        {pf === Infinity ? '∞' : pf.toFixed(2)}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Gross P/L ratio</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-[#0F1419] border-blue-900/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-gray-400">Max Drawdown</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className={`text-2xl font-bold ${maxDD <= 20 ? "text-green-400" : maxDD <= 30 ? "text-yellow-400" : "text-red-400"}`}>
                        {maxDD.toFixed(1)}%
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Peak to trough</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Performance Summary */}
                <Card className="bg-[#0F1419] border-blue-900/30">
                  <CardHeader>
                    <CardTitle className="text-white">Performance Summary</CardTitle>
                    <CardDescription className="text-gray-400">Overall trading health assessment</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-300">
                      {pf >= 1.5 && wr >= 50 && maxDD <= 20
                        ? "Strong performance profile. Strategy shows positive expectancy with controlled risk."
                        : pf >= 1.2 && wr >= 45
                          ? "Moderate edge detected. Performance is positive but risk consistency can improve."
                          : "Edge or risk control appears unstable. Review strategy structure and position sizing."}
                    </p>
                  </CardContent>
                </Card>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Equity Curve */}
                  {curve.length > 0 && (
                    <Card className="bg-[#0F1419] border-blue-900/30">
                      <CardHeader>
                        <CardTitle className="text-white">Equity Curve</CardTitle>
                        <CardDescription className="text-gray-400">Account progression over time</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <AreaChart data={curve}>
                            <defs>
                              <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
                            <XAxis dataKey="timestamp" tickFormatter={(v) => new Date(v).toLocaleDateString()} stroke="#6b7280" />
                            <YAxis stroke="#6b7280" />
                            <Tooltip formatter={(v: any) => `$${v.toFixed(0)}`} contentStyle={{ backgroundColor: '#0F1419', border: '1px solid #1e3a5f' }} />
                            <Area type="monotone" dataKey="equity" stroke="#3b82f6" fillOpacity={1} fill="url(#colorEquity)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>
                  )}

                  {/* Long vs Short Pie Chart */}
                  {/* Long vs Short Pie Chart - FIXED COLORS */}
                  <Card className="bg-[#0F1419] border-blue-900/30">
                    <CardHeader>
                      <CardTitle className="text-white">Long vs Short</CardTitle>
                      <CardDescription className="text-gray-400">PnL distribution by direction</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {sidePerf.some(item => item.tradeCount > 0) ? (
                        <>
                          <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                              <Pie
                                data={sidePerf.map(s => ({
                                  ...s,
                                  absValue: Math.abs(s.totalPnL)
                                }))}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={80}
                                dataKey="absValue"
                                nameKey="category"
                                isAnimationActive={false}
                              >
                                {sidePerf.map((entry, index) => (
                                  <Cell
                                    key={`cell-${entry.category}-${index}`}
                                    fill={entry.category === 'long' ? '#3b82f6' : '#f59e0b'}
                                  />
                                ))}
                              </Pie>
                              <Tooltip
                                formatter={(value: any) => [`$${Math.abs(value).toFixed(2)}`, 'PnL']}
                                labelFormatter={(label) => `${label} position`}
                                contentStyle={{
                                  backgroundColor: '#1F2937',
                                  border: '1px solid #374151',
                                  borderRadius: '8px',
                                  color: '#F3F4F6'
                                }}
                                itemStyle={{ color: '#F3F4F6' }}
                              />
                            </PieChart>
                          </ResponsiveContainer>

                          {/* Legend with values - FIXED TYPE SAFETY */}
                          <div className="flex justify-center gap-8 mt-4">
                            {/* Long - Green */}
                            {(() => {
                              const longData = sidePerf.find(s => s.category === 'long');
                              const shortData = sidePerf.find(s => s.category === 'short');

                              return (
                                <>
                                  <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                    <span className="text-sm text-gray-300">
                                      Long:
                                      <span className="ml-1 font-bold text-blue-400">
                                        ${Math.abs(longData?.totalPnL || 0).toFixed(2)}
                                      </span>
                                    </span>
                                  </div>

                                  {/* Short - Red */}
                                  <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                                    <span className="text-sm text-gray-300">
                                      Short:
                                      <span className="ml-1 font-bold text-orange-400">
                                        ${Math.abs(shortData?.totalPnL || 0).toFixed(2)}
                                        {shortData && shortData.totalPnL < 0 ? ' (Loss)' : ' (Profit)'}
                                      </span>
                                    </span>
                                  </div>
                                </>
                              );
                            })()}
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center justify-center h-[300px] text-gray-400">
                          <p className="text-center">No long/short data available</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Symbol Performance Table */}
                {symbolPerf.length > 0 && (
                  <Card className="bg-[#0F1419] border-blue-900/30">
                    <CardHeader>
                      <CardTitle className="text-white">Top Symbols</CardTitle>
                      <CardDescription className="text-gray-400">Performance by trading pair</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="border-b border-blue-900/30">
                            <tr>
                              <th className="text-left py-3 px-4 font-medium text-gray-300">Symbol</th>
                              <th className="text-right py-3 px-4 font-medium text-gray-300">Trades</th>
                              <th className="text-right py-3 px-4 font-medium text-gray-300">Win Rate</th>
                              <th className="text-right py-3 px-4 font-medium text-gray-300">Total PnL</th>
                              <th className="text-right py-3 px-4 font-medium text-gray-300">Avg PnL</th>
                            </tr>
                          </thead>
                          <tbody>
                            {symbolPerf.slice(0, 10).map((s) => (
                              <tr key={s.category} className="border-b border-blue-900/20 hover:bg-blue-950/20 transition-colors">
                                <td className="py-3 px-4 font-medium text-gray-300">{s.category}</td>
                                <td className="py-3 px-4 text-right text-gray-300">{s.tradeCount}</td>
                                <td className="py-3 px-4 text-right text-gray-300">{s.winRate.toFixed(1)}%</td>
                                <td className={`py-3 px-4 text-right font-medium ${s.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                  ${s.totalPnL.toFixed(2)}
                                </td>
                                <td className={`py-3 px-4 text-right ${s.averagePnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                  ${s.averagePnL.toFixed(2)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Recent Trades Table with ID Column */}
                <Card className="bg-[#0F1419] border-blue-900/30">
                  <CardHeader>
                    <CardTitle className="text-white">Recent Trades</CardTitle>
                    <CardDescription className="text-gray-400">Last 10 closed trades (showing Trade ID for journal reference)</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="border-b border-blue-900/30">
                          <tr>
                            <th className="text-left py-3 px-4 font-medium text-gray-300">Trade ID (for journal)</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-300">Symbol</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-300">Side</th>
                            <th className="text-right py-3 px-4 font-medium text-gray-300">Entry</th>
                            <th className="text-right py-3 px-4 font-medium text-gray-300">Exit</th>
                            <th className="text-right py-3 px-4 font-medium text-gray-300">Size</th>
                            <th className="text-right py-3 px-4 font-medium text-gray-300">PnL</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[...closedTrades].reverse().slice(0, 10).map((trade) => {
                            const pnl = analytics.calculateTradePnL(trade) - trade.fees;
                            return (
                              <tr key={trade.id} className="border-b border-blue-900/20 hover:bg-blue-950/20 transition-colors">
                                <td className="py-3 px-4 font-mono text-xs text-blue-400">{trade.id}</td>
                                <td className="py-3 px-4 font-medium text-gray-300">{trade.symbol}</td>
                                <td className="py-3 px-4">
                                  <span className={`px-2 py-1 rounded text-xs font-medium ${trade.side === 'long' ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                                    {trade.side.toUpperCase()}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-right text-gray-300">${trade.entryPrice.toFixed(4)}</td>
                                <td className="py-3 px-4 text-right text-gray-300">${trade.exitPrice.toFixed(4)}</td>
                                <td className="py-3 px-4 text-right text-gray-300">{trade.size}</td>
                                <td className={`py-3 px-4 text-right font-medium ${pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                  ${pnl.toFixed(2)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Journal Tab - with Trade ID dropdown */}
            {activeTab === 'journal' && (
              <div className="space-y-6">
                <Card className="bg-[#0F1419] border-blue-900/30">
                  <CardHeader>
                    <CardTitle className="text-white">Trading Journal</CardTitle>
                    <CardDescription className="text-gray-400">Record emotions, strategies, and lessons from each trade</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-300">Select Trade (from Recent Trades above)</label>
                        <select
                          value={journalEntry.tradeId}
                          onChange={(e) => setJournalEntry({ ...journalEntry, tradeId: e.target.value })}
                          className="w-full px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white mt-1"
                        >
                          <option value="">Select a trade...</option>
                          {closedTrades.slice(0, 20).map(trade => (
                            <option key={trade.id} value={trade.id}>
                              {trade.id.substring(0, 8)}... - {trade.symbol} (${analytics.calculateTradePnL(trade).toFixed(2)})
                            </option>
                          ))}
                        </select>
                        <p className="text-xs text-gray-500 mt-1">Copy the Trade ID from the Recent Trades table above</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-300">Emotion</label>
                        <select
                          value={journalEntry.emotion}
                          onChange={(e) => setJournalEntry({ ...journalEntry, emotion: e.target.value as any })}
                          className="w-full px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white mt-1"
                        >
                          <option value="neutral">Neutral</option>
                          <option value="confident">Confident</option>
                          <option value="fearful">Fearful</option>
                          <option value="greedy">Greedy</option>
                          <option value="frustrated">Frustrated</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-300">Strategy Used</label>
                        <input
                          type="text"
                          placeholder="e.g., Support/Resistance, Trend Following"
                          value={journalEntry.strategy}
                          onChange={(e) => setJournalEntry({ ...journalEntry, strategy: e.target.value })}
                          className="w-full px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-300">Mistakes Made</label>
                        <textarea
                          placeholder="What went wrong? What would you do differently?"
                          value={journalEntry.mistakes}
                          onChange={(e) => setJournalEntry({ ...journalEntry, mistakes: e.target.value })}
                          className="w-full px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white mt-1"
                          rows={3}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-300">Notes</label>
                        <textarea
                          placeholder="Additional observations or lessons learned"
                          value={journalEntry.notes}
                          onChange={(e) => setJournalEntry({ ...journalEntry, notes: e.target.value })}
                          className="w-full px-3 py-2 border border-blue-900/30 rounded bg-[#0A0F1C] text-white mt-1"
                          rows={3}
                        />
                      </div>
                      <button
                        onClick={() => {
                          if (!journalEntry.tradeId) {
                            alert('Please select a trade');
                            return;
                          }
                          alert(`Journal entry saved for trade ${journalEntry.tradeId}`);
                          setJournalEntry({ tradeId: '', emotion: 'neutral', strategy: '', mistakes: '', notes: '' });
                        }}
                        className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium transition-colors"
                      >
                        Save Journal Entry
                      </button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-[#0F1419] border-blue-900/30">
                  <CardHeader>
                    <CardTitle className="text-white">Emotional Performance</CardTitle>
                    <CardDescription className="text-gray-400">How your emotions affect your trading</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-400">Journal entries will appear here as you record them. Track patterns between your emotional state and trade outcomes.</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Risk Tab */}
            {activeTab === 'risk' && (
              <div className="space-y-6">
                {/* Behavioral Risk */}
                {behaviorFlags.length > 0 && (
                  <Card className="bg-[#0F1419] border-blue-900/30">
                    <CardHeader>
                      <CardTitle className="text-white">Behavioral Risk Analysis</CardTitle>
                      <CardDescription className="text-gray-400">Pattern detection based on trading behavior</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <div
                          className={`text-3xl font-bold ${behaviorScore >= 80
                            ? "text-green-400"
                            : behaviorScore >= 60
                              ? "text-yellow-400"
                              : "text-red-400"
                            }`}
                        >
                          {behaviorScore}/100
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Behavioral Discipline Score</p>
                      </div>

                      <div className="space-y-2">
                        {behaviorFlags.map((flag, idx) => {
                          const severity = String(flag?.severity || '').toLowerCase();
                          let severityColor = "border-blue-400 bg-blue-950/30";
                          if (severity.includes('high')) {
                            severityColor = "border-red-400 bg-red-950/30";
                          } else if (severity.includes('medium')) {
                            severityColor = "border-yellow-400 bg-yellow-950/30";
                          }
                          return (
                            <div key={idx} className={`p-3 rounded border ${severityColor}`}>
                              <div className="text-sm font-semibold text-white">{flag?.title || "Behavioral Flag"}</div>
                              <div className="text-xs text-gray-300 mt-1">{flag?.message || "Pattern detected in trading behavior"}</div>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Session Performance */}
                {sessionPerf.length > 0 && (
                  <Card className="bg-[#0F1419] border-blue-900/30">
                    <CardHeader>
                      <CardTitle className="text-white">Session Performance</CardTitle>
                      <CardDescription className="text-gray-400">Performance by trading session (UTC)</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="border-b border-blue-900/30">
                            <tr>
                              <th className="text-left py-3 px-4 font-medium text-gray-300">Session</th>
                              <th className="text-right py-3 px-4 font-medium text-gray-300">Trades</th>
                              <th className="text-right py-3 px-4 font-medium text-gray-300">Win Rate</th>
                              <th className="text-right py-3 px-4 font-medium text-gray-300">Total PnL</th>
                            </tr>
                          </thead>
                          <tbody>
                            {sessionPerf.map((s) => (
                              <tr key={s.category} className="border-b border-blue-900/20 hover:bg-blue-950/20 transition-colors">
                                <td className="py-3 px-4 font-medium text-gray-300">{s.category}</td>
                                <td className="py-3 px-4 text-right text-gray-300">{s.tradeCount}</td>
                                <td className="py-3 px-4 text-right text-gray-300">{s.winRate.toFixed(1)}%</td>
                                <td className={`py-3 px-4 text-right font-medium ${s.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                  ${s.totalPnL.toFixed(2)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Order Type Performance */}
                {orderTypePerf.length > 0 && (
                  <Card className="bg-[#0F1419] border-blue-900/30">
                    <CardHeader>
                      <CardTitle className="text-white">Order Type Performance</CardTitle>
                      <CardDescription className="text-gray-400">Market vs Limit order analysis</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="border-b border-blue-900/30">
                            <tr>
                              <th className="text-left py-3 px-4 font-medium text-gray-300">Order Type</th>
                              <th className="text-right py-3 px-4 font-medium text-gray-300">Count</th>
                              <th className="text-right py-3 px-4 font-medium text-gray-300">Win Rate</th>
                              <th className="text-right py-3 px-4 font-medium text-gray-300">Total PnL</th>
                            </tr>
                          </thead>
                          <tbody>
                            {orderTypePerf.map((s) => (
                              <tr key={s.category} className="border-b border-blue-900/20 hover:bg-blue-950/20 transition-colors">
                                <td className="py-3 px-4 font-medium text-gray-300">{s.category}</td>
                                <td className="py-3 px-4 text-right text-gray-300">{s.tradeCount}</td>
                                <td className="py-3 px-4 text-right text-gray-300">{s.winRate.toFixed(1)}%</td>
                                <td className={`py-3 px-4 text-right font-medium ${s.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                  ${s.totalPnL.toFixed(2)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Risk Metrics Summary */}
                <Card className="bg-[#0F1419] border-blue-900/30">
                  <CardHeader>
                    <CardTitle className="text-white">Risk Assessment</CardTitle>
                    <CardDescription className="text-gray-400">Overall risk profile evaluation</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-400">Expectancy</p>
                        <p className="text-2xl font-bold text-blue-400">${exp.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400">Total Fees</p>
                        <p className="text-2xl font-bold text-yellow-400">${totalFees.toFixed(2)}</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-300 pt-2 border-t border-blue-900/30">
                      {maxDD > 40
                        ? "⚠️ High drawdown risk detected. Consider reducing position sizes or tightening stop losses."
                        : maxDD > 25
                          ? "⚠️ Moderate drawdown risk. Monitor positions closely during adverse market conditions."
                          : "✓ Drawdown risk is within acceptable levels. Continue monitoring."}
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}