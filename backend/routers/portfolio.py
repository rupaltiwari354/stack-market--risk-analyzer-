from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models import Portfolio, User
from schemas import PortfolioCreate, PortfolioResponse
from auth_utils import require_user

router = APIRouter()


@router.get("/", response_model=List[PortfolioResponse])
def get_portfolio(user: User = Depends(require_user), db: Session = Depends(get_db)):
    return db.query(Portfolio).filter(Portfolio.user_id == user.id).all()


@router.post("/", response_model=PortfolioResponse)
def add_to_portfolio(item: PortfolioCreate, user: User = Depends(require_user), db: Session = Depends(get_db)):
    portfolio = Portfolio(
        user_id=user.id,
        symbol=item.symbol.upper(),
        company_name=item.company_name,
        shares=item.shares,
        buy_price=item.buy_price,
    )
    db.add(portfolio)
    db.commit()
    db.refresh(portfolio)
    return portfolio


@router.delete("/{item_id}")
def remove_from_portfolio(item_id: int, user: User = Depends(require_user), db: Session = Depends(get_db)):
    item = db.query(Portfolio).filter(Portfolio.id == item_id, Portfolio.user_id == user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Portfolio item not found")
    db.delete(item)
    db.commit()
    return {"message": "Removed from portfolio"}
