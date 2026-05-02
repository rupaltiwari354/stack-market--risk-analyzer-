from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models import Alert, User
from schemas import AlertCreate, AlertResponse
from auth_utils import require_user

router = APIRouter()


@router.get("/", response_model=List[AlertResponse])
def get_alerts(user: User = Depends(require_user), db: Session = Depends(get_db)):
    return db.query(Alert).filter(Alert.user_id == user.id).all()


@router.post("/", response_model=AlertResponse)
def create_alert(alert_data: AlertCreate, user: User = Depends(require_user), db: Session = Depends(get_db)):
    alert = Alert(
        user_id=user.id,
        symbol=alert_data.symbol.upper(),
        target_price=alert_data.target_price,
        condition=alert_data.condition,
    )
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return alert


@router.delete("/{alert_id}")
def delete_alert(alert_id: int, user: User = Depends(require_user), db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id, Alert.user_id == user.id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    db.delete(alert)
    db.commit()
    return {"message": "Alert deleted"}


@router.put("/{alert_id}/toggle")
def toggle_alert(alert_id: int, user: User = Depends(require_user), db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id, Alert.user_id == user.id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.is_active = not alert.is_active
    db.commit()
    return {"message": "Alert toggled", "is_active": alert.is_active}
