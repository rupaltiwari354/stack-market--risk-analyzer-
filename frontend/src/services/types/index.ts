export interface Stock {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  change_percent: number;
}

export interface StockQuote extends Stock {
  open: number;
  high: number;
  low: number;
  volume: number;
  market_cap: string;
  pe_ratio: number;
  dividend_yield: number;
  week_52_high: number;
  week_52_low: number;
}

export interface PricePoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Indicators {
  sma_20: number | null;
  sma_50: number | null;
  sma_200: number | null;
  rsi: number;
  macd: { line: number; signal: number; histogram: number };
  bollinger_bands: { upper: number | null; middle: number | null; lower: number | null };
  stochastic: { k: number | null; d: number | null };
  atr: number;
}

export interface Recommendation {
  action: 'BUY' | 'HOLD' | 'SELL';
  confidence: number;
  risk_score: number;
  reasons: string[];
}

export interface PortfolioItem {
  id: number;
  symbol: string;
  company_name: string | null;
  shares: number;
  buy_price: number;
  buy_date: string;
}

export interface Alert {
  id: number;
  symbol: string;
  target_price: number;
  condition: string;
  is_active: boolean;
  triggered: boolean;
  created_at: string;
}

export interface NewsItem {
  id: number;
  title: string;
  source: string;
  category: string;
  symbol: string | null;
  published_at: string;
  summary: string;
  url: string;
  sentiment: 'positive' | 'neutral' | 'negative';
}

export interface User {
  id: number;
  username: string;
  email: string;
  full_name: string | null;
  language: string;
  theme: string;
  created_at: string;
}
