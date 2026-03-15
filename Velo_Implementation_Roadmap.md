# Velo — Technical Implementation Roadmap
> AI Stock Prediction + Web3 Crypto Tracker  
> Migration: Loveable → Next.js App Router | 3-Week Timeline

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            FRONTEND (Next.js 14)                          │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐         │
│  │   App Dir   │ │   shadcn/ui │ │ React Query │ │   Zustand   │         │
│  │  (App Router)  │ │  Components  │ │   (Server)  │ │   (Client)  │         │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘         │
│                              ↕ NextAuth.js / JWT                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                            BACKEND (Express + FastAPI)                    │
│  ┌──────────────────────┐         ┌──────────────────────┐              │
│  │   Express REST API    │         │   FastAPI AI Service  │              │
│  │   (Auth, Portfolio,   │  ↕      │   (LSTM Prediction)  │              │
│  │    Alerts, Web3)      │ HTTP     │                      │              │
│  └──────────────────────┘         └──────────────────────┘              │
│                              ↕                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                         DATA LAYER (Supabase)                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐         │
│  │  PostgreSQL 16  │  │     Redis       │  │   Storage       │         │
│  │  (Holdings,     │  │  (Price Cache,  │  │  (ML Models,    │         │
│  │   Predictions)  │  │   Sessions)     │  │   Exports)      │         │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘         │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         EXTERNAL APIs                                │   │
│  │  yfinance / vnstock  │  DexScreener  │  Alchemy  │  CoinGecko    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Migration Plan: Vite → Next.js App Router

### 2.1 Directory Structure Transformation

```
velo-finance-hub/src/          →  apps/web/src/
├── pages/                    →    app/ (App Router)
│   ├── Index.tsx           →      page.tsx (Dashboard)
│   ├── StockDetail.tsx     →      stocks/[ticker]/page.tsx
│   ├── Portfolio.tsx       →      portfolio/page.tsx
│   ├── Web3Page.tsx        →      web3/page.tsx
│   └── AlertsPage.tsx      →      alerts/page.tsx
├── components/              →    components/
│   ├── TopNav.tsx          →    shared/TopNav.tsx
│   ├── StockChart.tsx      →    charts/StockChart.tsx
│   └── ui/                 →    components/ui/ (shadcn - giữ nguyên)
├── store/                   →    store/
│   └── index.ts           →    zustand/ (tách file)
└── hooks/                   →    hooks/
```

### 2.2 Key Transformations

| Vite (Current) | Next.js 14 (Target) | Notes |
|----------------|---------------------|-------|
| `react-router-dom` | Next.js App Router | Server Components + Client Components |
| Client-side only | SSR/CSR hybrid | Auth, Dashboard = SSR; Charts = Client |
| `localStorage` | NextAuth.js + Cookies | JWT in httpOnly cookies |
| `recharts` | TradingView Lightweight Charts + recharts | Candlestick requires TradingView |
| Mock data | Real API + WebSocket | yfinance, vnstock data |

### 2.3 Migration Steps

```bash
# Step 1: Create Next.js app with existing dependencies
npx create-next-app@14 velo-web --typescript --tailwind --eslint --app --src-dir

# Step 2: Copy over shadcn/ui components (đã có trong Loveable)
cp -r velo-finance-hub/src/components/ui velo-web/src/components/

# Step 3: Copy custom components
cp velo-finance-hub/src/components/TopNav.tsx velo-web/src/components/shared/
cp velo-finance-hub/src/components/StockChart.tsx velo-web/src/components/charts/

# Step 4: Copy store (Zustand - cần wrap với provider)
cp velo-finance-hub/src/store/index.ts velo-web/src/store/

# Step 5: Convert pages to App Router structure
# - Index.tsx → app/page.tsx
# - StockDetail.tsx → app/stocks/[ticker]/page.tsx
# - etc.
```

---

## 3. Tech Stack Final

### Frontend

| Layer | Technology | Version | Notes |
|-------|------------|---------|-------|
| Framework | Next.js | 14.x | App Router, SSR/CSR hybrid |
| Styling | Tailwind CSS | 3.4.x | Design tokens từ Loveable |
| UI Components | shadcn/ui | latest | Đã có từ Loveable |
| State (Server) | React Query | 5.x | Server state, caching |
| State (Client) | Zustand | 5.x | UI state, preferences |
| Charts | TradingView LW Charts + recharts | latest | Candlestick + Area |
| Auth | NextAuth.js | 4.x | JWT + OAuth |
| Web3 | wagmi v2 + viem | latest | MetaMask + Phantom |

### Backend

| Layer | Technology | Notes |
|-------|------------|-------|
| REST API | Express.js | Auth, Portfolio, Alerts |
| AI Service | FastAPI | LSTM predictions |
| ORM | Prisma | Type-safe PostgreSQL |
| WebSocket | Socket.io | Realtime prices |
| Queue | Redis + BullMQ | Background jobs |

### AI/ML

| Component | Technology | Notes |
|-----------|------------|-------|
| Model | PyTorch LSTM | Stock prediction |
| Training | Google Colab / Local | 60-day lookback → 7/30 days forward |
| Inference | FastAPI + ONNX | Low-latency prediction |
| Tracking | MLflow | Experiment tracking |

### Data Sources

| Data | Source | API |
|------|--------|-----|
| Vietnam Stocks | vnstock | Free, HoSE/HNX |
| US Stocks | yfinance | Free |
| Crypto Prices | DexScreener API | Free tier |
| Wallet (ETH) | Alchemy / Infura | Free tier |
| Wallet (SOL) | QuickNode / Helius | Free tier |

---

## 4. Database Schema

```sql
-- Users (NextAuth)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  image VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Portfolios (Paper Trading)
CREATE TABLE portfolios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  name VARCHAR(100) NOT NULL,
  currency VARCHAR(10) DEFAULT 'USD',
  cash_balance DECIMAL(15,2) DEFAULT 100000,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Holdings (Stock Positions)
CREATE TABLE holdings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  portfolio_id UUID REFERENCES portfolios(id),
  ticker VARCHAR(20) NOT NULL,
  exchange VARCHAR(20),
  quantity DECIMAL(15,4) NOT NULL,
  avg_cost DECIMAL(15,4) NOT NULL,
  bought_at TIMESTAMP DEFAULT NOW()
);

-- Stock Predictions (AI Output)
CREATE TABLE stock_predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticker VARCHAR(20) NOT NULL,
  predicted_for DATE NOT NULL,
  predicted_price DECIMAL(15,4),
  confidence DECIMAL(5,2),
  direction VARCHAR(10), -- UP, DOWN, SIDEWAYS
  model_version VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Alerts
CREATE TABLE alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  asset_type VARCHAR(20), -- STOCK, CRYPTO
  ticker VARCHAR(50) NOT NULL,
  condition VARCHAR(10), -- ABOVE, BELOW
  target_price DECIMAL(15,4),
  enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Web3 Wallets (Optional - read from chain)
CREATE TABLE connected_wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  address VARCHAR(100) NOT NULL,
  chain VARCHAR(20), -- ETH, SOL
  connected_at TIMESTAMP DEFAULT NOW()
);

-- Watchlist
CREATE TABLE watchlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  ticker VARCHAR(50) NOT NULL,
  asset_type VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Redis Keys

```
stock:price:{ticker}           TTL 15s    # Real-time price
stock:prediction:{ticker}      TTL 30min  # AI prediction
crypto:price:{address}:{chain} TTL 30s    # Token price
session:{userId}               TTL 7d     # Auth session
ws:subscription:{userId}       TTL 1h     # WebSocket rooms
```

---

## 5. API Contract

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Create account | Public |
| POST | `/api/auth/login` | Login + JWT | Public |
| POST | `/api/auth/logout` | Logout | JWT |
| GET | `/api/auth/me` | Current user | JWT |
| POST | `/api/auth/refresh` | Refresh token | Refresh Token |

### Stocks

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/stocks/search?q=` | Search ticker | Public |
| GET | `/api/stocks/:ticker` | Current price | Public |
| GET | `/api/stocks/:ticker/history` | OHLCV history | JWT |
| GET | `/api/stocks/:ticker/prediction` | AI prediction | JWT |

### Portfolio

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/portfolios` | List portfolios | JWT |
| POST | `/api/portfolios` | Create portfolio | JWT |
| GET | `/api/portfolios/:id` | Portfolio details | JWT |
| POST | `/api/portfolios/:id/holdings` | Add holding | JWT |
| DELETE | `/api/portfolios/:id/holdings/:holdingId` | Remove holding | JWT |
| GET | `/api/portfolios/:id/summary` | P&L summary | JWT |

### Alerts

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/alerts` | List alerts | JWT |
| POST | `/api/alerts` | Create alert | JWT |
| PUT | `/api/alerts/:id` | Update alert | JWT |
| DELETE | `/api/alerts/:id` | Delete alert | JWT |

### Web3

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/web3/trending` | Trending memecoins | Public |
| GET | `/api/web3/price/:token` | Token price | Public |
| GET | `/api/web3/wallet/:address` | Wallet holdings | JWT |

### WebSocket

```
ws://api.velo.app/ws?token={JWT}
```

**Events:**
- `price:update` - Real-time stock/crypto prices
- `alert:triggered` - Alert triggered
- `prediction:update` - New AI prediction ready

---

## 6. 3-Week Implementation Timeline

### Week 1: Foundation & Migration

| Day | Task | Deliverable |
|-----|------|-------------|
| **D1** | Setup Next.js 14 project + migrate shadcn/ui | Next.js app running |
| **D1** | Setup Express backend + Prisma | Backend running |
| **D2** | Migrate TopNav, routing structure | Navigation works |
| **D2** | Setup Supabase PostgreSQL + Redis | DB connected |
| **D3** | Implement Auth (NextAuth + JWT) | Register/Login works |
| **D3** | Create API auth routes | Backend auth E2E |
| **D4** | Migrate Zustand stores | State management ready |
| **D4** | Setup React Query + API client | Data fetching ready |
| **D5** | Setup yfinance + vnstock data | Stock data flowing |
| **D5** | Redis caching for prices | Price caching works |
| **D6** | WebSocket setup for realtime | WS connection works |
| **D7** | CI/CD setup (GitHub Actions) | Auto-deploy working |

**Milestone D7:** ✅ Auth E2E ✅ Real-time prices ✅ Deployment pipeline

---

### Week 2: Core Features

| Day | Task | Deliverable |
|-----|------|-------------|
| **D8** | Migrate StockChart component | Chart displays data |
| **D8** | Integrate TradingView LW Charts | Candlestick chart |
| **D9** | Stock detail page | Full stock view |
| **D9** | Portfolio CRUD API | Portfolio API ready |
| **D10** | Migrate PortfolioCard | Portfolio UI |
| **D10** | Add/Edit holding modal | Trading works |
| **D11** | P&L calculation | Profit/Loss shown |
| **D11** | Alerts API + cron | Alert system ready |
| **D12** | Migrate AlertsPage | Alerts UI |
| **D12** | Email notifications (Nodemailer) | Alert emails |
| **D13** | Web3 trending API (DexScreener) | Memecoin data |
| **D13** | Web3 page skeleton | Wallet UI ready |
| **D14** | Integration testing | E2E works |

**Milestone D14:** ✅ Stock + Portfolio + Alerts ✅ Web3 trending ✅ Integration tested

---

### Week 3: AI + Web3 + Polish

| Day | Task | Deliverable |
|-----|------|-------------|
| **D15** | Setup FastAPI AI service | AI service running |
| **D15** | LSTM model training (Vietnam stocks) | Model trained |
| **D16** | ONNX export + inference API | Prediction API works |
| **D16** | AI Signal Card UI | BUY/SELL/HOLD shown |
| **D17** | Prediction overlay on chart | Dashed prediction line |
| **D17** | MetaMask integration (wagmi) | ETH wallet works |
| **D18** | Phantom integration | SOL wallet works |
| **D18** | Wallet holdings display | Token balance shown |
| **D19** | Dashboard aggregation | All-in-one dashboard |
| **D19** | UI polish (spacing, colors) | Final styling |
| **D20** | E2E testing (Playwright) | All flows tested |
| **D20** | Performance optimization | Fast load times |
| **D21** | Demo rehearsal | Ready to present |
| **D21** | Bug fixes + backup | Production ready |

**Milestone D21:** ✅ Full production ✅ AI predictions ✅ Web3 wallets ✅ Demo ready

---

## 7. Web3: MetaMask + Phantom Decision

### Option A: Read-Only (Recommended for MVP)
- **MetaMask**: viem + wagmi (ETH, Base, BSC)
- **Phantom**: @solana/wallet-adapter-react (Solana)
- **Features**: View balance, view transactions, trending memecoins
- **Complexity**: Medium

### Option B: Write Capable
- **MetaMask**: viem + wagmi +RainbowKit
- **Phantom**: @solana/wallet-adapter-react
- **Features**: All of Option A + token transfers, swaps
- **Complexity**: High (requires transaction signing, gas estimation)

### Recommendation
```
Week 1-2: Option A (Read-Only)
Week 3:   If time permits → Option B (Write)
```

---

## 8. AI Model: LSTM Training Pipeline

### Data Collection
```python
# Vietnam stocks (vnstock)
import vnstock
df = vnstock.stock_history("VNM", "2023-01-01", "2024-12-31")

# US stocks (yfinance)
import yfinance as yf
df = yf.download("AAPL", start="2023-01-01", end="2024-12-31")
```

### Model Architecture
```
Input: 60 days OHLCV → 128 LSTM → 64 Dense → Output: 7 days price
```

### Training
```python
# Pseudocode
import torch
from torch import nn

class LSTMModel(nn.Module):
    def __init__(self):
        super().__init__()
        self.lstm = nn.LSTM(input_size=5, hidden_size=128, num_layers=2)
        self.fc = nn.Linear(128, 7)  # 7 days prediction
    
    def forward(self, x):
        lstm_out, _ = self.lstm(x)
        return self.fc(lstm_out[:, -1, :])
```

### Inference API
```python
# FastAPI endpoint
@app.post("/predict/{ticker}")
async def predict(ticker: str):
    # Get latest 60 days data
    data = fetch_stock_data(ticker, days=60)
    
    # Preprocess
    scaled = scaler.transform(data)
    
    # Predict
    prediction = model(scaled)
    
    # Denormalize + return
    return {
        "ticker": ticker,
        "predictions": denormalize(prediction),
        "confidence": calculate_confidence(prediction),
        "signal": "BUY" if prediction[0] > data[-1] else "SELL"
    }
```

### Model Hosting
- **Training**: Google Colab Pro / Local GPU
- **Inference**: FastAPI on Render (free tier)
- **Export**: ONNX for faster inference

---

## 9. Component Migration Checklist

### From Loveable → Next.js

| Component | Status | Migration Notes |
|-----------|--------|-----------------|
| `TopNav.tsx` | 🟡 Pending | Convert to Client Component |
| `StockChart.tsx` | 🟡 Pending | Add real data + TradingView |
| `TrendingCard.tsx` | 🟡 Pending | Connect DexScreener API |
| `PortfolioCard.tsx` | 🟡 Pending | Connect Portfolio API |
| `TransactionsCard.tsx` | 🟡 Pending | Mock → Real Web3 |
| `store/index.ts` | 🟡 Pending | Split into domain stores |

### New Components Needed

| Component | Description |
|-----------|-------------|
| `CandlestickChart` | TradingView LW Charts |
| `AISignalCard` | BUY/SELL/HOLD badge |
| `WalletConnect` | MetaMask + Phantom |
| `CreateAlertModal` | Alert form |
| `TimeframeSelector` | 4H/1D/1W/1M/1Y |
| `SearchBar` | Cmd+K global search |

---

## 10. Development Commands

```bash
# Frontend
cd velo-web
npm run dev              # Development
npm run build            # Production build
npm run lint             # ESLint check
npm run test             # Unit tests

# Backend
cd velo-api
npm run dev              # Express server
npm run db:push          # Prisma schema push

# AI Service
cd velo-ai
uvicorn main:app --reload # FastAPI dev
python train.py          # Train LSTM model

# Full stack (Docker)
docker-compose up        # All services
```

---

## 11. Environment Variables

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
NEXT_PUBLIC_ALCHEMY_ID=xxx
NEXT_PUBLIC_SOLANA_RPC=xxx
NEXTAUTH_SECRET=xxx
NEXTAUTH_URL=http://localhost:3000
```

### Backend (.env)
```env
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
JWT_SECRET=xxx
AI_SERVICE_URL=http://localhost:8000
YFINANCE_ENABLED=true
VINSTOCK_ENABLED=true
DEXSCREENER_API_KEY=xxx
ALCHEMY_KEY=xxx
```

### AI Service (.env)
```env
MODEL_PATH=./models/lstm_vnm.onnx
SCALER_PATH=./models/scaler.pkl
MLFLOW_TRACKING_URI=...
```

---

## 12. Key Decisions Summary

| Decision | Choice | Rationale |
|----------|--------|-----------|
| **Framework** | Next.js 14 App Router | SEO, SSR/CSR hybrid, better DX |
| **Auth** | NextAuth.js + JWT | Integrated, OAuth ready |
| **State** | React Query + Zustand | Server + Client state separation |
| **Charts** | TradingView + recharts | Candlestick + Area charts |
| **Web3** | wagmi + Solana Adapter | Multi-chain support |
| **DB** | Prisma + Supabase | Type-safe, serverless |
| **AI** | PyTorch LSTM + FastAPI | Custom model, easy deployment |
| **Data** | yfinance + vnstock | Free, comprehensive |

---

## Next Steps

1. **Setup Next.js project** và migrate code từ Loveable
2. **Initialize Supabase** project và setup database
3. **Start with Auth** - build foundation trước
4. **Iterate** - chạy incremental sprints

---

*Velo Implementation Roadmap v1.0*
