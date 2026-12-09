# Deriverse Trading Analytics Dashboard

**Trading performance analysis, visualization and behavioral risk assessment**

Developed by Sanad Abu Amirah · Deriverse Trading Analytics Competition 2026

![Next.js](https://img.shields.io/badge/Next.js-16.1.6-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Status](https://img.shields.io/badge/Status-Prototype-64748B)

[Quick start](#quick-start) · [Demo walkthrough](#demo-walkthrough) · [Features](#features) · [Architecture](#architecture) · [Technical guide](DASHBOARD_README.md)

---

## Overview

This project is a browser-based dashboard for examining trading records. It converts trade data into financial metrics, performance charts and rule-based risk indicators to help users understand how their trading decisions affect overall results.

The application was developed for the Deriverse trading analytics competition. It is a standalone prototype: trades can be entered manually, imported from CSV or generated as sample data. No trading account, wallet, API key or database is needed for the local demonstration.

## Quick start

**Requirements:** [Node.js](https://nodejs.org/) 20.9 or newer (22 LTS or a newer supported LTS recommended), npm, and [Git](https://git-scm.com/downloads). An internet connection is needed to install dependencies.

Open a terminal (PowerShell, Command Prompt, macOS Terminal or a Linux shell):

```bash
git clone https://github.com/sanadabuamirah-commits/deriverse-trading-dashboard.git
cd deriverse-trading-dashboard
npm ci
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser once the server is ready. If Next.js reports a different port, use the address printed in the terminal.

> **Without Git:** select **Code → Download ZIP** on the repository page, extract the archive, open a terminal in the extracted folder containing `package.json`, and run `npm ci` followed by `npm run dev`.

To stop the server, press **Ctrl+C** in the terminal.

## Demo walkthrough

| Step | Action | What to observe |
| --- | --- | --- |
| 1 | Click **Load Sample Data** once | Generates 200 synthetic trades; no external account required. |
| 2 | Open **Analytics** | PnL, win rate, equity curve, fees and symbol performance. |
| 3 | Open **Risk Management** | Rule-based behavioral flags, drawdown and session analysis. |
| 4 | Open **Journal** | Trade-linked form for emotions, strategies, mistakes and notes (prototype UI). |
| 5 | Try **+ Add Trade** or **Import CSV** | Explore how new trade records affect the metrics. |

Sample data is randomized and appended to existing trades. Use a fresh browser profile for an isolated demonstration. **Clear All** removes the locally stored trades, so only use it if the existing records are disposable.

## Features

| Module | Capabilities |
| --- | --- |
| Trading analytics | Net PnL, win rate, fees, profit factor, expectancy, equity curves and drawdown calculations |
| Performance breakdown | Symbol, long/short side, order type, time of day and date-range analysis |
| Risk assessment | Rule-based detection of overtrading, revenge trading, inconsistent position sizing and other risk patterns |
| Trading journal | Interface for entering trade annotations and reflecting on trading decisions |
| Data management | Manual trade entry, CSV import, synthetic data generation and browser-local trade persistence |

## Architecture

```mermaid
flowchart LR
    A["Manual entry / CSV / sample data"] --> B["Trade state"]
    B <--> C["Browser localStorage"]
    B --> D["Analytics engine"]
    B --> E["Behavior engine"]
    D --> F["Dashboard charts & tables"]
    E --> G["Risk indicators"]
```

The application uses Next.js and React for the interface, TypeScript for data processing, Recharts for visualization and browser localStorage for trade persistence. Analytics and risk calculations run on the client; no dedicated backend or database is required.

### Source code map

| File / directory | Responsibility |
| --- | --- |
| [src/app/page.tsx](src/app/page.tsx) | Main dashboard and its three tabs |
| [src/lib/analytics.ts](src/lib/analytics.ts) | Trade model and financial calculation functions |
| [src/lib/analyticsHelpers.ts](src/lib/analyticsHelpers.ts) | Additional analytics utilities |
| [src/lib/behaviorEngine.ts](src/lib/behaviorEngine.ts) | Rule-based behavioral risk detection |
| [src/lib/sampleTrades.ts](src/lib/sampleTrades.ts) | Synthetic trade generation and CSV parsing |
| [src/hooks/useTrades.ts](src/hooks/useTrades.ts) | Trade state and localStorage persistence |
| [src/components/](src/components/) | Reusable interface components |
| [package.json](package.json) | Dependencies and available npm scripts |

## Project scope

This is a competition prototype for reviewing trade records, not a live exchange or automated trading system. The wallet dialog links to external wallet websites; it does not authenticate wallets or fetch blockchain records. Journal entries are currently a demonstration interface and are not persisted. Sample trades are simulated, not historical market data. Financial metrics and risk flags have not been independently validated for production trading.

## Further documentation

See the [technical guide](DASHBOARD_README.md) for the CSV format, data flow, feature details, production build commands and troubleshooting.
