import json
import random
import math
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Query

router = APIRouter()

MOCK_STOCKS = {
    "AAPL": {"name": "Apple Inc.", "sector": "Technology", "base_price": 178.50},
    "GOOGL": {"name": "Alphabet Inc.", "sector": "Technology", "base_price": 141.80},
    "MSFT": {"name": "Microsoft Corp.", "sector": "Technology", "base_price": 378.90},
    "AMZN": {"name": "Amazon.com Inc.", "sector": "Consumer Cyclical", "base_price": 178.25},
    "TSLA": {"name": "Tesla Inc.", "sector": "Automotive", "base_price": 248.50},
    "META": {"name": "Meta Platforms Inc.", "sector": "Technology", "base_price": 505.75},
    "NVDA": {"name": "NVIDIA Corp.", "sector": "Technology", "base_price": 875.30},
    "JPM": {"name": "JPMorgan Chase", "sector": "Financial", "base_price": 198.45},
    "V": {"name": "Visa Inc.", "sector": "Financial", "base_price": 279.80},
    "JNJ": {"name": "Johnson & Johnson", "sector": "Healthcare", "base_price": 156.20},
    "WMT": {"name": "Walmart Inc.", "sector": "Consumer Defensive", "base_price": 165.30},
    "PG": {"name": "Procter & Gamble", "sector": "Consumer Defensive", "base_price": 158.90},
    "MA": {"name": "Mastercard Inc.", "sector": "Financial", "base_price": 458.70},
    "HD": {"name": "Home Depot Inc.", "sector": "Consumer Cyclical", "base_price": 345.60},
    "BAC": {"name": "Bank of America", "sector": "Financial", "base_price": 34.80},
    "DIS": {"name": "Walt Disney Co.", "sector": "Communication", "base_price": 112.40},
    "NFLX": {"name": "Netflix Inc.", "sector": "Communication", "base_price": 628.50},
    "ADBE": {"name": "Adobe Inc.", "sector": "Technology", "base_price": 525.30},
    "CRM": {"name": "Salesforce Inc.", "sector": "Technology", "base_price": 298.40},
    "INTC": {"name": "Intel Corp.", "sector": "Technology", "base_price": 31.20},
}


def generate_price(base: float, seed: int) -> float:
    random.seed(seed)
    variation = random.uniform(-0.05, 0.05)
    return round(base * (1 + variation), 2)


def generate_history(base: float, days: int, symbol: str) -> list:
    data = []
    price = base * 0.85
    now = datetime.now(timezone.utc)
    for i in range(days):
        date = now - timedelta(days=days - i)
        random.seed(hash(f"{symbol}-{i}"))
        change = random.uniform(-0.03, 0.035)
        price = price * (1 + change)
        volume = random.randint(10_000_000, 80_000_000)
        data.append({
            "date": date.strftime("%Y-%m-%d"),
            "open": round(price * random.uniform(0.98, 1.0), 2),
            "high": round(price * random.uniform(1.0, 1.03), 2),
            "low": round(price * random.uniform(0.97, 1.0), 2),
            "close": round(price, 2),
            "volume": volume,
        })
    return data


def compute_indicators(history: list) -> dict:
    closes = [d["close"] for d in history]
    sma_20 = round(sum(closes[-20:]) / 20, 2) if len(closes) >= 20 else None
    sma_50 = round(sum(closes[-50:]) / 50, 2) if len(closes) >= 50 else None
    sma_200 = round(sum(closes[-200:]) / 200, 2) if len(closes) >= 200 else None

    # RSI (14)
    gains, losses = [], []
    for i in range(1, min(15, len(closes))):
        diff = closes[-i] - closes[-i - 1]
        if diff > 0:
            gains.append(diff)
        else:
            losses.append(abs(diff))
    avg_gain = sum(gains) / 14 if gains else 0.001
    avg_loss = sum(losses) / 14 if losses else 0.001
    rs = avg_gain / avg_loss
    rsi = round(100 - (100 / (1 + rs)), 2)

    # MACD
    ema_12 = closes[-1] if closes else 0
    ema_26 = closes[-1] if closes else 0
    if len(closes) >= 26:
        ema_12 = sum(closes[-12:]) / 12
        ema_26 = sum(closes[-26:]) / 26
    macd_line = round(ema_12 - ema_26, 2)
    signal_line = round(macd_line * 0.85, 2)

    # Bollinger Bands
    if len(closes) >= 20:
        mean = sum(closes[-20:]) / 20
        variance = sum((c - mean) ** 2 for c in closes[-20:]) / 20
        std = math.sqrt(variance)
        bb_upper = round(mean + 2 * std, 2)
        bb_lower = round(mean - 2 * std, 2)
        bb_middle = round(mean, 2)
    else:
        bb_upper = bb_lower = bb_middle = None

    # Stochastic
    if len(closes) >= 14:
        low_14 = min(closes[-14:])
        high_14 = max(closes[-14:])
        stoch_k = round(((closes[-1] - low_14) / (high_14 - low_14)) * 100, 2) if high_14 != low_14 else 50
        stoch_d = round(stoch_k * 0.9, 2)
    else:
        stoch_k = stoch_d = None

    # ATR
    atr = round(sum(abs(closes[i] - closes[i-1]) for i in range(max(1, len(closes)-14), len(closes))) / 14, 2)

    return {
        "sma_20": sma_20,
        "sma_50": sma_50,
        "sma_200": sma_200,
        "rsi": rsi,
        "macd": {"line": macd_line, "signal": signal_line, "histogram": round(macd_line - signal_line, 2)},
        "bollinger_bands": {"upper": bb_upper, "middle": bb_middle, "lower": bb_lower},
        "stochastic": {"k": stoch_k, "d": stoch_d},
        "atr": atr,
    }


def compute_recommendation(indicators: dict, current_price: float) -> dict:
    score = 0
    reasons = []

    rsi = indicators.get("rsi", 50)
    if rsi < 30:
        score += 2
        reasons.append("RSI indicates oversold conditions")
    elif rsi > 70:
        score -= 2
        reasons.append("RSI indicates overbought conditions")
    else:
        reasons.append("RSI is in neutral territory")

    macd = indicators.get("macd", {})
    if macd.get("histogram", 0) > 0:
        score += 1
        reasons.append("MACD histogram is positive (bullish)")
    else:
        score -= 1
        reasons.append("MACD histogram is negative (bearish)")

    sma_20 = indicators.get("sma_20")
    sma_50 = indicators.get("sma_50")
    if sma_20 and sma_50:
        if sma_20 > sma_50:
            score += 1
            reasons.append("Short-term trend is bullish (SMA20 > SMA50)")
        else:
            score -= 1
            reasons.append("Short-term trend is bearish (SMA20 < SMA50)")

    bb = indicators.get("bollinger_bands", {})
    if bb.get("lower") and current_price < bb["lower"]:
        score += 1
        reasons.append("Price below lower Bollinger Band (potential bounce)")
    elif bb.get("upper") and current_price > bb["upper"]:
        score -= 1
        reasons.append("Price above upper Bollinger Band (potential pullback)")

    if score >= 2:
        action = "BUY"
        confidence = min(95, 60 + score * 8)
    elif score <= -2:
        action = "SELL"
        confidence = min(95, 60 + abs(score) * 8)
    else:
        action = "HOLD"
        confidence = 50 + abs(score) * 5

    # Risk score (1-10)
    risk = 5
    if rsi > 70 or rsi < 30:
        risk += 2
    if abs(macd.get("histogram", 0)) > 5:
        risk += 1
    risk = min(10, max(1, risk))

    return {
        "action": action,
        "confidence": confidence,
        "risk_score": risk,
        "reasons": reasons,
    }


@router.get("/search")
def search_stocks(q: str = Query("", min_length=0)):
    query = q.upper()
    results = []
    for symbol, info in MOCK_STOCKS.items():
        if query in symbol or query.lower() in info["name"].lower():
            seed = hash(f"{symbol}-{datetime.now(timezone.utc).strftime('%Y-%m-%d-%H')}")
            current = generate_price(info["base_price"], seed)
            prev = generate_price(info["base_price"], seed - 1)
            change = round(current - prev, 2)
            change_pct = round((change / prev) * 100, 2)
            results.append({
                "symbol": symbol,
                "name": info["name"],
                "sector": info["sector"],
                "price": current,
                "change": change,
                "change_percent": change_pct,
            })
    return results[:10]


@router.get("/quote/{symbol}")
def get_quote(symbol: str):
    symbol = symbol.upper()
    if symbol not in MOCK_STOCKS:
        return {"error": "Symbol not found"}

    info = MOCK_STOCKS[symbol]
    seed = hash(f"{symbol}-{datetime.now(timezone.utc).strftime('%Y-%m-%d-%H')}")
    current = generate_price(info["base_price"], seed)
    prev = generate_price(info["base_price"], seed - 1)
    change = round(current - prev, 2)
    change_pct = round((change / prev) * 100, 2)

    random.seed(seed)
    return {
        "symbol": symbol,
        "name": info["name"],
        "sector": info["sector"],
        "price": current,
        "change": change,
        "change_percent": change_pct,
        "open": round(current * random.uniform(0.98, 1.01), 2),
        "high": round(current * random.uniform(1.0, 1.03), 2),
        "low": round(current * random.uniform(0.97, 1.0), 2),
        "volume": random.randint(10_000_000, 80_000_000),
        "market_cap": f"{round(current * random.randint(1_000_000, 15_000_000_000) / 1_000_000_000, 2)}B",
        "pe_ratio": round(random.uniform(15, 45), 2),
        "dividend_yield": round(random.uniform(0, 3.5), 2),
        "week_52_high": round(current * random.uniform(1.1, 1.3), 2),
        "week_52_low": round(current * random.uniform(0.7, 0.9), 2),
    }


@router.get("/history/{symbol}")
def get_history(symbol: str, period: str = "1y"):
    symbol = symbol.upper()
    if symbol not in MOCK_STOCKS:
        return {"error": "Symbol not found"}

    days_map = {"1w": 7, "1m": 30, "3m": 90, "6m": 180, "1y": 365, "5y": 1825}
    days = days_map.get(period, 365)
    history = generate_history(MOCK_STOCKS[symbol]["base_price"], days, symbol)
    return {"symbol": symbol, "period": period, "data": history}


@router.get("/indicators/{symbol}")
def get_indicators(symbol: str):
    symbol = symbol.upper()
    if symbol not in MOCK_STOCKS:
        return {"error": "Symbol not found"}

    history = generate_history(MOCK_STOCKS[symbol]["base_price"], 365, symbol)
    indicators = compute_indicators(history)
    return {"symbol": symbol, "indicators": indicators}


@router.get("/recommendation/{symbol}")
def get_recommendation(symbol: str):
    symbol = symbol.upper()
    if symbol not in MOCK_STOCKS:
        return {"error": "Symbol not found"}

    history = generate_history(MOCK_STOCKS[symbol]["base_price"], 365, symbol)
    indicators = compute_indicators(history)
    seed = hash(f"{symbol}-{datetime.now(timezone.utc).strftime('%Y-%m-%d-%H')}")
    current = generate_price(MOCK_STOCKS[symbol]["base_price"], seed)
    recommendation = compute_recommendation(indicators, current)
    return {"symbol": symbol, "recommendation": recommendation}


@router.get("/market-overview")
def market_overview():
    overview = []
    for symbol, info in list(MOCK_STOCKS.items())[:8]:
        seed = hash(f"{symbol}-{datetime.now(timezone.utc).strftime('%Y-%m-%d-%H')}")
        current = generate_price(info["base_price"], seed)
        prev = generate_price(info["base_price"], seed - 1)
        change = round(current - prev, 2)
        change_pct = round((change / prev) * 100, 2)
        overview.append({
            "symbol": symbol,
            "name": info["name"],
            "price": current,
            "change": change,
            "change_percent": change_pct,
        })
    return overview
