import numpy as np
import joblib
import os
from typing import Tuple, Optional
from sklearn.preprocessing import MinMaxScaler


class LSTMPredictor:
    """LSTM model for stock price prediction with technical indicators"""

    def __init__(self, lookback: int = 60, model_path: Optional[str] = None):
        self.lookback = lookback
        self.model = None
        self.scaler = MinMaxScaler(feature_range=(0, 1))
        self.feature_scaler = MinMaxScaler(feature_range=(0, 1))
        self.model_path = model_path
        self.is_trained = False

    def create_sequences(self, data: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """Create sequences for LSTM input"""
        X, y = [], []
        for i in range(self.lookback, len(data)):
            X.append(data[i - self.lookback:i])
            y.append(data[i, 0])  # Predict Close price
        return np.array(X), np.array(y)

    def prepare_data(self, features: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """Prepare data for training"""
        # Scale features
        scaled_features = self.feature_scaler.fit_transform(features)

        # Create sequences
        X, y = self.create_sequences(scaled_features)

        # Reshape for LSTM [samples, timesteps, features]
        X = X.reshape((X.shape[0], X.shape[1], X.shape[2]))

        return X, y

    def prepare_prediction_data(self, features: np.ndarray) -> np.ndarray:
        """Prepare data for prediction"""
        scaled_features = self.feature_scaler.transform(features)

        # Create sequences using lookback
        X = []
        for i in range(self.lookback, len(scaled_features)):
            X.append(scaled_features[i - self.lookback:i])

        return np.array(X).reshape((len(X), self.lookback, scaled_features.shape[1]))

    def inverse_transform(self, scaled_data: np.ndarray) -> np.ndarray:
        """Inverse transform scaled data back to original scale"""
        # Create dummy array with same shape as original features
        dummy = np.zeros((len(scaled_data), self.feature_scaler.n_features_in_))
        dummy[:, 0] = scaled_data.flatten()

        # Inverse transform
        inversed = self.feature_scaler.inverse_transform(dummy)
        return inversed[:, 0]

    def predict_future(self, last_sequence: np.ndarray, days: int) -> np.ndarray:
        """Predict future prices iteratively"""
        predictions = []
        current_sequence = last_sequence.copy()

        for _ in range(days):
            # Predict next day
            pred = self.model.predict(current_sequence.reshape(1, self.lookback, -1), verbose=0)
            predictions.append(pred[0, 0])

            # Update sequence with prediction
            new_row = current_sequence[-1].copy()
            new_row[0] = pred[0, 0]
            current_sequence = np.vstack([current_sequence[1:], new_row])

        return np.array(predictions)

    def save(self, path: str):
        """Save model and scalers"""
        os.makedirs(os.path.dirname(path), exist_ok=True)
        joblib.dump({
            'model': self.model,
            'scaler': self.scaler,
            'feature_scaler': self.feature_scaler,
            'lookback': self.lookback,
            'is_trained': self.is_trained
        }, path)

    def load(self, path: str):
        """Load model and scalers"""
        data = joblib.load(path)
        self.model = data['model']
        self.scaler = data['scaler']
        self.feature_scaler = data['feature_scaler']
        self.lookback = data['lookback']
        self.is_trained = data['is_trained']
        return self

    def build_model(self, input_shape: Tuple[int, int]):
        """Build LSTM model architecture"""
        try:
            from tensorflow.keras.models import Sequential
            from tensorflow.keras.layers import LSTM, Dense, Dropout, Bidirectional
            from tensorflow.keras.optimizers import Adam
            from tensorflow.keras.callbacks import EarlyStopping
        except ImportError:
            # Return mock model for testing without TensorFlow
            self.model = None
            return

        self.model = Sequential([
            Bidirectional(LSTM(128, return_sequences=True, input_shape=input_shape)),
            Dropout(0.2),
            Bidirectional(LSTM(64, return_sequences=True)),
            Dropout(0.2),
            LSTM(32, return_sequences=False),
            Dropout(0.2),
            Dense(32, activation='relu'),
            Dense(16, activation='relu'),
            Dense(1)
        ])

        self.model.compile(
            optimizer=Adam(learning_rate=0.001),
            loss='mse',
            metrics=['mae']
        )

        return self.model
