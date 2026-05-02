from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional


class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    full_name: Optional[str] = None


class UserLogin(BaseModel):
    username: str
    password: str


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    full_name: Optional[str]
    language: str
    theme: str
    created_at: datetime

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    language: Optional[str] = None
    theme: Optional[str] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


class PortfolioCreate(BaseModel):
    symbol: str
    company_name: Optional[str] = None
    shares: float
    buy_price: float


class PortfolioResponse(BaseModel):
    id: int
    symbol: str
    company_name: Optional[str]
    shares: float
    buy_price: float
    buy_date: datetime

    class Config:
        from_attributes = True


class AlertCreate(BaseModel):
    symbol: str
    target_price: float
    condition: str


class AlertResponse(BaseModel):
    id: int
    symbol: str
    target_price: float
    condition: str
    is_active: bool
    triggered: bool
    created_at: datetime

    class Config:
        from_attributes = True
