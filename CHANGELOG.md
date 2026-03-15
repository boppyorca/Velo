# Velo - Changelog

## Overview
Velo is a personal finance dashboard application for tracking stock portfolios, crypto holdings, and price alerts with AI-powered insights.

## Tech Stack
- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Express.js, TypeScript, Prisma ORM, Supabase PostgreSQL
- **Authentication**: NextAuth.js with Credentials + Google OAuth
- **AI Integration**: OpenAI GPT-4

---

## Version History

### v1.0.0 - Initial Release (2026-03-13)

#### Features Implemented

##### Authentication System
- **Credentials Login/Register**: Email + password authentication via JWT tokens
- **Google OAuth Integration**: Social login with Google account
- **Token Management**: Access token + refresh token with automatic refresh
- **Protected Routes**: Middleware for route protection

##### Portfolio Management
- **Create/Read/Update/Delete** portfolios
- **Holdings Tracking**: Track stocks and crypto with quantity, average price
- **Multiple Portfolios**: Support multiple portfolio per user
- **Real-time Updates**: Automatic portfolio value calculation

##### Price Alerts
- **Alert Creation**: Set price alerts (above/below target)
- **Alert Management**: Enable/disable, view triggered alerts
- **Real-time Monitoring**: Check prices and trigger notifications

##### AI Integration
- **Portfolio Analysis**: AI-powered insights on portfolio
- **Investment Recommendations**: AI suggests portfolio improvements
- **Market Analysis**: Analyze market trends

##### Stock & Crypto Data
- **Market Data**: Real-time stock and crypto prices
- **Price History**: Historical price data
- **Multi-Asset Support**: Stocks and cryptocurrencies

#### Project Structure

```
Velo/
├── velo-web/                 # Next.js Frontend
│   ├── app/
│   │   ├── (auth)/          # Auth pages (login, register)
│   │   ├── api/             # API routes
│   │   │   └── auth/        # NextAuth configuration
│   │   └── dashboard/       # Protected dashboard pages
│   ├── components/          # React components
│   │   └── ui/              # shadcn/ui components
│   ├── lib/                 # Utilities
│   │   ├── auth.ts          # Auth utilities
│   │   ├── api-client.ts    # API client
│   │   └── constants.ts     # App constants
│   └── providers/           # React providers
│
├── velo-api/                # Express Backend
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   │   ├── auth.ts      # Auth endpoints
│   │   │   ├── portfolio.ts # Portfolio CRUD
│   │   │   ├── alert.ts     # Alert management
│   │   │   ├── stock.ts     # Stock data
│   │   │   ├── web3.ts     # Crypto data
│   │   │   └── ai.ts       # AI endpoints
│   │   ├── routes/          # Express routes
│   │   ├── middleware/      # Custom middleware
│   │   ├── services/        # Business logic
│   │   ├── lib/             # Database client
│   │   ├── utils/           # Utilities
│   │   └── types/           # TypeScript types
│   └── prisma/
│       └── schema.prisma    # Database schema
│
└── velo-finance-hub/        # (Reserved for future)
```

#### Database Schema

**User**
- id, email, password (nullable for OAuth)
- name, image (avatar)
- provider, providerId (OAuth)
- createdAt, updatedAt

**Portfolio**
- id, userId, name, description
- createdAt, updatedAt

**Holding**
- id, portfolioId, ticker, name
- quantity, avgPrice, type (stock/crypto)
- createdAt, updatedAt

**Alert**
- id, userId, ticker, condition
- targetPrice, enabled, triggered
- triggeredAt, createdAt, updatedAt

---

## Migration Notes

### From Express to ASP.NET Core (Planned)
The backend will be migrated from Express.js to ASP.NET Core Web API to meet academic requirements.

**Migration Plan:**
1. Create new ASP.NET Core Web API project
2. Migrate all endpoints from Express to .NET
3. Keep Next.js frontend unchanged
4. Deploy .NET API alongside Next.js

---

## Getting Started

### Prerequisites
- Node.js 18+
- .NET 8+ (for future backend)
- Supabase account
- OpenAI API key

### Installation

```bash
# Clone and install dependencies
cd velo-web && npm install
cd velo-api && npm install

# Setup environment variables
cp velo-web/.env.example velo-web/.env.local
# Edit .env.local with your credentials

# Run database migrations
cd velo-api && npx prisma db push

# Start development servers
# Terminal 1: Backend
cd velo-api && npm run dev

# Terminal 2: Frontend
cd velo-web && npm run dev
```

### Environment Variables

**velo-web/.env.local**
```env
NEXTAUTH_SECRET=your-secret
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3001
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

**velo-api/.env**
```env
DATABASE_URL=your-supabase-postgres-url
JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-refresh-secret
OPENAI_API_KEY=your-openai-key
```

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login with credentials
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/oauth` - OAuth user sync
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Portfolio
- `GET /api/portfolio` - Get user portfolios
- `POST /api/portfolio` - Create portfolio
- `PUT /api/portfolio/:id` - Update portfolio
- `DELETE /api/portfolio/:id` - Delete portfolio

### Holdings
- `GET /api/portfolio/:id/holdings` - Get holdings
- `POST /api/portfolio/:id/holdings` - Add holding
- `PUT /api/holdings/:id` - Update holding
- `DELETE /api/holdings/:id` - Delete holding

### Alerts
- `GET /api/alerts` - Get user alerts
- `POST /api/alerts` - Create alert
- `PUT /api/alerts/:id` - Update alert
- `DELETE /api/alerts/:id` - Delete alert

### Market Data
- `GET /api/stock/:ticker` - Get stock price
- `GET /api/stock/:ticker/history` - Get price history
- `GET /api/web3/price/:symbol` - Get crypto price

### AI
- `POST /api/ai/analyze` - Analyze portfolio
- `POST /api/ai/recommend` - Get recommendations
- `POST /api/ai/chat` - Chat with AI

---

## Future Enhancements

- [ ] Migration to ASP.NET Core backend
- [ ] Mobile app (React Native)
- [ ] Real-time notifications
- [ ] Portfolio performance charts
- [ ] Paper trading simulation
- [ ] Multi-language support

---

## License

MIT License
