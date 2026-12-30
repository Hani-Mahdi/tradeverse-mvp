# TradeVerse

TradeVerse is a Next.js and TypeScript finance dashboard with live charts, market news, forex tools, and an AI assistant surface.

This repository keeps Hani Mahdi's original homepage, styling, and components. Additional pages and sections add working tools a reviewer can click through without rewriting that original code.

## What works today

### Original homepage
- Hero, information cards, Market Pulse, news marquee, forex converter, TRAE hover panel, and footer
- Forex history charts from Frankfurter
- GitHub login route at `/login` (needs NextAuth environment variables)

### Added in this branch
- **Symbol search** with live lookup and quote pages (`/quote/AAPL`, `/quote/GC=F`, `/quote/BTC-USD`)
- **Markets board** (`/markets`) with benchmarks, trending movers, and a crypto tape
- **Watchlist** (`/watchlist`) stored in the browser, with live prices
- **Paper portfolio** (`/portfolio`) starting at $100,000 simulated cash, filled at live prices
- **News desk** (`/news-desk`) with category and symbol filters
- **TRAE assistant** (`/assistant`) that answers price, comparison, FX, and headline questions using live market data

TRAE in this branch is a live-data assistant. It is not connected to a hosted large language model. The original hover chat panel on the homepage is unchanged.

## Data sources

| Feature | Source |
| --- | --- |
| Original forex charts | Frankfurter |
| Original news, tickers, Market Pulse company news | Finnhub when `FINNHUB_API_KEY` is set; otherwise Yahoo Finance fallbacks |
| Original FX converter rates | ExchangeRate-API when `EXCHANGE_API_KEY` is set; otherwise Frankfurter / open FX fallbacks |
| Original multi-stock chart | Twelve Data (`NEXT_PUBLIC_TWELVE_API_KEY`) |
| New search, quotes, watchlist, portfolio, TRAE, news desk | Yahoo Finance, CoinGecko, Frankfurter |

Market data can lag the exchange. Nothing in this app is investment advice.

## Run locally

```bash
npm install
cp env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

`NEXT_PUBLIC_BASE_URL` should match the local origin. The original Market Pulse and news sections fetch `/api/tickers` and `/api/news` through that URL.

Optional keys from `env.example` restore Hani's original upstream providers. GitHub login needs:

- `AUTH_SECRET`
- `AUTH_GITHUB_ID`
- `AUTH_GITHUB_SECRET`

## Scripts

- `npm run dev` — local development
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — lint

## Project layout

- `app/page.tsx` — original homepage composition
- `app/components/` — original UI, plus new tools in `app/components/enhance/`
- `app/api/` — original routes, plus `/api/market/*`, `/api/trae`, and `/api/fallback/*`
- `lib/market.ts` — live quote, chart, news, and crypto helpers

## Notes for reviewers

A few original loose ends were left in place because closing them would mean editing Hani's existing files. Those items are listed in the pull request for this branch.
