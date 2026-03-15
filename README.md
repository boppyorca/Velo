# Velo - Personal Finance Dashboard

A personal finance dashboard for tracking stock portfolios, crypto holdings, and price alerts with AI-powered insights.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Express.js, TypeScript, Prisma ORM, Supabase PostgreSQL
- **Authentication**: NextAuth.js with Credentials + Google OAuth
- **AI Integration**: OpenAI GPT-4

## Features

- 📊 Portfolio Management - Track stocks and crypto holdings
- 🔔 Price Alerts - Get notified when prices hit your targets
- 🤖 AI Insights - AI-powered portfolio analysis and recommendations
- 🔐 Secure Authentication - Email/password + Google OAuth
- 📈 Real-time Data - Live stock and crypto prices

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase account
- OpenAI API key (for AI features)

### Installation

```bash
# Install frontend dependencies
cd velo-web && npm install

# Install backend dependencies
cd velo-api && npm install

# Setup environment variables
cp velo-web/.env.example velo-web/.env.local

# Run database migrations
cd velo-api && npx prisma db push

# Start development servers
cd velo-api && npm run dev  # Backend on :3001
cd velo-web && npm run dev  # Frontend on :3000
```

## Project Structure

```
Velo/
├── velo-web/          # Next.js Frontend
├── velo-api/          # Express Backend
├── velo-ai/           # AI Service (Python)
└── velo-finance-hub/ # Future expansion
```

## License

MIT
