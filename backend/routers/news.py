import random
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Query

router = APIRouter()

MOCK_NEWS = [
    {"title": "Tech Giants Report Record Earnings", "source": "Financial Times", "category": "earnings"},
    {"title": "Federal Reserve Signals Interest Rate Decision", "source": "Reuters", "category": "economy"},
    {"title": "AI Stocks Surge on New Chip Announcements", "source": "Bloomberg", "category": "technology"},
    {"title": "Oil Prices Drop Amid Global Supply Concerns", "source": "CNBC", "category": "commodities"},
    {"title": "Cryptocurrency Market Sees Massive Volatility", "source": "CoinDesk", "category": "crypto"},
    {"title": "New Regulations Impact Banking Sector", "source": "Wall Street Journal", "category": "regulation"},
    {"title": "Electric Vehicle Sales Hit All-Time High", "source": "Reuters", "category": "automotive"},
    {"title": "Healthcare Stocks Rally on Drug Approval News", "source": "MarketWatch", "category": "healthcare"},
    {"title": "Supply Chain Disruptions Affect Consumer Goods", "source": "Bloomberg", "category": "supply-chain"},
    {"title": "Real Estate Market Shows Signs of Recovery", "source": "Financial Times", "category": "real-estate"},
    {"title": "Semiconductor Shortage Expected to Ease", "source": "TechCrunch", "category": "technology"},
    {"title": "Major Merger Announced in Telecom Sector", "source": "CNBC", "category": "mergers"},
    {"title": "Green Energy Investments Reach New Milestone", "source": "Reuters", "category": "energy"},
    {"title": "Retail Earnings Surprise Analysts", "source": "MarketWatch", "category": "earnings"},
    {"title": "Global Trade Tensions Impact Markets", "source": "Bloomberg", "category": "geopolitics"},
]

STOCK_NEWS = {
    "AAPL": [
        {"title": "Apple Unveils Next Generation iPhone with AI Features", "source": "TechCrunch"},
        {"title": "Apple Services Revenue Hits Record Quarter", "source": "Bloomberg"},
        {"title": "Apple Vision Pro Sales Exceed Expectations", "source": "CNBC"},
    ],
    "GOOGL": [
        {"title": "Google Cloud Revenue Growth Accelerates", "source": "Reuters"},
        {"title": "Alphabet AI Research Breakthrough Announced", "source": "Wired"},
    ],
    "MSFT": [
        {"title": "Microsoft Azure Gains Market Share", "source": "Financial Times"},
        {"title": "Microsoft Copilot Adoption Surges in Enterprise", "source": "Bloomberg"},
    ],
    "TSLA": [
        {"title": "Tesla Expands Supercharger Network Globally", "source": "Reuters"},
        {"title": "Tesla Cybertruck Deliveries Ramp Up", "source": "CNBC"},
    ],
    "NVDA": [
        {"title": "NVIDIA Dominates AI Chip Market", "source": "Bloomberg"},
        {"title": "NVIDIA Data Center Revenue Doubles Year-Over-Year", "source": "MarketWatch"},
    ],
}


@router.get("/")
def get_news(symbol: str = Query(None), category: str = Query(None)):
    now = datetime.now(timezone.utc)
    results = []

    if symbol and symbol.upper() in STOCK_NEWS:
        for i, article in enumerate(STOCK_NEWS[symbol.upper()]):
            random.seed(hash(f"{symbol}-{i}"))
            results.append({
                "id": i + 1,
                "title": article["title"],
                "source": article["source"],
                "category": "stock-specific",
                "symbol": symbol.upper(),
                "published_at": (now - timedelta(hours=random.randint(1, 72))).isoformat(),
                "summary": f"Latest developments regarding {symbol.upper()} stock performance and company news.",
                "url": "#",
                "sentiment": random.choice(["positive", "neutral", "negative"]),
            })

    for i, article in enumerate(MOCK_NEWS):
        if category and article["category"] != category:
            continue
        random.seed(hash(f"news-{i}"))
        results.append({
            "id": 100 + i,
            "title": article["title"],
            "source": article["source"],
            "category": article["category"],
            "symbol": None,
            "published_at": (now - timedelta(hours=random.randint(1, 168))).isoformat(),
            "summary": f"Comprehensive coverage of {article['title'].lower()}.",
            "url": "#",
            "sentiment": random.choice(["positive", "neutral", "negative"]),
        })

    results.sort(key=lambda x: x["published_at"], reverse=True)
    return results[:20]
