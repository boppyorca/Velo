# Velo Project - Technical Documentation

## Project Overview

Velo is a comprehensive fintech platform consisting of multiple backend services and frontend applications:

| Project | Tech Stack | Port | Purpose |
|---------|------------|------|---------|
| velo-ai | Python FastAPI | 8000 | AI Stock Prediction |
| velo-api | Node.js Express | 3001 | Stock, Portfolio, Web3 Business Logic |
| velo-api-dotnet | C# ASP.NET | 5000 | Authentication and Data Management |
| velo-web | Next.js 14 | 3000 | Main Frontend Application |
| velo-finance-hub | React + Vite | 5173 | Alternative Frontend |

---

# 1. velo-ai (Python FastAPI)

## 1.1 Tech Stack

**Core Framework**: fastapi==0.115.0, uvicorn[standard]==0.32.0  
**Data/ML**: numpy, pandas, scikit-learn, tensorflow, torch  
**Time Series**: prophet  
**Data Providers**: alpha_vantage==3.0.0, yfinance==0.2.42  
**Validation**: pydantic==2.9.2  

## 1.2 Module Structure

```
velo-ai/src/
├── main.py                         # FastAPI Entry Point
├── models/
│   ├── lstm_predictor.py           # ML Prediction Models
│   └── schemas.py                  # Pydantic Models
├── services/
│   ├── stock_data.py               # Stock Data Service
│   └── technical_indicators.py     # Technical Indicators Calculation
└── routes/
    ├── prediction.py               # Prediction Endpoints
    ├── analysis.py                 # Analysis Endpoints
    ├── model.py                   # Model Training Endpoints
    ├── health.py                  # Health Check
    └── __init__.py
```

## 1.3 Imports & Exports

### main.py

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

from src.routes import prediction, health, model, analysis

# Exports: FastAPI app instance
```

### models/lstm_predictor.py

```python
import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler
from tensorflow.keras.models import Sequential, load_model
from tensorflow.keras.layers import LSTM, GRU, Dense, Dropout
import joblib
import os

# Classes:
# - LSTMPredictor
# - GRUPredictor
# - EnsemblePredictor
# - ProphetPredictor
# - get_predictor(model_type: str, lookback: int) -> BasePredictor

# Exports:
# - LSTMPredictor
# - GRUPredictor
# - EnsemblePredictor
# - ProphetPredictor
# - get_predictor
```

### models/schemas.py

```python
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

# Classes:
# - PredictionRequest
# - PredictionResponse
# - ModelInfo
```

### services/stock_data.py

```python
import os
import pandas as pd
import numpy as np
from typing import Optional, Dict, Any
from datetime import datetime, timedelta
import time
from alpha_vantage.foreignexchange import ForeignExchange
from alpha_vantage.cryptocurrencies import CryptoCurrencies
import logging

# Classes:
# - AlphaVantageData
# - StockDataProvider

# Functions:
# - get_data_provider() -> StockDataProvider

# Methods in AlphaVantageData:
# - __init__(self, api_key: Optional[str] = None)
# - _get_cached(self, key: str) -> Optional[pd.DataFrame]
# - _set_cache(self, key: str, df: pd.DataFrame)
# - get_daily(self, symbol: str, output_size: str = 'compact') -> pd.DataFrame
# - get_intraday(self, symbol: str, interval: str = '5min', output_size: str = 'compact') -> pd.DataFrame
# - get_technical_indicators(self, symbol: str, indicator: str = 'SMA', period: int = 20) -> pd.DataFrame
# - get_quote(self, symbol: str) -> Dict[str, Any]
# - get_crypto_daily(self, symbol: str, market: str = 'USD') -> pd.DataFrame
# - search_symbol(self, keyword: str) -> list

# Methods in StockDataProvider:
# - __init__(self, prefer_provider: str = 'alpha_vantage')
# - get_stock_data(self, symbol: str, period: str = '1y') -> pd.DataFrame
# - get_realtime_quote(self, symbol: str) -> Dict[str, Any]
# - search_stocks(self, keyword: str) -> list
# - _generate_mock_data(self, symbol: str, period: str) -> pd.DataFrame
```

### services/technical_indicators.py

```python
import pandas as pd
import numpy as np
import yfinance as yf
from typing import Dict, List, Tuple, Optional

# Classes:
# - TechnicalIndicators

# Static Methods in TechnicalIndicators:
# - fetch_stock_data(ticker: str, period: str = "2y") -> pd.DataFrame
# - calculate_indicators(df: pd.DataFrame) -> pd.DataFrame
# - get_features(df: pd.DataFrame) -> np.ndarray

# Basic Indicators (30+ methods):
# - calculate_sma(series: pd.Series, period: int) -> pd.Series
# - calculate_ema(series: pd.Series, period: int) -> pd.Series
# - calculate_rsi(series: pd.Series, period: int = 14) -> pd.Series
# - calculate_macd(series: pd.Series, fast: int = 12, slow: int = 26, signal: int = 9) -> Tuple[pd.Series, pd.Series, pd.Series]
# - calculate_bollinger_bands(series: pd.Series, period: int = 20, std_dev: float = 2.0) -> Tuple[pd.Series, pd.Series, pd.Series]
# - calculate_stochastic(high: pd.Series, low: pd.Series, close: pd.Series, k_period: int = 14, d_period: int = 3) -> Tuple[pd.Series, pd.Series]
# - calculate_adx(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 14) -> pd.Series
# - calculate_atr(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 14) -> pd.Series
# - calculate_obv(close: pd.Series, volume: pd.Series) -> pd.Series
# - calculate_cci(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 20) -> pd.Series
# - calculate_williams_r(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 14) -> pd.Series
# - calculate_roc(close: pd.Series, period: int = 12) -> pd.Series
# - calculate_momentum(close: pd.Series, period: int = 10) -> pd.Series

# Advanced Indicators:
# - calculate_ichimoku(high: pd.Series, low: pd.Series, close: pd.Series) -> Dict[str, pd.Series]
# - calculate_fibonacci_retracement(high: pd.Series, low: pd.Series, close: pd.Series) -> Dict[str, float]
# - calculate_pivot_points(high: float, low: float, close: float) -> Dict[str, float]
# - calculate_vwap(high: pd.Series, low: pd.Series, close: pd.Series, volume: pd.Series) -> pd.Series
# - calculate_keltner_channels(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 20, multiplier: float = 2.0) -> Tuple[pd.Series, pd.Series, pd.Series]
# - calculate_donchian_channels(high: pd.Series, low: pd.Series, period: int = 20) -> Tuple[pd.Series, pd.Series, pd.Series]
# - calculate_aroon(high: pd.Series, low: pd.Series, period: int = 25) -> Tuple[pd.Series, pd.Series, pd.Series]
# - calculate_mfi(high: pd.Series, low: pd.Series, close: pd.Series, volume: pd.Series, period: int = 14) -> pd.Series
# - calculate_trix(close: pd.Series, period: int = 15) -> pd.Series
# - calculate_ultimate_oscillator(high: pd.Series, low: pd.Series, close: pd.Series) -> pd.Series
# - calculate_chaikin_oscillator(high: pd.Series, low: pd.Series, close: pd.Series, volume: pd.Series) -> pd.Series
# - calculate_force_index(close: pd.Series, volume: pd.Series, period: int = 13) -> pd.Series
# - calculate_elder_ray(close: pd.Series, high: pd.Series, low: pd.Series, period: int = 13) -> Tuple[pd.Series, pd.Series]
# - generate_signals(df: pd.DataFrame) -> Dict[str, Any]
```

### routes/prediction.py

```python
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta
import numpy as np
import os
import pandas as pd

from src.models.schemas import PredictionRequest, PredictionResponse, ModelInfo
from src.models.lstm_predictor import get_predictor, LSTMPredictor, GRUPredictor, EnsemblePredictor
from src.services.technical_indicators import TechnicalIndicators

# Router: prediction
# Endpoints:
# - POST /predict
# - GET /indicators/{ticker}
# - GET /history/{ticker}
# - POST /batch
```

### routes/analysis.py

```python
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime
import os
import numpy as np
import pandas as pd

# Router: analysis
# Endpoints:
# - POST /analyze
# - GET /signals/{ticker}
# - GET /fibonacci/{ticker}
# - GET /pivot/{ticker}
```

### routes/model.py

```python
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime
import os

# Router: model
# Endpoints:
# - GET /info
# - GET /list
# - POST /train
# - DELETE /{ticker}
```

### routes/health.py

```python
from fastapi import APIRouter

# Router: health
# Endpoints:
# - GET /
# - GET /health
```

## 1.4 Class Hierarchy

```
BasePredictor (Abstract)
├── LSTMPredictor
├── GRUPredictor
├── EnsemblePredictor
└── ProphetPredictor
```

## 1.5 Function Call Graph

### get_predictor(model_type, lookback)
```
get_predictor
├── if model_type == 'lstm' -> LSTMPredictor
├── elif model_type == 'gru' -> GRUPredictor
├── elif model_type == 'ensemble' -> EnsemblePredictor
└── elif model_type == 'prophet' -> ProphetPredictor
```

### predict_stock (FastAPI endpoint)
```
predict_stock
├── TechnicalIndicators.fetch_stock_data()
├── TechnicalIndicators.calculate_indicators()
├── TechnicalIndicators.get_features()
├── get_predictor()
├── predictor.fit() / predictor.predict_future()
└── Returns: PredictionResponse
```

### analyze_stock (FastAPI endpoint)
```
analyze_stock
├── TechnicalIndicators.fetch_stock_data()
├── TechnicalIndicators.calculate_indicators()
├── TechnicalIndicators.generate_signals()
├── TechnicalIndicators.calculate_fibonacci_retracement()
├── TechnicalIndicators.calculate_pivot_points()
└── Returns: AnalysisResponse
```

## 1.6 Module Classification

### Core (AI/ML)
- models/lstm_predictor.py - Machine Learning Models
- models/schemas.py - Data Validation

### Services (Data Layer)
- services/stock_data.py - Data Provider (Alpha Vantage, yfinance)
- services/technical_indicators.py - Technical Analysis

### API (Routes)
- routes/prediction.py - Prediction Endpoints
- routes/analysis.py - Analysis Endpoints
- routes/model.py - Model Management
- routes/health.py - Health Check

---

# 2. velo-api (Node.js Express)

## 2.1 Tech Stack

**Framework**: express  
**Database**: Prisma ORM, PostgreSQL  
**Authentication**: jsonwebtoken, bcryptjs  
**Validation**: zod  
**Documentation**: swagger-jsdoc, swagger-ui-express  

## 2.2 Module Structure

```
velo-api/src/
├── index.ts                       # Express Entry Point
├── middleware/
│   ├── auth.ts                  # JWT Authentication
│   ├── errorHandler.ts          # Error Handling
│   └── validate.ts              # Validation
├── controllers/
│   ├── auth.ts                 # Authentication Controller
│   ├── stock.ts                # Stock Controller
│   ├── portfolio.ts            # Portfolio Controller
│   ├── alert.ts                # Alert Controller
│   └── web3.ts                # Web3 Controller
├── routes/
│   ├── auth.ts
│   ├── stock.ts
│   ├── portfolio.ts
│   ├── alert.ts
│   ├── web3.ts
│   └── ai.ts
├── services/
│   ├── aiService.ts            # AI Service
│   └── database.ts            # Database Service
├── lib/
│   └── prisma.ts              # Prisma Client
├── types/
│   └── index.ts               # TypeScript Types
└── utils/
    └── auth.ts                # Auth Utilities
```

## 2.3 Imports & Exports

### index.ts

```typescript
import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import authRoutes from './routes/auth';
import stockRoutes from './routes/stock';
import portfolioRoutes from './routes/portfolio';
import alertRoutes from './routes/alert';
import web3Routes from './routes/web3';
import aiRoutes from './routes/ai';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

const app: Application = express();

// Exports: app (Express Application)
```

### middleware/auth.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => { ... };
export const optionalAuth = (req: AuthRequest, res: Response, next: NextFunction) => { ... };

// Exports:
// - authenticate
// - optionalAuth
// - AuthRequest (interface)
// - JWT_SECRET
```

### middleware/errorHandler.ts

```typescript
import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => { ... };

// Exports:
// - errorHandler
```

### middleware/validate.ts

```typescript
import { z } from 'zod';

export const validate = (schema: z.ZodSchema) => (req: Request, res: Response, next: NextFunction) => { ... };

// Exports:
// - validate
```

### controllers/auth.ts

```typescript
import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

export const register = async (req: Request, res: Response) => { ... };
export const login = async (req: Request, res: Response) => { ... };
export const getMe = async (req: Request, res: Response) => { ... };
export const refreshToken = async (req: Request, res: Response) => { ... };

// Exports:
// - register
// - login
// - getMe
// - refreshToken
```

### controllers/stock.ts

```typescript
import { Request, Response } from 'express';
import { fetchStockData, searchStocks } from '../services/stockService';

export const getStock = async (req: Request, res: Response) => { ... };
export const getStockHistory = async (req: Request, res: Response) => { ... };
export const searchStock = async (req: Request, res: Response) => { ... };

// Exports:
// - getStock
// - getStockHistory
// - searchStock
```

### controllers/portfolio.ts

```typescript
import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getPortfolios = async (req: Request, res: Response) => { ... };
export const getPortfolio = async (req: Request, res: Response) => { ... };
export const createPortfolio = async (req: Request, res: Response) => { ... };
export const updatePortfolio = async (req: Request, res: Response) => { ... };
export const deletePortfolio = async (req: Request, res: Response) => { ... };
export const getHoldings = async (req: Request, res: Response) => { ... };
export const addHolding = async (req: Request, res: Response) => { ... };
export const updateHolding = async (req: Request, res: Response) => { ... };
export const deleteHolding = async (req: Request, res: Response) => { ... };

// Exports:
// - getPortfolios
// - getPortfolio
// - createPortfolio
// - updatePortfolio
// - deletePortfolio
// - getHoldings
// - addHolding
// - updateHolding
// - deleteHolding
```

### controllers/alert.ts

```typescript
import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAlerts = async (req: Request, res: Response) => { ... };
export const createAlert = async (req: Request, res: Response) => { ... };
export const updateAlert = async (req: Request, res: Response) => { ... };
export const deleteAlert = async (req: Request, res: Response) => { ... };

// Exports:
// - getAlerts
// - createAlert
// - updateAlert
// - deleteAlert
```

### controllers/web3.ts

```typescript
import { Request, Response } from 'express';

export const getWalletBalance = async (req: Request, res: Response) => { ... };
export const getNFTs = async (req: Request, res: Response) => { ... };
export const getTransactions = async (req: Request, res: Response) => { ... };

// Exports:
// - getWalletBalance
// - getNFTs
// - getTransactions
```

### services/aiService.ts

```typescript
import axios from 'axios';

const VELO_AI_URL = process.env.VELO_AI_URL || 'http://localhost:8000';

export const predictStock = async (ticker: string, days: number, modelType: string) => { ... };
export const analyzeStock = async (ticker: string, days: number) => { ... };
export const getTechnicalIndicators = async (ticker: string) => { ... };

// Exports:
// - predictStock
// - analyzeStock
// - getTechnicalIndicators
```

### services/database.ts

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default prisma;

// Exports:
// - prisma (default)
```

### lib/prisma.ts

```typescript
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Exports:
// - prisma
```

### types/index.ts

```typescript
export interface User {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  provider: string | null;
  providerId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Portfolio {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Holding {
  id: string;
  portfolioId: string;
  ticker: string;
  name: string;
  quantity: number;
  avgPrice: number;
  type: 'stock' | 'crypto';
}

export interface Alert {
  id: string;
  userId: string;
  ticker: string;
  condition: 'above' | 'below';
  targetPrice: number;
  enabled: boolean;
  triggered: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
```

### utils/auth.ts

```typescript
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

export const generateAccessToken = (userId: string, email: string): string => { ... };
export const generateRefreshToken = (userId: string): string => { ... };
export const hashPassword = async (password: string): Promise<string> => { ... };
export const comparePassword = async (password: string, hash: string): Promise<boolean> => { ... };
export const verifyToken = (token: string): { userId: string; email: string } => { ... };

// Exports:
// - generateAccessToken
// - generateRefreshToken
// - hashPassword
// - comparePassword
// - verifyToken
```

## 2.4 Routes

### auth.ts
```typescript
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET /api/auth/me
POST /api/auth/refresh
```

### stock.ts
```typescript
GET /api/stocks/search
GET /api/stocks/:ticker
GET /api/stocks/:ticker/history
```

### portfolio.ts
```typescript
GET /api/portfolios
POST /api/portfolios
GET /api/portfolios/:id
PUT /api/portfolios/:id
DELETE /api/portfolios/:id
GET /api/portfolios/:id/holdings
POST /api/portfolios/:id/holdings
PUT /api/portfolios/:id/holdings/:holdingId
DELETE /api/portfolios/:id/holdings/:holdingId
```

### alert.ts
```typescript
GET /api/alerts
POST /api/alerts
GET /api/alerts/:id
PUT /api/alerts/:id
DELETE /api/alerts/:id
```

### web3.ts
```typescript
GET /api/web3/balance/:address
GET /api/web3/nfts/:address
GET /api/web3/transactions/:address
```

### ai.ts
```typescript
POST /api/ai/predict
POST /api/ai/analyze
GET /api/ai/indicators/:ticker
```

## 2.5 Module Classification

### Middleware
- middleware/auth.ts - JWT Authentication
- middleware/errorHandler.ts - Error Handling
- middleware/validate.ts - Zod Validation

### Controllers (Business Logic)
- controllers/auth.ts - Authentication
- controllers/stock.ts - Stock Data
- controllers/portfolio.ts - Portfolio Management
- controllers/alert.ts - Alert Management
- controllers/web3.ts - Web3 Integration

### Services
- services/aiService.ts - AI Integration
- services/database.ts - Database Access

### Utilities
- utils/auth.ts - Authentication Helpers

---

# 3. velo-api-dotnet (C# ASP.NET)

## 3.1 Tech Stack

**Framework**: ASP.NET Core 10.0  
**Database**: Npgsql.EntityFrameworkCore.PostgreSQL  
**Authentication**: JWT Bearer  

## 3.2 Module Structure

```
velo-api-dotnet/
├── Program.cs                     # Application Entry Point
├── Controllers/
│   ├── AuthController.cs         # Authentication Controller
│   ├── PortfolioController.cs    # Portfolio Controller
│   ├── HoldingsController.cs    # Holdings Controller
│   └── AlertsController.cs      # Alerts Controller
├── Models/
│   ├── User.cs                  # User Entity
│   ├── Portfolio.cs             # Portfolio Entity
│   ├── Holding.cs               # Holding Entity
│   └── Alert.cs                 # Alert Entity
├── Data/
│   └── VeloDbContext.cs         # EF Core DbContext
├── DTOs/
│   ├── AuthDtos.cs              # Authentication DTOs
│   ├── PortfolioDtos.cs         # Portfolio DTOs
│   └── AlertDtos.cs             # Alert DTOs
└── Services/
    └── JwtService.cs            # JWT Service
```

## 3.3 Classes & Inheritance

### Models

```csharp
// User Entity
public class User
{
    public Guid Id { get; set; }
    public string Email { get; set; }
    public string Password { get; set; }
    public string Name { get; set; }
    public string Image { get; set; }
    public string Provider { get; set; }
    public string ProviderId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    
    public ICollection<Portfolio> Portfolios { get; set; }
    public ICollection<Alert> Alerts { get; set; }
}

// Portfolio Entity
public class Portfolio
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Name { get; set; }
    public string Description { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    
    public User User { get; set; }
    public ICollection<Holding> Holdings { get; set; }
}

// Holding Entity
public class Holding
{
    public Guid Id { get; set; }
    public Guid PortfolioId { get; set; }
    public string Ticker { get; set; }
    public string Name { get; set; }
    public decimal Quantity { get; set; }
    public decimal AvgPrice { get; set; }
    public string Type { get; set; }
    
    public Portfolio Portfolio { get; set; }
}

// Alert Entity
public class Alert
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Ticker { get; set; }
    public string Condition { get; set; }
    public decimal TargetPrice { get; set; }
    public bool Enabled { get; set; }
    public bool Triggered { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    
    public User User { get; set; }
}
```

### Data/VeloDbContext.cs

```csharp
public class VeloDbContext : DbContext
{
    public VeloDbContext(DbContextOptions<VeloDbContext> options) : base(options) { }
    
    public DbSet<User> Users { get; set; }
    public DbSet<Portfolio> Portfolios { get; set; }
    public DbSet<Holding> Holdings { get; set; }
    public DbSet<Alert> Alerts { get; set; }
    
    protected override void OnModelCreating(ModelBuilder modelBuilder) { ... }
}
```

### Services/JwtService.cs

```csharp
public class JwtService
{
    public string GenerateToken(User user) { ... }
    public User ValidateToken(string token) { ... }
}
```

### Controllers

```csharp
// AuthController
[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponseDto>> Register(RegisterDto registerDto) { ... }
    
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponseDto>> Login(LoginDto loginDto) { ... }
}

// PortfolioController
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PortfolioController : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<PortfolioDto>>> GetPortfolios() { ... }
    
    [HttpGet("{id}")]
    public async Task<ActionResult<PortfolioDto>> GetPortfolio(Guid id) { ... }
    
    [HttpPost]
    public async Task<ActionResult<PortfolioDto>> CreatePortfolio(CreatePortfolioDto dto) { ... }
    
    [HttpPut("{id}")]
    public async Task<ActionResult<PortfolioDto>> UpdatePortfolio(Guid id, UpdatePortfolioDto dto) { ... }
    
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeletePortfolio(Guid id) { ... }
}

// HoldingsController
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class HoldingsController : ControllerBase
{
    [HttpGet("{portfolioId}")]
    public async Task<ActionResult<IEnumerable<HoldingDto>>> GetHoldings(Guid portfolioId) { ... }
    
    [HttpPost("{portfolioId}")]
    public async Task<ActionResult<HoldingDto>> AddHolding(Guid portfolioId, CreateHoldingDto dto) { ... }
    
    [HttpPut("{id}")]
    public async Task<ActionResult<HoldingDto>> UpdateHolding(Guid id, UpdateHoldingDto dto) { ... }
    
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteHolding(Guid id) { ... }
}

// AlertsController
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AlertsController : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<AlertDto>>> GetAlerts() { ... }
    
    [HttpGet("{id}")]
    public async Task<ActionResult<AlertDto>> GetAlert(Guid id) { ... }
    
    [HttpPost]
    public async Task<ActionResult<AlertDto>> CreateAlert(CreateAlertDto dto) { ... }
    
    [HttpPut("{id}")]
    public async Task<ActionResult<AlertDto>> UpdateAlert(Guid id, UpdateAlertDto dto) { ... }
    
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteAlert(Guid id) { ... }
}
```

## 3.4 Module Classification

### Models (Entities)
- Models/User.cs
- Models/Portfolio.cs
- Models/Holding.cs
- Models/Alert.cs

### Data Layer
- Data/VeloDbContext.cs - Entity Framework Core Context

### Services
- Services/JwtService.cs - JWT Token Generation/Validation

### Controllers (API)
- Controllers/AuthController.cs - Authentication Endpoints
- Controllers/PortfolioController.cs - Portfolio CRUD
- Controllers/HoldingsController.cs - Holdings CRUD
- Controllers/AlertsController.cs - Alerts CRUD

### DTOs
- DTOs/AuthDtos.cs
- DTOs/PortfolioDtos.cs
- DTOs/AlertDtos.cs

---

# 4. velo-web (Next.js 14)

## 4.1 Tech Stack

**Framework**: Next.js 14.2.15, React 18.3.1  
**UI Components**: @radix-ui/* (30+ components)  
**Styling**: Tailwind CSS 3.4.1  
**State Management**: Zustand, TanStack Query v5  
**Forms**: React Hook Form, Zod  
**Authentication**: NextAuth.js  
**Charts**: Recharts  

## 4.2 Module Structure

```
velo-web/
├── app/
│   ├── layout.tsx                    # Root Layout
│   ├── page.tsx                      # Home Page
│   ├── (auth)/                      # Auth Route Group
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── register/
│   │       └── page.tsx
│   ├── (dashboard)/                 # Dashboard Route Group
│   │   ├── layout.tsx
│   │   ├── page.tsx                 # Dashboard Home
│   │   ├── portfolio/
│   │   │   └── page.tsx
│   │   ├── stock/
│   │   │   └── [ticker]/
│   │   │       └── page.tsx
│   │   ├── alerts/
│   │   │   └── page.tsx
│   │   └── web3/
│   │       └── page.tsx
│   └── api/
│       └── auth/
│           └── [...nextauth]/
│               └── route.ts
├── components/
│   ├── auth/
│   │   ├── login-form.tsx
│   │   └── register-form.tsx
│   ├── layout/
│   │   ├── header.tsx
│   │   ├── sidebar.tsx
│   │   └── footer.tsx
│   ├── charts/
│   │   └── StockChart.tsx
│   └── ui/                          # shadcn/ui Components
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       ├── dialog.tsx
│       ├── dropdown-menu.tsx
│       └── ... (30+ more)
├── lib/
│   ├── api-client.ts                # API Client
│   ├── auth.ts                      # Auth Utilities
│   ├── utils.ts                     # General Utilities
│   ├── constants.ts                  # Constants
│   └── query-client.ts              # Query Client
├── hooks/
│   ├── use-debounce.ts
│   ├── use-local-storage.ts
│   ├── use-mobile.tsx
│   └── use-toast.ts
├── store/
│   └── index.ts                     # Zustand Store
├── providers/
│   ├── auth-provider.tsx
│   └── query-provider.tsx
├── middleware.ts
├── tailwind.config.ts
└── next.config.js
```

## 4.3 Imports & Exports

### lib/api-client.ts

```typescript
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Types:
interface ApiResponse<T> { success: boolean; data?: T; error?: string; }
interface AuthUser { id: string; email: string; name: string; }
interface AuthResponse { user: AuthUser; accessToken: string; refreshToken: string; }
interface Portfolio { id: string; name: string; description: string; holdings: Holding[]; }
interface Holding { id: string; ticker: string; name: string; quantity: number; avgPrice: number; }
interface Alert { id: string; ticker: string; condition: string; targetPrice: number; }

// API Client Methods:
const authApi = {
  login: (email: string, password: string) => Promise<AuthResponse>,
  register: (email: string, password: string, name: string) => Promise<AuthResponse>,
  logout: () => Promise<void>,
  me: () => Promise<AuthUser>,
  refresh: (refreshToken: string) => Promise<AuthResponse>,
};

const portfolioApi = {
  list: () => Promise<Portfolio[]>,
  get: (id: string) => Promise<Portfolio>,
  create: (name: string, description?: string) => Promise<Portfolio>,
  update: (id: string, data: Partial<Portfolio>) => Promise<Portfolio>,
  delete: (id: string) => Promise<void>,
};

const holdingsApi = {
  list: (portfolioId: string) => Promise<Holding[]>,
  create: (portfolioId: string, data: Partial<Holding>) => Promise<Holding>,
  update: (id: string, data: Partial<Holding>) => Promise<Holding>,
  delete: (id: string) => Promise<void>,
};

const alertsApi = {
  list: () => Promise<Alert[]>,
  get: (id: string) => Promise<Alert>,
  create: (data: Partial<Alert>) => Promise<Alert>,
  update: (id: string, data: Partial<Alert>) => Promise<Alert>,
  delete: (id: string) => Promise<void>,
};

// Exports: authApi, portfolioApi, holdingsApi, alertsApi
```

### lib/auth.ts

```typescript
import { signIn, signOut, getSession } from 'next-auth/react';

export const login = async (email: string, password: string) => { ... };
export const logout = async () => { ... };
export const getUserSession = async () => { ... };

// Exports: login, logout, getUserSession
```

### lib/utils.ts

```typescript
export function cn(...classes: (string | undefined | null | false)[]): string { ... }
export function formatCurrency(value: number, currency?: string): string { ... }
export function formatNumber(value: number): string { ... }
export function formatDate(date: Date | string): string { ... }
export function formatPercent(value: number): string { ... }

// Exports: cn, formatCurrency, formatNumber, formatDate, formatPercent
```

### store/index.ts

```typescript
import { create } from 'zustand';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  logout: () => set({ user: null, isAuthenticated: false }),
}));

interface PortfolioState {
  portfolios: Portfolio[];
  selectedPortfolio: Portfolio | null;
  setPortfolios: (portfolios: Portfolio[]) => void;
  setSelectedPortfolio: (portfolio: Portfolio | null) => void;
}

export const usePortfolioStore = create<PortfolioState>((set) => ({
  portfolios: [],
  selectedPortfolio: null,
  setPortfolios: (portfolios) => set({ portfolios }),
  setSelectedPortfolio: (portfolio) => set({ selectedPortfolio: portfolio }),
}));

// Exports: useAuthStore, usePortfolioStore
```

### components/auth/login-form.tsx

```typescript
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginForm() { ... }

// Exports: LoginForm
```

### components/charts/StockChart.tsx

```typescript
'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface StockChartProps {
  data: { date: string; price: number }[];
}

export function StockChart({ data }: StockChartProps) { ... }

// Exports: StockChart
```

## 4.4 Routes

| Path | File | Component |
|------|------|-----------|
| / | app/page.tsx | HomePage |
| /login | app/(auth)/login/page.tsx | LoginForm |
| /register | app/(auth)/register/page.tsx | RegisterForm |
| /dashboard | app/(dashboard)/page.tsx | Dashboard |
| /dashboard/portfolio | app/(dashboard)/portfolio/page.tsx | PortfolioPage |
| /dashboard/stock/:ticker | app/(dashboard)/stock/[ticker]/page.tsx | StockDetailPage |
| /dashboard/alerts | app/(dashboard)/alerts/page.tsx | AlertsPage |
| /dashboard/web3 | app/(dashboard)/web3/page.tsx | Web3Page |

## 4.5 Module Classification

### Pages (Routes)
- app/page.tsx - Landing Page
- app/(auth)/login/page.tsx - Login
- app/(auth)/register/page.tsx - Register
- app/(dashboard)/page.tsx - Dashboard Home
- app/(dashboard)/portfolio/page.tsx - Portfolio Management
- app/(dashboard)/stock/[ticker]/page.tsx - Stock Detail
- app/(dashboard)/alerts/page.tsx - Alerts Management
- app/(dashboard)/web3/page.tsx - Web3 Dashboard

### Components
- components/auth/ - Authentication Components
- components/layout/ - Layout Components
- components/charts/ - Chart Components
- components/ui/ - UI Library (shadcn/ui)

### State Management
- store/index.ts - Zustand Stores
- providers/query-provider.tsx - TanStack Query Provider

### API Integration
- lib/api-client.ts - API Client Functions
- lib/auth.ts - Authentication Helpers

---

# 5. velo-finance-hub (React + Vite)

## 5.1 Tech Stack

**Framework**: React 18.3.1, Vite 5.4.11  
**Routing**: react-router-dom 6.28.0  
**UI**: @radix-ui/*  
**Charts**: Recharts 2.15.0  
**State**: Zustand, TanStack Query  

## 5.2 Module Structure

```
velo-finance-hub/src/
├── main.tsx                        # React Entry
├── App.tsx                         # Main App with Routes
├── components/
│   ├── NavLink.tsx
│   ├── PortfolioCard.tsx
│   ├── StockChart.tsx
│   ├── TopNav.tsx
│   ├── TransactionsCard.tsx
│   ├── TrendingCard.tsx
│   └── ui/                         # Radix UI Components
│       └── ... (30+ components)
├── pages/
│   ├── Index.tsx
│   ├── StockDetail.tsx
│   ├── Portfolio.tsx
│   ├── Web3Page.tsx
│   ├── AlertsPage.tsx
│   └── NotFound.tsx
├── hooks/
│   ├── use-mobile.tsx
│   └── use-toast.ts
└── lib/
    └── utils.ts
```

## 5.3 Routes (App.tsx)

```typescript
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Index from './pages/Index';
import StockDetail from './pages/StockDetail';
import Portfolio from './pages/Portfolio';
import Web3Page from './pages/Web3Page';
import AlertsPage from './pages/AlertsPage';
import NotFound from './pages/NotFound';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/stock/:ticker" element={<StockDetail />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/web3" element={<Web3Page />} />
        <Route path="/alerts" element={<AlertsPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

// Exports: App
```

## 5.4 Module Classification

### Pages
- pages/Index.tsx - Home Page
- pages/StockDetail.tsx - Stock Detail Page
- pages/Portfolio.tsx - Portfolio Page
- pages/Web3Page.tsx - Web3 Dashboard
- pages/AlertsPage.tsx - Alerts Management
- pages/NotFound.tsx - 404 Page

### Components
- components/NavLink.tsx - Navigation Link
- components/PortfolioCard.tsx - Portfolio Card
- components/StockChart.tsx - Stock Chart
- components/TopNav.tsx - Top Navigation
- components/TransactionsCard.tsx - Transactions Card
- components/TrendingCard.tsx - Trending Stocks Card

---

# 6. Database Architecture (PostgreSQL)

## 6.1 Schema

### Users Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| email | VARCHAR(255) | UNIQUE, NOT NULL |
| password | VARCHAR(255) | NOT NULL |
| name | VARCHAR(255) | NULL |
| image | TEXT | NULL |
| provider | VARCHAR(50) | NULL |
| providerId | VARCHAR(255) | NULL |
| createdAt | TIMESTAMP | NOT NULL |
| updatedAt | TIMESTAMP | NOT NULL |

### Portfolios Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| userId | UUID | FK -> Users(id) |
| name | VARCHAR(255) | NOT NULL |
| description | TEXT | NULL |
| createdAt | TIMESTAMP | NOT NULL |
| updatedAt | TIMESTAMP | NOT NULL |

### Holdings Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| portfolioId | UUID | FK -> Portfolios(id) |
| ticker | VARCHAR(20) | NOT NULL |
| name | VARCHAR(255) | NOT NULL |
| quantity | DECIMAL(18,8) | NOT NULL |
| avgPrice | DECIMAL(18,8) | NOT NULL |
| type | VARCHAR(20) | NOT NULL (stock/crypto) |

### Alerts Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| userId | UUID | FK -> Users(id) |
| ticker | VARCHAR(20) | NOT NULL |
| condition | VARCHAR(10) | NOT NULL (above/below) |
| targetPrice | DECIMAL(18,8) | NOT NULL |
| enabled | BOOLEAN | DEFAULT true |
| triggered | BOOLEAN | DEFAULT false |
| createdAt | TIMESTAMP | NOT NULL |
| updatedAt | TIMESTAMP | NOT NULL |

---

# 7. Integration Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         velo-web                                │
│                     (Next.js Frontend)                          │
│                        Port: 3000                               │
└─────────────────────────────────────────────────────────────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐   ┌─────────────────┐   ┌─────────────────────┐
│   velo-api      │   │    velo-ai      │   │  velo-api-dotnet    │
│  (Express.js)   │   │   (FastAPI)    │   │    (ASP.NET)        │
│   Port: 3001    │   │   Port: 8000   │   │     Port: 5000      │
└─────────────────┘   └─────────────────┘   └─────────────────────┘
         │                       │                       │
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                                 ▼
                    ┌────────────────────────┐
                    │    PostgreSQL         │
                    │    Database           │
                    │    (Primary)          │
                    └────────────────────────┘
                                 │
                                 ▼
                    ┌────────────────────────┐
                    │       Redis           │
                    │    (Caching)          │
                    └────────────────────────┘
```

## 7.1 Data Flow

1. **User Request** → velo-web (Next.js)
2. **API Call** → velo-api (Express) or velo-ai (FastAPI)
3. **Database Query** → PostgreSQL via Prisma
4. **Caching** → Redis (optional)
5. **AI Processing** → TensorFlow/PyTorch models

## 7.2 Authentication Flow

```
User Login
    │
    ▼
velo-web ──POST /api/auth/login──► velo-api
    │                                 │
    │    ◄── JWT Access Token ──      │
    │                                 │
    ▼                                 │
Authenticated Request                │
    │                                 │
    ▼                                 │
velo-web ──GET /api/portfolios──► velo-api
    │         │                           │
    │         │  Validate JWT Token       │
    │         ▼                           │
    │    Database Query                  │
    │         │                           │
    │         ▼                          │
    │    ◄── Portfolio Data ──           │
    │                                 │
    ▼                                 │
Display Dashboard                    │
```

---

# 8. Environment Configuration

## 8.1 velo-ai (.env)

```env
PORT=8000
HOST=0.0.0.0
DEBUG=true
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
MODEL_DIR=./models
ALPHA_VANTAGE_API_KEY=your_api_key_here
```

## 8.2 velo-api (.env)

```env
PORT=3001
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/velo
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-jwt-secret
VELO_AI_URL=http://localhost:8000
CORS_ORIGIN=http://localhost:3000
```

## 8.3 velo-web (.env)

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret
```

---

# 9. Summary

| Component | Technology | Files | Key Dependencies |
|-----------|------------|-------|------------------|
| velo-ai | Python FastAPI | 10 | fastapi, tensorflow, scikit-learn, alpha_vantage |
| velo-api | Node.js Express | 21 | express, prisma, jsonwebtoken, zod |
| velo-api-dotnet | C# ASP.NET | 9 | EntityFrameworkCore, JWT Bearer |
| velo-web | Next.js 14 | 70+ | react, zustand, tanstack-query, recharts |
| velo-finance-hub | React + Vite | 70+ | react-router-dom, recharts, radix-ui |

## 9.1 Key Technologies

### Backend
- **Python**: FastAPI, TensorFlow, PyTorch, scikit-learn, pandas, Alpha Vantage
- **Node.js**: Express, Prisma, JWT, Zod, TypeScript
- **C#**: ASP.NET Core, Entity Framework Core, JWT Bearer

### Frontend
- **Next.js 14**: App Router, Server Components, API Routes
- **React 18**: Hooks, Context, Suspense
- **State**: Zustand (client), TanStack Query (server)
- **UI**: Radix UI Primitives, Tailwind CSS
- **Charts**: Recharts

### Database
- **PostgreSQL**: Primary database
- **Redis**: Caching layer
- **Prisma**: ORM for Node.js
- **Entity Framework**: ORM for .NET

### AI/ML
- **LSTM**: Long Short-Term Memory networks
- **GRU**: Gated Recurrent Units
- **Prophet**: Facebook's time series forecasting
- **Ensemble**: Combined prediction models
- **Technical Indicators**: 30+ financial indicators
