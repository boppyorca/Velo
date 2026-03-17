# Velo Project Review & Implementation Plan

## 1. So sánh Tech Stack

| Component | TDD Document | Current Project (CHANGELOG) | Final Decision |
|-----------|--------------|----------------------------|----------------|
| **Backend** | ASP.NET Core (C#) | Express.js (Node/TypeScript) | ✅ **ASP.NET Core** |
| **Frontend** | React/Next.js | Next.js 14 | ✅ Giữ nguyên |
| **Database** | PostgreSQL + EF Core | PostgreSQL + Prisma (Supabase) | ✅ **Prisma + Supabase** |
| **AI Service** | FastAPI (Python) + LSTM | OpenAI GPT-4 API | ✅ FastAPI + LSTM |
| **Auth** | ASP.NET Core Identity + JWT | NextAuth.js + JWT | ✅ JWT (custom/NextAuth) |
| **Real-time** | SignalR | ❌ Chưa có | ✅ SignalR |
| **Web3** | wagmi/ethers.js + Alchemy | Basic crypto data | ✅ Cần thêm |
| **Cache** | Redis | ❌ Chưa có | ✅ Redis |

---

## 2. Tech Stack Chính Thức

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        FINAL TECH STACK                                   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐          │
│  │   Frontend   │     │  Backend API │     │  AI Service  │          │
│  │  Next.js 14  │────▶│ ASP.NET Core │────▶│  FastAPI     │          │
│  │  + shadcn/ui │     │    (C#)      │     │  (Python)    │          │
│  └──────────────┘     └──────────────┘     └──────────────┘          │
│         │                    │                     │                   │
│         │                    │                     │                   │
│         ▼                    ▼                     ▼                   │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐        │
│  │   NextAuth   │     │  PostgreSQL  │     │    Redis     │        │
│  │   (JWT)      │     │  (Supabase)  │     │   (Cache)    │        │
│  └──────────────┘     │  + Prisma    │     └──────────────┘        │
│                       └──────────────┘                                 │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                        Web3 Layer                                │   │
│  │            wagmi + ethers.js + Alchemy RPC                     │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Implementation Plan

### Phase 1: ASP.NET Core Backend với Prisma

```
Week 1-2: ASP.NET Core Setup
├── 1.1 Create ASP.NET Core Web API project
├── 1.2 Setup Prisma.Client in .NET (NuGet: Prisma.Client)
├── 1.3 Create Entities (User, Portfolio, Holding, Alert)
├── 1.4 Setup JWT Authentication
└── 1.5 Create Auth Controller

Week 3: Portfolio & Holdings
├── 2.1 Portfolio CRUD Controller
├── 2.2 Holdings CRUD Controller
├── 2.3 Portfolio value calculation
└── 2.4 Unit tests

Week 4: Alerts & Market Data
├── 3.1 Alerts Controller
├── 3.2 Stock data integration (vnstock/yfinance)
└── 3.3 Crypto price API
```

### Phase 2: Frontend Integration

```
Week 5: Connect Next.js to .NET API
├── 4.1 Update API client
├── 4.2 Update auth flow
├── 4.3 Portfolio pages
└── 4.4 Alert pages
```

### Phase 3: Advanced Features

```
Week 6-7: Web3 + AI + SignalR
├── 5.1 Wallet connection (wagmi)
├── 5.2 FastAPI AI service (LSTM)
├── 5.3 SignalR real-time
└── 5.4 Redis caching

Week 8: Deployment
├── 6.1 Docker Compose
├── 6.2 CI/CD Pipeline
└── 6.3 Railway + Vercel
```

---

## 4. Database Schema (Prisma - Giữ nguyên)

```prisma
model User {
  id         String    @id @default(uuid())
  email      String    @unique
  password   String?
  name       String?
  image      String?
  provider   String?
  providerId String?
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt

  portfolios Portfolio[]
  alerts     Alert[]
}

model Portfolio {
  id          String   @id @default(uuid())
  userId      String
  name        String
  description String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user     User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  holdings Holding[]
}

model Holding {
  id          String   @id @default(uuid())
  portfolioId String
  ticker      String
  name        String
  quantity    Decimal  @db.Decimal(15, 4)
  avgPrice    Decimal  @db.Decimal(15, 4)
  type        String   // 'stock' | 'crypto'
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  portfolio Portfolio @relation(fields: [portfolioId], references: [id], onDelete: Cascade)
}

model Alert {
  id          String    @id @default(uuid())
  userId      String
  ticker      String
  condition   String    // 'above' | 'below'
  targetPrice Decimal   @db.Decimal(15, 4)
  enabled     Boolean   @default(true)
  triggered   Boolean   @default(false)
  triggeredAt DateTime?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

---

## 5. Next Steps

1. **Tiếp tục tạo ASP.NET Core project** với Prisma
2. **Migrate entities** từ Express → ASP.NET Core
3. **Setup JWT** authentication
4. **Implement APIs**: Auth, Portfolio, Holdings, Alerts
5. **Update frontend** để kết nối với .NET API
6. **Add FastAPI** cho AI predictions
7. **Deploy**

---

*Document updated: 2026-03-17*
*Tech Stack: ASP.NET Core + Prisma + Supabase + Next.js + FastAPI*
