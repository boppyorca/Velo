# Velo — Technical & Development Plan
> AI Stock Prediction + Web3 Crypto Tracker  
> Version 1.0 · Đồ án Lập trình Web 2024 · Nhóm 2 thành viên

---

## Project Metadata

| Key | Value |
|---|---|
| **Project name** | Velo |
| **Document type** | Technical & Development Plan |
| **Duration** | 3 tuần — 21 ngày |
| **Team** | 2 người: Dev A (Backend/AI/DevOps) · Dev B (Frontend/UI/Web3) |
| **Repositories** | `velo-frontend` (Dev B) · `velo-backend` (Dev A) |
| **Deploy stack** | Vercel (FE) + Render (BE + AI) + Supabase (DB + Redis) |
| **Git workflow** | `main` branch + mỗi người 1 branch riêng (`dev-a` / `dev-b`) |
| **CI/CD** | GitHub Actions: lint → test → build → auto-deploy |
| **Testing** | Unit (Vitest) + Integration (Supertest) + E2E (Playwright) |
| **API Docs** | Swagger/OpenAPI tự sinh từ JSDoc annotations |
| **Task management** | GitHub Projects (gắn với repos) |
| **Demo deliverable** | Live demo URL thật + Slide thuyết trình |
| **Data in demo** | Data thật + realtime WebSocket |

---

## 1. Tech Stack

| Layer | Technology | Libraries / Tools | Notes |
|---|---|---|---|
| Frontend | Next.js 14 | Tailwind, shadcn/ui, Zustand, React Query | App Router, SSR/CSR hybrid |
| Charts | TradingView LW Charts | recharts (portfolio), lucide-react | Candlestick + AI prediction overlay |
| Web3 | wagmi v2 + viem | RainbowKit, ethers.js, DexScreener API | Read-only wallet connect |
| Backend | Node.js / Express | Sequelize ORM, Socket.io, JWT, bcrypt | RESTful + WebSocket |
| AI / ML | FastAPI (Python) | PyTorch LSTM, scikit-learn, Celery, MLflow | Separate microservice |
| Database | PostgreSQL 16 | Supabase (hosted) | 8 tables, UUID PK |
| Cache | Redis 7 | Upstash (Supabase Redis) | Price TTL 15–30s |
| Data Feed | yfinance + vnstock | DexScreener API, Alchemy | VN (HoSE/HNX) + US (NASDAQ/NYSE) |
| DevOps | GitHub Actions | Docker Compose (local), Vercel, Render | Full CI/CD pipeline |
| Testing | Vitest + Playwright | Supertest (API), Testing Library (React) | Unit + Integration + E2E |
| API Docs | Swagger / OpenAPI | swagger-jsdoc, swagger-ui-express | Auto-gen từ JSDoc, served at `/api/docs` |

---

## 2. System Architecture

### 3-Tier Overview

```
[Next.js FE — Vercel]
        ↕  REST API + WebSocket (HTTPS)
[Express BE — Render :3000]
        ↕  Internal HTTP
[FastAPI AI Service — Render :8000]
        ↕
[Supabase: PostgreSQL 16 + Redis]
```

### Service URLs

| Tier | URL | Description |
|---|---|---|
| Frontend | `https://velo-app.vercel.app` | Next.js app, UI, Web3 wallet |
| Backend API | `https://velo-api.onrender.com` | Auth, Portfolio, Alerts, WebSocket |
| AI Service | `https://velo-ai.onrender.com` | FastAPI, LSTM inference, Celery |
| Database | Supabase dashboard | PostgreSQL 16 + Redis cache |

---

## 3. Repository Structure

### `velo-frontend` (Dev B owns)

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   └── (dashboard)/
│       ├── page.tsx              # Dashboard
│       ├── stocks/[ticker]/      # Stock detail + AI chart
│       ├── portfolio/            # Holdings + charts
│       ├── web3/                 # Wallet + memecoins
│       ├── alerts/               # Price alerts
│       └── watchlist/            # Watchlist
├── components/
│   ├── charts/                   # TradingView, recharts wrappers
│   ├── web3/                     # RainbowKit, token tables
│   └── shared/                   # Navbar, cards, badges
├── hooks/                        # React Query hooks per domain
├── store/                        # Zustand stores
└── lib/
    ├── api/                      # Axios instances + all API calls
    └── utils/                    # formatCurrency, formatPct, etc.
```

### `velo-backend` (Dev A owns)

```
src/
├── routes/                       # Express routers
├── controllers/                  # Request handlers (thin layer)
├── services/                     # Business logic
├── models/                       # Sequelize models (8 tables)
├── middleware/                   # auth, error, rate-limit
└── sockets/                      # Socket.io event handlers
ai-service/
├── main.py                       # FastAPI app
├── models/lstm.py                # PyTorch LSTM
├── tasks/celery_beat.py          # Cron: re-predict every 15min
└── mlflow_tracking.py
.github/
└── workflows/
    ├── ci.yml
    └── cd.yml
docker-compose.yml
```

---

## 4. Database Schema (8 Tables)

| Table | Key Columns | Notes |
|---|---|---|
| `users` | `id` UUID PK, `email`, `password_hash`, `provider` | OAuth support |
| `portfolios` | `id`, `user_id` FK, `name`, `currency`, `total_invested` | Multiple per user |
| `portfolio_holdings` | `portfolio_id` FK, `ticker`, `exchange`, `quantity`, `avg_cost`, `bought_at` | Paper trading |
| `crypto_holdings` | `portfolio_id` FK, `wallet_address`, `token_address`, `chain_id`, `quantity` | Web3 |
| `stocks` | `ticker` PK, `company_name`, `exchange`, `sector`, `market_cap` | Static metadata |
| `stock_predictions` | `ticker` FK, `predicted_for` DATE, `predicted_price`, `confidence`, `direction` ENUM, `model_version` | AI output |
| `watchlist_items` | `user_id` FK, `asset_type` ENUM, `identifier` | Stocks + tokens |
| `alerts` | `user_id` FK, `asset_type`, `identifier`, `condition` ENUM (ABOVE/BELOW), `target_price`, `notify_email` | Price alerts |

### Redis Key Patterns

```
stock:price:{ticker}              TTL 15 min
stock:prediction:{ticker}         TTL 30 min
crypto:price:{contract}:{chain}   TTL 30 sec
session:{userId}                  TTL 7 days
```

---

## 5. Team Responsibilities

> **Rule:** Dev A never writes UI. Dev B never writes backend business logic.  
> Interface giữa 2 người = API contract trong Swagger docs.

| Domain | Dev A — Backend / AI / DevOps | Dev B — Frontend / UI / Web3 |
|---|---|---|
| **Infrastructure** | Docker Compose, Render deploy, GitHub Actions CI/CD, env secrets | Vercel deploy, Next.js config, `.env.local` setup |
| **Authentication** | JWT middleware, bcrypt, refresh token, Google OAuth backend, Supabase RLS | Login/Register pages, OAuth redirect, token storage, auth guards (`middleware.ts`) |
| **Stock Module** | yfinance/vnstock data pipeline, stock CRUD API, price WebSocket emitter | Stock detail page, TradingView chart, timeframe selector (4H 1D 7D 1M 1Y), AI overlay line |
| **AI / ML** | LSTM PyTorch model, FastAPI `/predict` endpoint, Celery cron every 15min, MLflow tracking | AI Signal Card: BUY/SELL/HOLD badge, confidence progress bar, risk badge (Low/Med/High), AI reason text |
| **Portfolio** | Portfolio & holdings CRUD API, P&L calculation logic, export PDF/Excel endpoint | Portfolio page, holdings DataTable (sortable), donut chart allocation, growth area chart, export button |
| **Alerts** | Alert evaluation cron (every 1min), Nodemailer email sender, alert CRUD API | `CreateAlertForm`, `AlertsList` with enable/disable toggle, notification bell |
| **Web3** | DexScreener API proxy, wallet tx history endpoint, trending tokens endpoint | RainbowKit wallet connect, token holdings table, tx history, trending memecoins table |
| **Search & Watchlist** | Search endpoint (stocks + tokens), watchlist CRUD API | Global search bar (Cmd+K), search results dropdown, watchlist page |
| **Dashboard** | Aggregation endpoint: portfolio summary + top AI signals + active alerts + trending | Dashboard layout: 4 stat cards, AI signal widgets, trending mini widget, portfolio sparkline |
| **API Docs** | swagger-jsdoc annotations on all routes, Swagger UI at `/api/docs` | — (FE references docs only) |

---

## 6. Sprint Plan — 3 Weeks

> ⚠️ **Cut scope order nếu hết thời gian:**  
> Alerts → Web3 → UI Polish  
> **Must finish:** Deploy ổn định → AI Prediction → Portfolio → Auth

---

### Week 1 (Day 1–7) — Foundation & Core Setup

**Goal:** Cả 2 repos chạy được local, DB schema hoàn tất, Auth hoạt động E2E, skeleton UI deploy được.

| Day | Dev A | Dev B |
|---|---|---|
| D1–2 | Setup `velo-backend`: Express + Sequelize + Supabase PostgreSQL | Setup `velo-frontend`: Next.js 14, Tailwind, shadcn/ui, import font Prompt |
| D1–2 | Tạo Supabase project, chạy migration 8 tables | Setup CSS design tokens (`#0C0C0F` bg, white cards, `#75D33B` green, `#E8354A` red) |
| D3–4 | Auth routes: `POST /auth/register`, `/login`, `/refresh`, `/logout`, Google OAuth | Login/Register pages, Google OAuth flow, lưu JWT vào httpOnly cookie |
| D3–4 | Redis (Upstash), JWT middleware, bcrypt, refresh token rotation | TopNav component, page shells cho 5 routes |
| D5–6 | FastAPI skeleton, kết nối yfinance/vnstock fetch VNM thử | Zustand store, React Query client, axios interceptor với auto-refresh |
| D5–6 | GitHub Actions CI: lint + build khi push `dev-a` | GitHub Actions CI: lint + build + Vercel preview deploy |
| D7 | Swagger annotations auth routes, deploy BE Render staging | Deploy FE Vercel, test auth flow E2E với BE, check-in |

**Milestone D7:** ✅ URL thật hoạt động · Auth E2E xong · CI pipeline xanh

---

### Week 2 (Day 8–14) — Core Features

**Goal:** AI prediction hiển thị trên chart, Portfolio CRUD hoàn chỉnh, WebSocket realtime.

| Day | Dev A | Dev B |
|---|---|---|
| D8–9 | Stock pipeline: OHLCV từ yfinance + vnstock, Redis TTL 15min, WebSocket emit 15s | Stock Detail page: TradingView chart OHLCV, timeframe selector |
| D8–9 | Stock API: `GET /stocks/search`, `/:ticker`, `/:ticker/history`, `/:ticker/indicators` | Subscribe WebSocket price updates, giá realtime trên chart |
| D10–11 | Train LSTM VNM (60-day lookback → predict 7 days), expose `POST /predict/:ticker` | AI Signal Card: BUY/SELL/HOLD badge, confidence %, risk badge, AI reason text |
| D10–11 | Celery Beat cron: re-predict mỗi 15 phút, lưu `stock_predictions` table | Dashed green overlay line 7-day + 30-day AI prediction trên chart |
| D12–13 | Portfolio API: CRUD `/portfolios`, `/portfolios/:id/holdings`, P&L realtime calc | Portfolio page: DataTable sortable, P&L color-coded, donut chart, growth area chart |
| D12–13 | Unit tests stock routes + portfolio routes (Supertest) | Add/Edit holding modal: search ticker, qty/price/date input, validation |
| D14 | Integration test auth + portfolio, Swagger docs đầy đủ | Watchlist page + global search Cmd+K, add to watchlist từ stock detail |

**Milestone D14:** ✅ AI prediction trên chart · Portfolio CRUD + charts · WebSocket realtime

---

### Week 3 (Day 15–21) — Web3, Alerts, Deploy & Demo

**Goal:** Web3 hoàn chỉnh, Alerts chạy, Dashboard tổng quan, production deploy, demo ready.

| Day | Dev A | Dev B |
|---|---|---|
| D15–16 | Web3: DexScreener proxy `/web3/trending`, Alchemy wallet balance + tx history | Web3 page: RainbowKit connect, token holdings table, read-only badge |
| D15–16 | Alerts: cron check giá 1min, Nodemailer email, WebSocket `alert:triggered` event | Tx history: ↑ send đỏ / ↓ receive xanh, truncated tx hash copy |
| D17–18 | Alert CRUD API, HTML email template, test end-to-end trigger | Trending Memecoins table (public, no login): rank/token/price/24h%/volume |
| D17–18 | Dashboard aggregation endpoint: portfolio + AI signals + alerts + trending | Alerts page: `CreateAlertForm`, `AlertsList` với enable/disable toggle |
| D19 | Production deploy: Render env vars, Supabase prod DB, seed data VNM/VIC/HPG/AAPL/PEPE | Dashboard: 4 stat cards, AI signals panel, trending mini, portfolio sparkline |
| D20 | E2E Playwright: auth, portfolio, alert, Web3 connect, dashboard load | UI polish Qubix style: spacing, contrast, responsive 1440px + 1280px |
| D21 | Bug fixes, performance check, ngrok backup URL ready | Slide deck hoàn chỉnh, rehearse demo ≤ 15 phút |

**Milestone D21:** ✅ Production URL live · Tất cả features demo được · Slide hoàn chỉnh

---

## 7. CI/CD Pipeline

### GitHub Actions Workflows

| Trigger | Pipeline | Steps |
|---|---|---|
| Push any branch | **CI Check** | `npm ci` → ESLint → TypeScript check → Vitest unit tests → Build |
| Push `main` (FE) | **CD Frontend** | CI Check → Vercel production deploy → Playwright E2E smoke → Notify |
| Push `main` (BE) | **CD Backend** | CI Check → Docker build → Render deploy hook → `GET /api/health` check → Notify |
| PR opened | **Review Check** | CI Check → Preview deploy → Auto-comment preview URL on PR |

---

## 8. Testing Strategy

| Type | Tool | Dev A (Backend) | Dev B (Frontend) |
|---|---|---|---|
| **Unit** | Vitest / Jest | Service functions: P&L calc, alert trigger logic, LSTM output parsing | Component render, Zustand store actions, utility functions |
| **Integration** | Supertest / MSW | API routes E2E: `POST /auth/login` → JWT → `GET /portfolios`, WebSocket events | React Query hooks với MSW mock, form submission flows |
| **E2E** | Playwright | — | Auth flow, portfolio add holding, create alert, Web3 connect (mock), dashboard load |
| **Coverage target** | — | ≥ 60% BE routes covered | Critical user journeys 100% |

---

## 9. Coding Standards

### General (both repos)

- **Language:** TypeScript strict mode. Tránh `any`.
- **Commits:** Conventional Commits — `feat:` / `fix:` / `chore:` / `docs:` / `test:`
- **Branches:** `feature/stock-chart` · `bugfix/auth-refresh` · `chore/ci-setup`
- **PR rule:** Tối thiểu 1 reviewer (người kia), squash merge vào `main`
- **Secrets:** Không commit `.env`. Dùng GitHub Secrets.
- **Format:** ESLint + Prettier, auto-format on save (shared VSCode workspace settings)

### Frontend — Dev B

- Component naming: `PascalCase`. File: `kebab-case.tsx`
- Financial numbers: font `Prompt`, `tabular-nums`, fixed `min-w` tránh layout shift
- Colors: CSS variables only. Không hardcode hex. Ví dụ: `text-[var(--color-profit)]`
- State: Server state → React Query. UI state → Zustand. Không `useState` cho data fetching.
- API calls: Tập trung trong `/src/lib/api/`. Không `fetch` thẳng trong component.

### Backend — Dev A

- Controller: Chỉ nhận request, gọi service, trả response. Logic trong service layer.
- Error: `express-async-errors` + global error middleware. Không try/catch rải rác.
- Response format: `{ success: boolean, data: T, message: string, pagination?: {...} }`
- Swagger: Mỗi route phải có `@swagger` JSDoc annotation trước khi merge.
- DB: Sequelize transactions cho multi-table operations.

---

## 10. Risk Matrix

| Risk | Probability | Impact | Early Signal | Mitigation / Fallback |
|---|---|---|---|---|
| 🤖 **LSTM kết quả kém** (MAPE > 20%) | High | High | Test 30-day held-out: MAPE > 15% = warning | **Fallback:** SMA/EMA thay LSTM. UI giữ nguyên. Thêm disclaimer "for reference only". |
| 🚀 **Deploy/infra lỗi lúc demo** | Medium | Critical | Render cold start > 30s, CORS lỗi | **Mitigation:** Deploy staging từ D7. **Fallback:** localhost + ngrok URL backup. |
| ⏱️ **Không kịp 3 tuần** | Medium | High | T1 milestone trượt > 2 ngày | **Cut scope:** Alerts → Web3 → UI Polish. Core: Auth + AI + Portfolio + Deploy. |
| 🌐 **Web3 phức tạp hơn dự kiến** | Low | Medium | wagmi v2 breaking changes, DexScreener CORS | **Fallback:** Mock wallet address. Trending memecoins public API vẫn hoạt động. |

---

## 11. API Contract

> Full spec: `https://velo-api.onrender.com/api/docs` (Swagger UI)

| Method | Endpoint | Description | Auth | Response shape |
|---|---|---|---|---|
| `POST` | `/auth/register` | Đăng ký tài khoản | Public | `{ user, accessToken }` |
| `POST` | `/auth/login` | Đăng nhập, nhận JWT | Public | `{ user, accessToken, refreshToken }` |
| `GET` | `/stocks/search?q=` | Tìm kiếm mã cổ phiếu/token | Public | `{ results[] }` |
| `GET` | `/stocks/:ticker` | Thông tin + giá hiện tại | JWT | `{ ticker, price, change }` |
| `GET` | `/stocks/:ticker/history` | Lịch sử OHLCV | JWT | `{ candles[] }` |
| `POST` | `/predict/:ticker` | AI prediction 7d + 30d (FastAPI) | JWT | `{ signal, confidence, risk, reason, predictions[] }` |
| `GET` | `/portfolios` | Danh sách portfolios | JWT | `{ portfolios[] }` |
| `POST` | `/portfolios/:id/holdings` | Thêm lệnh mua/bán (paper trading) | JWT | `{ holding }` |
| `GET` | `/portfolios/:id/summary` | Tổng quan P&L | JWT | `{ totalValue, pnl, pnlPercent, holdings[] }` |
| `GET` | `/web3/trending` | Trending memecoins (DexScreener) | Public | `{ tokens[] }` |
| `GET` | `/web3/wallet/:address` | Token holdings của ví | JWT | `{ tokens[], totalUSD }` |
| `POST` | `/alerts` | Tạo cảnh báo giá | JWT | `{ alert }` |
| `WS` | `ws://…/subscribe` | Subscribe realtime price | JWT (query) | `{ type, ticker, price, change }` |

---

## 12. Demo Flow Script (15 phút)

| # | Time | Action | Features |
|---|---|---|---|
| 1 | 1 min | Mở `velo-app.vercel.app`, trang Login | Deploy, URL thật |
| 2 | 1 min | Đăng nhập tài khoản seed sẵn | JWT Auth |
| 3 | 2 min | Dashboard: 4 stat cards, AI signals, trending memecoins mini | Dashboard aggregation |
| 4 | 3 min | Stock Detail VNM: chart realtime + dashed AI line + Signal Card (BUY/78%/Medium) | AI Prediction, WebSocket |
| 5 | 2 min | Portfolio: holdings table P&L màu, donut chart | Portfolio management |
| 6 | 2 min | Web3: connect MetaMask, token holdings, trending table | Web3 |
| 7 | 2 min | Alerts: tạo alert VNM > 86,000, show email received | Alert system |
| 8 | 2 min | Cmd+K search "AAPL", add to watchlist, AI signal badge | Search, Watchlist |

---

## 13. Pre-Demo Checklist (D20–21)

### Dev A
- [ ] Production URL accessible, HTTPS valid
- [ ] Seed data: 3 users, 2 portfolios với VNM/VIC/HPG/AAPL holdings
- [ ] AI predict VNM/VIC/AAPL trả kết quả, confidence > 0%
- [ ] WebSocket realtime price update hoạt động
- [ ] Render cold start < 30s
- [ ] CORS configured cho Vercel production domain
- [ ] Email alert gửi được tới Gmail test
- [ ] Backup: localhost + ngrok URL sẵn sàng

### Dev B
- [ ] 5 pages load không có console error
- [ ] MetaMask connect hoạt động Chrome + test wallet
- [ ] Responsive: 1440px + 1280px
- [ ] Qubix style: white cards, dark `#0C0C0F` bg, font Prompt, màu đúng
- [ ] Slide deck hoàn chỉnh: problem → solution → tech → demo → Q&A

### Both
- [ ] Rehearse demo ≤ 15 phút
- [ ] Cả 2 biết chạy demo nếu người kia gặp sự cố

---

## 14. Environment Variables

### `velo-frontend` — `.env.local`

```env
NEXT_PUBLIC_API_URL=https://velo-api.onrender.com
NEXT_PUBLIC_WS_URL=wss://velo-api.onrender.com
NEXT_PUBLIC_ALCHEMY_ID=xxx
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=xxx
```

### `velo-backend` — `.env`

```env
DATABASE_URL=postgresql://...supabase...
REDIS_URL=redis://...upstash...
JWT_SECRET=xxx
JWT_REFRESH_SECRET=xxx
GOOGLE_CLIENT_ID=xxx
GOOGLE_CLIENT_SECRET=xxx
AI_SERVICE_URL=https://velo-ai.onrender.com
SMTP_HOST=smtp.gmail.com
SMTP_USER=xxx
SMTP_PASS=xxx
FRONTEND_URL=https://velo-app.vercel.app
```

---

*Velo Technical & Development Plan v1.0 · Đồ án Lập trình Web 2024 · Nhóm 2 thành viên*
