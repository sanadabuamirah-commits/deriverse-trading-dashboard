# Technical Guide — Deriverse Trading Analytics Dashboard

[← Project overview and quick start](README.md)

## Overview

This is a comprehensive trading analytics dashboard for Deriverse (Solana-based decentralized trading protocol) built with Next.js, React 19, TypeScript, and Tailwind CSS. The dashboard is fully client-side with localStorage persistence, requiring no backend or database.

## Competition feature coverage

1. **PnL Tracking** - Net PnL after fees with gross/realized calculations
2. **Volume & Fee Analysis** - Total fees, fee impact percentage, fee breakdown by trade
3. **Win Rate** - Percentage of winning trades with trade count
4. **Duration Analysis** - Trade duration tracking and session-based performance
5. **Long/Short Ratio** - Performance comparison between long and short positions
6. **Largest Gain/Loss** - Tracking of best and worst individual trades
7. **Symbol Filtering** - Performance analysis grouped by trading symbol
8. **Date Range Filtering** - Time-based performance metrics and session analysis
9. **Equity Curves** - Visual equity progression with drawdown tracking
10. **Drawdown Analysis** - Maximum drawdown percentage and peak-to-trough analysis
11. **Time-Based Metrics** - Hourly performance analysis and session-based statistics
12. **Trade History Table** - Recent trades with side, entry/exit prices, and PnL
13. **Fee Breakdown** - Fee impact analysis and fee-to-profit ratio
14. **Order Type Analysis** - Market vs Limit order performance comparison

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main dashboard page (single-page implementation)
│   ├── Home.tsx              # Landing page
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Global styles with Tailwind
├── components/
│   ├── ui/
│   │   ├── card.tsx          # Card component
│   │   └── button.tsx        # Button component
│   └── WalletModal.tsx       # Wallet connection modal
├── hooks/
│   └── useTrades.ts          # Trade state management hook with localStorage
├── lib/
│   ├── analytics.ts          # Core analytics functions (30+ metrics)
│   ├── analyticsHelpers.ts   # Additional analytics utilities
│   ├── behaviorEngine.ts     # Behavioral pattern detection
│   ├── sampleTrades.ts       # Sample data generator and CSV parser
│   └── utils.ts              # Utility functions

```

## Key Features

### 1. Single-Page Dashboard (`src/app/page.tsx`)
- **Three Main Tabs:**
  - **Analytics**: KPI cards, equity curve, performance tables, symbol analysis
  - **Journal**: Trade annotation prototype with emotion/strategy/mistake fields
  - **Risk Management**: Behavioral risk analysis, session performance, drawdown monitoring

### 2. Analytics Engine (`src/lib/analytics.ts`)
Provides 30+ financial calculation functions:
- **Core Metrics**: Net PnL, Win Rate, Profit Factor, Expectancy, Max Drawdown
- **Advanced Metrics**: Kelly Position Sizing, Fee Impact Analysis
- **Performance Grouping**: By Symbol, Side (Long/Short), Order Type, Session (Hourly)
- **Equity Curve**: Cumulative equity progression with drawdown tracking

### 3. Behavioral Analysis (`src/lib/behaviorEngine.ts`)
Detects trading patterns:
- Revenge trading (consecutive losses followed by oversized positions)
- Overtrading (too many trades in short time)
- Inconsistent position sizing
- High fee impact
- Directional bias
- Drawdown risk

### 4. Data Management (`src/hooks/useTrades.ts`)
- **localStorage Persistence**: Trades automatically saved and loaded
- **Trade Operations**: Add, import, clear, remove, update trades
- **CSV Import**: Parse and import trades from CSV files
- **Sample Data**: Generate 200+ sample trades for testing

### 5. UI Components
- **KPI Cards**: Display key metrics with color-coded status
- **Charts**: Equity curves, pie charts for side performance
- **Tables**: Symbol performance, recent trades, session analysis
- **Forms**: Add trade modal, journal entry form
- **Wallet Modal**: Links to Phantom, Solflare and Magic Eden websites; no wallet authentication

## Deriverse-Inspired Aesthetic

- **Color Scheme**: 
  - Background: `#0A0F1C` (deep blue-black)
  - Accents: `#3B82F6` (electric blue)
  - Text: White and gray tones
- **Typography**: Inter font family
- **Components**: Rounded corners, soft shadows, gradient backgrounds
- **Dark Theme**: Professional, crypto-native aesthetic

## Getting Started

### Installation

Install Node.js 20.9+ (a supported LTS version recommended), npm and Git before running the commands below.

```bash
git clone https://github.com/sanadabuamirah-commits/deriverse-trading-dashboard.git
cd deriverse-trading-dashboard
npm ci
```

### Development Server

```bash
npm run dev
```

The dashboard will be available at `http://localhost:3000`

### Building for Production

```bash
npm run build
npm start
```

## Usage Guide

### Adding Trades

1. Click **"+ Add Trade"** button
2. Fill in trade details:
   - Symbol (e.g., SOL/USDC)
   - Market Type (Spot/Perp/Options)
   - Side (Long/Short)
   - Entry/Exit Prices
   - Size and Fees
   - Entry/Exit Times
   - Order Type (Market/Limit)
3. Click **"Add Trade"** to save

### Importing Trades

1. Click **"Import CSV"** button
2. Select a CSV file with columns: `symbol,side,entryPrice,exitPrice,size,fees,entryTime,exitTime,orderType,marketType`
3. Trades will be imported and merged with existing data

### Loading Sample Data

1. Click **"Load Sample Data"** button
2. 200 sample trades will be generated for testing
3. Use this to explore all dashboard features

### Analyzing Performance

**Analytics Tab:**
- View KPI cards for quick metrics overview
- Check equity curve for visual performance progression
- Review symbol performance table for best/worst performers
- Analyze recent trades with detailed entry/exit data

**Journal Tab:**
- Record emotions, strategies, and lessons from trades
- Explore the annotation form; the current implementation confirms submission and resets the form without persisting entries

**Risk Management Tab:**
- Monitor behavioral risk flags
- Analyze session-based performance
- Compare order type effectiveness
- Review drawdown and liquidation risk

## Data Persistence

All trades are automatically saved to browser localStorage under the key `deriverse_trades`. Data persists across browser sessions but is local to each browser/device. Journal annotations are not currently persisted.

## Technical Stack

- **Framework**: Next.js 16.1.6 with React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Charts**: Recharts
- **Icons**: Lucide React
- **Storage**: Browser localStorage
- **No Backend**: Fully client-side application

## Browser Compatibility

- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Current limitations

- No live exchange integration, wallet authentication or on-chain data retrieval.
- Journal annotations are a prototype interface rather than a persistent record system.
- Financial calculations and performance have not been independently validated for production use.
- Loading sample data appends synthetic records to the existing dataset.

## Future Enhancements

Potential features for future versions:
- Export trades to PDF/Excel
- Advanced charting with TradingView integration
- Real-time Solana blockchain integration
- Multi-account support
- Cloud sync across devices
- Advanced risk metrics (VaR, CVaR)
- Machine learning pattern recognition

## Troubleshooting

### Trades not saving?
- Check browser localStorage is enabled
- Clear browser cache and reload
- Try a different browser

### Charts not displaying?
- Ensure you have trades in the system
- Try loading sample data
- Check browser console for errors

### Performance issues?
- Clear old trades if you have 1000+
- Try in a different browser
- Restart the dev server

## Support

For issues or questions about the dashboard, please refer to the inline code documentation and component comments throughout the codebase.

## Project context

Built for Deriverse Trading Analytics Competition 2026.
