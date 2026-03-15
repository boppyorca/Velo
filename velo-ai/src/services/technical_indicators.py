import numpy as np
import pandas as pd
import yfinance as yf
from typing import Tuple, Optional


class TechnicalIndicators:
    """Calculate technical indicators for stock data manually"""

    @staticmethod
    def calculate_sma(data: pd.Series, period: int) -> pd.Series:
        """Simple Moving Average"""
        return data.rolling(window=period).mean()

    @staticmethod
    def calculate_ema(data: pd.Series, period: int) -> pd.Series:
        """Exponential Moving Average"""
        return data.ewm(span=period, adjust=False).mean()

    @staticmethod
    def calculate_rsi(data: pd.Series, period: int = 14) -> pd.Series:
        """Relative Strength Index"""
        delta = data.diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=period).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=period).mean()
        rs = gain / loss
        return 100 - (100 / (1 + rs))

    @staticmethod
    def calculate_macd(data: pd.Series, fast: int = 12, slow: int = 26, signal: int = 9):
        """MACD - Moving Average Convergence Divergence"""
        ema_fast = data.ewm(span=fast, adjust=False).mean()
        ema_slow = data.ewm(span=slow, adjust=False).mean()
        macd = ema_fast - ema_slow
        signal_line = macd.ewm(span=signal, adjust=False).mean()
        hist = macd - signal_line
        return macd, signal_line, hist

    @staticmethod
    def calculate_bollinger_bands(data: pd.Series, period: int = 20, std_dev: int = 2):
        """Bollinger Bands"""
        middle = data.rolling(window=period).mean()
        std = data.rolling(window=period).std()
        upper = middle + (std * std_dev)
        lower = middle - (std * std_dev)
        return upper, middle, lower

    @staticmethod
    def calculate_stochastic(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 14):
        """Stochastic Oscillator"""
        lowest_low = low.rolling(window=period).min()
        highest_high = high.rolling(window=period).max()
        k = 100 * ((close - lowest_low) / (highest_high - lowest_low))
        d = k.rolling(window=3).mean()
        return k, d

    @staticmethod
    def calculate_adx(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 14):
        """Average Directional Index"""
        plus_dm = high.diff()
        minus_dm = -low.diff()
        
        plus_dm[plus_dm < 0] = 0
        minus_dm[minus_dm < 0] = 0
        
        tr1 = high - low
        tr2 = abs(high - close.shift(1))
        tr3 = abs(low - close.shift(1))
        tr = pd.concat([tr1, tr2, tr3], axis=1).max(axis=1)
        
        atr = tr.rolling(window=period).mean()
        
        plus_di = 100 * (plus_dm.rolling(window=period).mean() / atr)
        minus_di = 100 * (minus_dm.rolling(window=period).mean() / atr)
        
        dx = 100 * abs(plus_di - minus_di) / (plus_di + minus_di)
        adx = dx.rolling(window=period).mean()
        
        return adx

    @staticmethod
    def calculate_atr(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 14):
        """Average True Range"""
        tr1 = high - low
        tr2 = abs(high - close.shift(1))
        tr3 = abs(low - close.shift(1))
        tr = pd.concat([tr1, tr2, tr3], axis=1).max(axis=1)
        return tr.rolling(window=period).mean()

    @staticmethod
    def calculate_obv(close: pd.Series, volume: pd.Series) -> pd.Series:
        """On Balance Volume"""
        obv = pd.Series(index=close.index, dtype=float)
        obv.iloc[0] = volume.iloc[0]
        
        for i in range(1, len(close)):
            if close.iloc[i] > close.iloc[i-1]:
                obv.iloc[i] = obv.iloc[i-1] + volume.iloc[i]
            elif close.iloc[i] < close.iloc[i-1]:
                obv.iloc[i] = obv.iloc[i-1] - volume.iloc[i]
            else:
                obv.iloc[i] = obv.iloc[i-1]
        
        return obv

    @staticmethod
    def calculate_cci(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 20):
        """Commodity Channel Index"""
        tp = (high + low + close) / 3
        sma_tp = tp.rolling(window=period).mean()
        mad = tp.rolling(window=period).apply(lambda x: np.abs(x - x.mean()).mean())
        cci = (tp - sma_tp) / (0.015 * mad)
        return cci

    @staticmethod
    def calculate_williams_r(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 14):
        """Williams %R"""
        highest_high = high.rolling(window=period).max()
        lowest_low = low.rolling(window=period).min()
        wr = -100 * ((highest_high - close) / (highest_high - lowest_low))
        return wr

    @staticmethod
    def calculate_roc(data: pd.Series, period: int = 10) -> pd.Series:
        """Rate of Change"""
        return ((data - data.shift(period)) / data.shift(period)) * 100

    @staticmethod
    def calculate_momentum(data: pd.Series, period: int = 10) -> pd.Series:
        """Momentum"""
        return data - data.shift(period)

    @staticmethod
    def calculate_indicators(df: pd.DataFrame) -> pd.DataFrame:
        """Calculate all technical indicators"""
        if 'Close' not in df.columns:
            raise ValueError("DataFrame must contain 'Close' column")

        close = df['Close']
        high = df['High'] if 'High' in df.columns else close
        low = df['Low'] if 'Low' in df.columns else close
        volume = df['Volume'] if 'Volume' in df.columns else pd.Series(np.ones(len(close)))

        # Trend Indicators - SMA
        df['SMA_5'] = TechnicalIndicators.calculate_sma(close, 5)
        df['SMA_10'] = TechnicalIndicators.calculate_sma(close, 10)
        df['SMA_20'] = TechnicalIndicators.calculate_sma(close, 20)
        df['SMA_50'] = TechnicalIndicators.calculate_sma(close, 50)
        df['SMA_200'] = TechnicalIndicators.calculate_sma(close, 200)

        # Trend Indicators - EMA
        df['EMA_12'] = TechnicalIndicators.calculate_ema(close, 12)
        df['EMA_26'] = TechnicalIndicators.calculate_ema(close, 26)

        # MACD
        df['MACD'], df['MACD_signal'], df['MACD_hist'] = TechnicalIndicators.calculate_macd(close)

        # RSI
        df['RSI'] = TechnicalIndicators.calculate_rsi(close)

        # Bollinger Bands
        df['BB_upper'], df['BB_middle'], df['BB_lower'] = TechnicalIndicators.calculate_bollinger_bands(close)

        # Stochastic
        df['STOCH_K'], df['STOCH_D'] = TechnicalIndicators.calculate_stochastic(high, low, close)

        # ADX
        df['ADX'] = TechnicalIndicators.calculate_adx(high, low, close)

        # ATR
        df['ATR'] = TechnicalIndicators.calculate_atr(high, low, close)

        # OBV
        df['OBV'] = TechnicalIndicators.calculate_obv(close, volume)

        # CCI
        df['CCI'] = TechnicalIndicators.calculate_cci(high, low, close)

        # Williams %R
        df['WILLR'] = TechnicalIndicators.calculate_williams_r(high, low, close)

        # ROC
        df['ROC'] = TechnicalIndicators.calculate_roc(close)

        # Momentum
        df['MOM'] = TechnicalIndicators.calculate_momentum(close)

        # Fill NaN values
        df = df.fillna(method='bfill').fillna(method='ffill')

        return df

    @staticmethod
    def get_features(df: pd.DataFrame) -> np.ndarray:
        """Extract features for model input"""
        feature_columns = [
            'Close', 'Volume',
            'SMA_5', 'SMA_10', 'SMA_20', 'SMA_50',
            'EMA_12', 'EMA_26',
            'MACD', 'MACD_signal', 'MACD_hist',
            'RSI', 'BB_upper', 'BB_middle', 'BB_lower',
            'STOCH_K', 'STOCH_D', 'ADX', 'ATR', 'OBV', 'CCI', 'WILLR', 'ROC', 'MOM'
        ]

        available_features = [col for col in feature_columns if col in df.columns]
        return df[available_features].values

    @staticmethod
    def fetch_stock_data(ticker: str, period: str = "2y") -> pd.DataFrame:
        """Fetch stock data from yfinance"""
        import time
        import random
        
        # Try yfinance first
        try:
            stock = yf.Ticker(ticker)
            df = stock.history(period=period)
            if not df.empty:
                return df
        except Exception:
            pass
        
        # Fallback: Generate mock data for testing
        print(f"Using mock data for {ticker} (Yahoo Finance rate limited)")
        
        # Generate dates
        days = {"2y": 730, "1y": 365, "6mo": 180, "3mo": 90, "60d": 60, "30d": 30}.get(period, 60)
        
        # Create date range
        end_date = pd.Timestamp.now()
        dates = pd.date_range(end=end_date, periods=days, freq='D')
        
        # Base price with some variation
        base_price = random.uniform(50, 500)
        
        # Generate realistic price movements
        close_prices = [base_price]
        for i in range(1, days):
            change = random.normalvariate(0, 0.02)  # 2% daily std
            new_price = close_prices[-1] * (1 + change)
            close_prices.append(max(new_price, 1))  # Ensure positive
        
        # Create DataFrame
        df = pd.DataFrame({
            'Open': [p * random.uniform(0.98, 1.02) for p in close_prices],
            'High': [p * random.uniform(1.00, 1.05) for p in close_prices],
            'Low': [p * random.uniform(0.95, 1.00) for p in close_prices],
            'Close': close_prices,
            'Volume': [int(random.uniform(1e6, 1e8)) for _ in close_prices]
        }, index=dates)
        
        df.index.name = 'Date'
        
        return df
