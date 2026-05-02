# StockPulse - Stock Markets Dashboard

A full-stack stock markets dashboard application with real-time price tracking, technical analysis, portfolio management, and more.

## Features

- **Stock Search** - Fuzzy search bar powered by Fuse.js
- **Live Price Cards** - Real-time stock price display with change indicators
- **Interactive Price Chart** - Area and bar charts with multiple time periods (1W-5Y)
- **Risk Meter** - Visual gauge showing risk score for each stock
- **Buy/Hold/Sell Suggestions** - AI-driven recommendations based on technical analysis
- **Technical Indicators** - SMA, RSI, MACD, Bollinger Bands, Stochastic, ATR
- **News Panel** - Market and stock-specific news with sentiment indicators
- **Portfolio Dashboard** - Track holdings, P&L, current values
- **Dark/Light Theme** - Toggle between themes
- **Responsive Design** - Mobile and desktop layouts
- **Sidebar Navigation** - Collapsible sidebar with navigation
- **Tabs Layout** - Tabbed views for stock details
- **Price Alerts** - Set alerts for price targets
- **Login System** - JWT-based authentication
- **Multiple Languages** - English, Spanish, Hindi, French
- **Export Reports** - Download portfolio reports as CSV or JSON

## Tech Stack

### Frontend
- React 19 + TypeScript
- Vite
- TailwindCSS 4
- Recharts (charts)
- Fuse.js (fuzzy search)
- i18next (internationalization)
- Lucide React (icons)
- React Router DOM

### Backend
- FastAPI (Python)
- SQLAlchemy + SQLite
- JWT Authentication (python-jose)
- Pydantic validation

## Getting Started

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

The frontend dev server proxies `/api` requests to the backend on port 8000.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| PUT | /api/auth/me | Update user settings |
| GET | /api/stocks/search?q= | Search stocks (fuzzy) |
| GET | /api/stocks/quote/:symbol | Get stock quote |
| GET | /api/stocks/history/:symbol | Get price history |
| GET | /api/stocks/indicators/:symbol | Get technical indicators |
| GET | /api/stocks/recommendation/:symbol | Get buy/hold/sell |
| GET | /api/stocks/market-overview | Market overview |
| GET | /api/portfolio/ | List portfolio |
| POST | /api/portfolio/ | Add to portfolio |
| DELETE | /api/portfolio/:id | Remove from portfolio |
| GET | /api/alerts/ | List alerts |
| POST | /api/alerts/ | Create alert |
| DELETE | /api/alerts/:id | Delete alert |
| PUT | /api/alerts/:id/toggle | Toggle alert |
| GET | /api/news/ | Get news |
| GET | /api/reports/export?format= | Export report (CSV/JSON) |

## Database Schema

See `backend/schema.sql` for the full SQL schema.
