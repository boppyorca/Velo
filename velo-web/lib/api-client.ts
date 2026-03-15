import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { getSession } from './auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const apiClient = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor - add access token to headers
apiClient.interceptors.request.use(
  async (config) => {
    const session = await getSession();
    
    if (session?.user) {
      const user = session.user as any;
      if (user.accessToken) {
        config.headers.Authorization = `Bearer ${user.accessToken}`;
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle token refresh on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };
    
    // If 401 and haven't tried to refresh yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const session = await getSession();
        const user = session?.user as any;
        
        if (user?.refreshToken) {
          // Call backend refresh endpoint
          const response = await axios.post(
            `${API_URL}/api/auth/refresh`,
            { refreshToken: user.refreshToken },
            { headers: { 'Content-Type': 'application/json' } }
          );
          
          if (response.data.success) {
            // Update tokens - in a real app, you'd update the session
            // For now, we'll just retry the request with the new token
            originalRequest.headers.Authorization = `Bearer ${response.data.data.accessToken}`;
            return apiClient(originalRequest);
          }
        }
      } catch (refreshError) {
        // Refresh failed - redirect to login
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// API helper functions
export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  
  register: (email: string, password: string, name: string) =>
    apiClient.post('/auth/register', { email, password, name }),
  
  logout: () => apiClient.post('/auth/logout'),
  
  me: () => apiClient.get('/auth/me'),
  
  refresh: (refreshToken: string) =>
    apiClient.post('/auth/refresh', { refreshToken }),
};

export const portfolioApi = {
  list: () => apiClient.get('/portfolios'),
  
  get: (id: string) => apiClient.get(`/portfolios/${id}`),
  
  create: (data: { name: string; currency?: string; cashBalance?: number }) =>
    apiClient.post('/portfolios', data),
  
  update: (id: string, data: { name?: string }) =>
    apiClient.put(`/portfolios/${id}`, data),
  
  delete: (id: string) => apiClient.delete(`/portfolios/${id}`),
  
  addHolding: (portfolioId: string, data: {
    ticker: string;
    exchange?: string;
    quantity: number;
    avgCost: number;
  }) => apiClient.post(`/portfolios/${portfolioId}/holdings`, data),
  
  removeHolding: (portfolioId: string, holdingId: string) =>
    apiClient.delete(`/portfolios/${portfolioId}/holdings/${holdingId}`),
  
  getSummary: (id: string) => apiClient.get(`/portfolios/${id}/summary`),
};

export const stocksApi = {
  search: (q: string) => apiClient.get(`/stocks/search?q=${encodeURIComponent(q)}`),
  
  get: (ticker: string) => apiClient.get(`/stocks/${ticker}`),
  
  getHistory: (ticker: string, timeframe?: string) =>
    apiClient.get(`/stocks/${ticker}/history${timeframe ? `?timeframe=${timeframe}` : ''}`),
  
  getPrediction: (ticker: string) => apiClient.get(`/stocks/${ticker}/prediction`),
};

export const alertsApi = {
  list: () => apiClient.get('/alerts'),
  
  create: (data: {
    assetType: string;
    ticker: string;
    condition: 'ABOVE' | 'BELOW';
    targetPrice: number;
  }) => apiClient.post('/alerts', data),
  
  update: (id: string, data: { enabled?: boolean; targetPrice?: number }) =>
    apiClient.put(`/alerts/${id}`, data),
  
  delete: (id: string) => apiClient.delete(`/alerts/${id}`),
};

export const web3Api = {
  getTrending: () => apiClient.get('/web3/trending'),
  
  getPrice: (token: string) => apiClient.get(`/web3/price/${token}`),
  
  getWallet: (address: string) => apiClient.get(`/web3/wallet/${address}`),
};
