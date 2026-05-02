import io
import csv
import json
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from database import get_db
from models import Portfolio, User
from auth_utils import require_user

router = APIRouter()


@router.get("/export")
def export_report(
    format: str = Query("csv", regex="^(csv|json)$"),
    user: User = Depends(require_user),
    db: Session = Depends(get_db),
):
    items = db.query(Portfolio).filter(Portfolio.user_id == user.id).all()

    if format == "csv":
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["Symbol", "Company", "Shares", "Buy Price", "Buy Date", "Total Invested"])
        for item in items:
            writer.writerow([
                item.symbol,
                item.company_name or "",
                item.shares,
                item.buy_price,
                item.buy_date.strftime("%Y-%m-%d") if item.buy_date else "",
                round(item.shares * item.buy_price, 2),
            ])
        output.seek(0)
        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename=portfolio_report_{datetime.now(timezone.utc).strftime('%Y%m%d')}.csv"},
        )

    data = []
    for item in items:
        data.append({
            "symbol": item.symbol,
            "company_name": item.company_name,
            "shares": item.shares,
            "buy_price": item.buy_price,
            "buy_date": item.buy_date.strftime("%Y-%m-%d") if item.buy_date else None,
            "total_invested": round(item.shares * item.buy_price, 2),
        })

    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "user": user.username,
        "total_items": len(data),
        "total_invested": sum(d["total_invested"] for d in data),
        "holdings": data,
    }

    output = io.StringIO()
    json.dump(report, output, indent=2)
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="application/json",
        headers={"Content-Disposition": f"attachment; filename=portfolio_report_{datetime.now(timezone.utc).strftime('%Y%m%d')}.json"},
    )
