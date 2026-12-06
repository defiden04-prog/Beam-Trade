# Beam (`BeamTrade`)

Multi-chain on-chain swap, live crypto & RWA market screener, tokenized equities marketplace, and confidential GPU compute exchange built with **Next.js 15** and **React 19**.

---

## Key Features

- **On-Chain Swap (`/swap`)**
  - Multi-chain routing across **Solana**, **Base**, **Robinhood**, **Ethereum**, **Arbitrum**, and **BSC** with `Super Fast` and `Best Price` execution modes.
  - Live OHLCV candlestick chart, compact 2-column **Live Trades** widget with 24h volume sparkline, wallet connection (EVM & Solana), and a chain-filtered **Token Selector** modal with `Trending on Naos` and contract-address auto-detection.
- **Live Market Screener (`/market`)**
  - CoinGecko-style screener supporting **250 assets per page across 12 pages (2,900+ indexed coins)**, **384+ live categories** (including **RWA**, **Privacy Blockchain**, **Binance Launchpool**, **Layer 2 (L2)**, **Quantum Resist**, and **Tokenized Stocks**).
  - Global market cap, 24h trading volume, **Trending**, and **Top Gainers** highlight cards, 7-day SVG sparklines, 5-second background polling with green/red price-pop animations, a continuous **Live Price Tape**, and direct `Buy →` links to `/swap`.
- **Tokenized Stocks & RWA (`/stocks`)**
  - HyperDex-style multi-class RWA marketplace covering **Stocks**, **ETFs and Index Funds**, **Commodities**, **Private Credit**, and **Treasuries** across **13+ issuers** (`xStocks`, `Ondo`, `Tether`, `Paxos`, `Maple`, `bStocks`, `USD.AI`, `Ethena`, `Robinhood`, `Theo`, `Coinbase`, `Backpack`, `Backed`) with issuer logos, sector filters, Cards/Table toggle, and live price-pop polling.
- **Confidential GPU Compute Market (`/gpu-market`)**
  - Multi-provider GPU offer explorer with host console links, TCO comparison, and wallet sign-in flow.
- **Early Access Portal (`/early`)**
  - Standalone headerless/footerless campaign portal with rotating dithered backdrops and reward claim flow.
- **Global Theme & Pixel Canvas**
  - 13 selectable visual themes (including `Metog`) with animated Bayer-dithered pixel canvas backdrops (`HeroPixelCanvas` & `SiteBackdrop`).

---

## Application Routes

| Route | Description |
| --- | --- |
| `/` | Landing page with Bayer-dithered hero and theme switcher |
| `/swap` | Multi-chain token & tokenized stock swap terminal |
| `/market` | Live 2,900+ coin & RWA screener with categories and sparklines |
| `/stocks` | Tokenized equities, ETFs, commodities, credit, and treasuries |
| `/gpu-market` | Confidential GPU compute marketplace |
| `/early` | Early access campaign portal |
| `/portfolio` | Wallet balances and position overview |
| `/desk` | OTC / institutional execution desk |
| `/broker` | Broker routing interface |
| `/utility` | Protocol utility overview |
| `/docs` | Documentation |
| `/roadmap` | Product roadmap |

---

## API Endpoints

| Endpoint | Purpose |
| --- | --- |
| `GET /api/swap/quote` | Live swap quote, routing venues, price impact, and gas estimate |
| `POST /api/swap/execute` | Swap transaction payload execution |
| `GET /api/candles` | OHLCV candlestick data for `/swap` charts |
| `GET /api/stats/volume` | 24h router volume, trade count, and latest trades feed |
| `GET /api/stocks` | Live tokenized stocks & multi-chain RWA asset prices |
| `GET /api/coingecko` | Paginated live market data, categories, and RWA feeds |
| `GET /api/token-info` | Contract address lookup across supported chains |
| `GET /api/token-logo` | Automatic token logo resolution by address or symbol |
| `GET /api/balance` | Wallet token balance lookup |

---

## Project Structure

```text
latens-next/
├── app/
│   ├── api/                 # Server-side Next.js Route Handlers
│   ├── market/              # CoinGecko-style live market screener
│   ├── stocks/              # HyperDex-style tokenized stocks & RWA
│   ├── swap/                # Multi-chain swap terminal
│   ├── gpu-market/          # Confidential GPU marketplace
│   ├── early/               # Early access portal
│   └── globals.css          # Theme variables & live price-pop animations
├── components/
│   ├── MarketClient.jsx     # Market screener UI, categories & pagination
│   ├── StocksClient.jsx     # RWA & issuer-filtered stocks UI
│   ├── SwapClient.jsx       # Swap card, chart & chain-filtered token picker
│   ├── LivePriceTape.jsx    # Moving ticker tape & price-pop cells
│   ├── LiveTradesTape.jsx   # Compact 2-column live trades & sparkline widget
│   ├── TokenLogo.jsx        # Automatic coin logo resolver with fallback
│   └── SiteBackdrop.jsx     # Global theme switcher & pixel backdrop
└── lib/
    ├── assets.js            # Core token & xStock catalog
    ├── coingecko.js         # Server-side market & category data client
    ├── naos.js              # Server-side routing & multi-chain quote client
    ├── marketCatalog.js     # Market tabs & fallback token definitions
    ├── rwaCatalog.js        # RWA issuers, categories, sectors & assets
    └── providers.js         # GPU compute provider definitions
```

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure local environment variables in .env.local (untracked by git)

# 3. Run development server
npm run dev

# 4. Build & start production server
npm run build
npm run start
```

The app runs at `http://localhost:3000`.
