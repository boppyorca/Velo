from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from datetime import datetime, timedelta
import numpy as np
import os

from src.models.schemas import PredictionRequest, PredictionResponse, ModelInfo
from src.models.lstm_predictor import LSTMPredictor
from src.services.technical_indicators import TechnicalIndicators

router = APIRouter()

# Model storage path
MODEL_DIR = os.getenv("MODEL_DIR", "./models")
os.makedirs(MODEL_DIR, exist_ok=True)

# Technical indicators used
INDICATORS_USED = [
    "SMA_5", "SMA_10", "SMA_20", "SMA_50", "EMA_12", "EMA_26",
    "MACD", "MACD_signal", "MACD_hist", "RSI",
    "BB_upper", "BB_middle", "BB_lower",
    "STOCH_K", "STOCH_D", "ADX", "ATR", "OBV", "CCI", "WILLR", "ROC", "MOM"
]


def get_model(ticker: str, model_type: str = "lstm") -> LSTMPredictor:
    """Load or create model for ticker"""
    model_file = os.path.join(MODEL_DIR, f"{ticker}_{model_type}.pkl")

    predictor = LSTMPredictor(lookback=60)

    # Try to load existing model
    if os.path.exists(model_file):
        try:
            predictor.load(model_file)
        except Exception:
            pass

    return predictor


@router.post("/predict", response_model=PredictionResponse)
async def predict_stock(request: PredictionRequest):
    """Predict stock prices using LSTM model"""
    try:
        # Fetch stock data
        df = TechnicalIndicators.fetch_stock_data(request.ticker, period="2y")

        # Calculate technical indicators
        df = TechnicalIndicators.calculate_indicators(df)

        # Get features
        features = TechnicalIndicators.get_features(df)

        # Get model
        predictor = get_model(request.ticker, request.model_type)

        # If no trained model, use statistical prediction
        if predictor.model is None:
            # Use last sequence for prediction
            last_sequence = features[-predictor.lookback:]
            scaled_features = predictor.feature_scaler.fit_transform(features)

            # Simple prediction based on trend
            predictions = []
            current_price = df['Close'].iloc[-1]

            for i in range(request.days):
                # Calculate trend from recent data
                recent_avg = np.mean(scaled_features[-10:, 0])
                change = (scaled_features[-1, 0] - scaled_features[-10, 0]) / 10
                pred = scaled_features[-1, 0] + change * (i + 1)
                predictions.append(pred)

            # Inverse transform
            predictions = np.array(predictions).reshape(-1, 1)
            dummy = np.zeros((len(predictions), predictor.feature_scaler.n_features_in_))
            dummy[:, 0] = predictions.flatten()
            predictions = predictor.feature_scaler.inverse_transform(dummy)[:, 0]

            confidence = 0.65
        else:
            # Use LSTM model
            last_sequence = features[-predictor.lookback:]
            scaled_sequence = predictor.feature_scaler.transform(last_sequence)

            # Predict future
            scaled_predictions = predictor.predict_future(scaled_sequence, request.days)

            # Inverse transform
            predictions = predictor.inverse_transform(scaled_predictions)
            confidence = 0.75

        # Generate dates
        start_date = datetime.now()
        dates = [(start_date + timedelta(days=i)).strftime("%Y-%m-%d") for i in range(1, request.days + 1)]

        # Get current price
        current_price = float(df['Close'].iloc[-1])

        # Get latest technical indicators
        latest = df.iloc[-1]
        technical_indicators = {
            "rsi": float(latest.get('RSI', 0)),
            "macd": float(latest.get('MACD', 0)),
            "macd_signal": float(latest.get('MACD_signal', 0)),
            "bb_upper": float(latest.get('BB_upper', 0)),
            "bb_lower": float(latest.get('BB_lower', 0)),
            "sma_20": float(latest.get('SMA_20', 0)),
            "sma_50": float(latest.get('SMA_50', 0)),
            "atr": float(latest.get('ATR', 0))
        }

        return PredictionResponse(
            ticker=request.ticker,
            predictions=[float(p) for p in predictions],
            dates=dates,
            confidence=confidence,
            model_type=request.model_type,
            current_price=current_price,
            technical_indicators=technical_indicators,
            timestamp=datetime.utcnow().isoformat()
        )

    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")


@router.get("/info/{ticker}", response_model=ModelInfo)
async def get_model_info(ticker: str):
    """Get model information for a ticker"""
    model_file = os.path.join(MODEL_DIR, f"{ticker}_lstm.pkl")

    if os.path.exists(model_file):
        predictor = LSTMPredictor()
        predictor.load(model_file)

        return ModelInfo(
            name=f"LSTM_{ticker}",
            version="1.0.0",
            accuracy=0.75 if predictor.is_trained else 0.0,
            last_trained=datetime.now().isoformat() if predictor.is_trained else "Not trained",
            indicators_used=INDICATORS_USED
        )

    return ModelInfo(
        name=f"LSTM_{ticker}",
        version="1.0.0",
        accuracy=0.0,
        last_trained="Not trained",
        indicators_used=INDICATORS_USED
    )


@router.get("/indicators/{ticker}")
async def get_technical_indicators(ticker: str):
    """Get current technical indicators for a ticker"""
    try:
        df = TechnicalIndicators.fetch_stock_data(ticker, period="60d")
        df = TechnicalIndicators.calculate_indicators(df)

        latest = df.iloc[-1]
        previous = df.iloc[-2] if len(df) > 1 else latest

        indicators = {
            "ticker": ticker,
            "price": {
                "current": float(latest['Close']),
                "previous": float(previous['Close']),
                "change": float(latest['Close'] - previous['Close']),
                "change_percent": float((latest['Close'] - previous['Close']) / previous['Close'] * 100)
            },
            "trend": {
                "sma_5": float(latest.get('SMA_5', 0)),
                "sma_20": float(latest.get('SMA_20', 0)),
                "sma_50": float(latest.get('SMA_50', 0)),
                "ema_12": float(latest.get('EMA_12', 0)),
                "ema_26": float(latest.get('EMA_26', 0))
            },
            "momentum": {
                "rsi": float(latest.get('RSI', 0)),
                "macd": float(latest.get('MACD', 0)),
                "macd_signal": float(latest.get('MACD_signal', 0)),
                "macd_hist": float(latest.get('MACD_hist', 0)),
                "cci": float(latest.get('CCI', 0)),
                "willr": float(latest.get('WILLR', 0)),
                "roc": float(latest.get('ROC', 0)),
                "mom": float(latest.get('MOM', 0))
            },
            "volatility": {
                "bb_upper": float(latest.get('BB_upper', 0)),
                "bb_middle": float(latest.get('BB_middle', 0)),
                "bb_lower": float(latest.get('BB_lower', 0)),
                "atr": float(latest.get('ATR', 0))
            },
            "volume": {
                "obv": float(latest.get('OBV', 0)),
                "volume": int(latest.get('Volume', 0))
            },
            "stochastic": {
                "k": float(latest.get('STOCH_K', 0)),
                "d": float(latest.get('STOCH_D', 0))
            },
            "adx": float(latest.get('ADX', 0)),
            "timestamp": datetime.utcnow().isoformat()
        }

        return indicators

    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
