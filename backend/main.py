from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import pandas as pd
import os
from datetime import datetime, timedelta
from jose import jwt, JWTError
from passlib.context import CryptContext
import json

app = FastAPI(title="Food Supply Chain Management System")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost",
        "http://127.0.0.1",
    ],
    # Correct regex to match localhost with optional port
    allow_origin_regex=r"^http://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
SECRET_KEY = "your-secret-key-here"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Data models
class UserRegistration(BaseModel):
    username: str
    email: str
    password: str
    role: str  # "producer", "supermarket", "local_market"
    company_name: Optional[str] = None

class UserLogin(BaseModel):
    username: str
    password: str

class StockUpload(BaseModel):
    product_name: str
    category: str
    quantity: int
    price_per_unit: float
    manufacturing_date: str
    expiry_date: str
    storage_type: str

# User storage (in production, use a proper database)
users_db = {}

# Helper functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        return username
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

# Routes
@app.get("/")
async def root():
    return {"message": "Food Supply Chain Management System API"}

@app.post("/register")
async def register(user: UserRegistration):
    if user.username in users_db:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    hashed_password = get_password_hash(user.password)
    users_db[user.username] = {
        "username": user.username,
        "email": user.email,
        "hashed_password": hashed_password,
        "role": user.role,
        "company_name": user.company_name,
        "created_at": datetime.now().isoformat()
    }
    
    return {"message": "User registered successfully"}

@app.post("/login")
async def login(user: UserLogin):
    if user.username not in users_db:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    stored_user = users_db[user.username]
    if not verify_password(user.password, stored_user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username, "role": stored_user["role"]}, 
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": stored_user["role"],
        "username": user.username
    }

@app.get("/profile")
async def get_profile(current_user: str = Depends(get_current_user)):
    if current_user not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_data = users_db[current_user].copy()
    del user_data["hashed_password"]
    return user_data

# Producer routes
@app.post("/producer/upload-stock")
async def upload_stock(stock: StockUpload, current_user: str = Depends(get_current_user)):
    # Verify user is a producer
    user_data = users_db.get(current_user)
    if not user_data or user_data["role"] != "producer":
        raise HTTPException(status_code=403, detail="Access denied. Producer role required.")
    
    # Prepare data for CSV
    new_row = {
        "Date": datetime.now().strftime("%Y-%m-%d"),
        "Producer": current_user,
        "Product_Name": stock.product_name,
        "Category": stock.category,
        "Quantity_Available": stock.quantity,
        "Price_per_Unit": stock.price_per_unit,
        "Manufacturing_Date": stock.manufacturing_date,
        "Expiry_Date": stock.expiry_date,
        "Storage_Type": stock.storage_type,
        "Status": "Available"
    }
    
    # Append to producer_stock.csv
    csv_path = "../data/producer_stock.csv"
    if os.path.exists(csv_path):
        df = pd.read_csv(csv_path)
        df = pd.concat([df, pd.DataFrame([new_row])], ignore_index=True)
    else:
        df = pd.DataFrame([new_row])
    
    df.to_csv(csv_path, index=False)
    
    return {"message": "Stock uploaded successfully", "data": new_row}

@app.get("/producer/stock-history")
async def get_stock_history(current_user: str = Depends(get_current_user)):
    user_data = users_db.get(current_user)
    if not user_data or user_data["role"] != "producer":
        raise HTTPException(status_code=403, detail="Access denied. Producer role required.")
    
    csv_path = "../data/producer_stock.csv"
    if not os.path.exists(csv_path):
        return {"history": []}
    
    df = pd.read_csv(csv_path)
    user_history = df[df["Producer"] == current_user].to_dict("records")
    
    return {"history": user_history}

# Supermarket routes
@app.get("/supermarket/dashboard")
async def get_supermarket_dashboard(current_user: str = Depends(get_current_user)):
    user_data = users_db.get(current_user)
    if not user_data or user_data["role"] != "supermarket":
        raise HTTPException(status_code=403, detail="Access denied. Supermarket role required.")
    
    # Load supermarket data
    mock_data = pd.read_csv("../data/MOCK_DATA.csv")
    
    # Calculate analytics
    total_revenue = mock_data["Revenue"].sum()
    total_wastage = mock_data["Wastage_Units"].sum()
    avg_feedback = mock_data["Feedback_Score"].mean()
    
    # Near expiry items (3 days threshold)
    mock_data["Expiry_Date"] = pd.to_datetime(mock_data["Expiry_Date"])
    today = datetime.now()
    threshold_date = today + timedelta(days=3)
    
    near_expiry = mock_data[mock_data["Expiry_Date"] <= threshold_date]
    
    return {
        "analytics": {
            "total_revenue": total_revenue,
            "total_wastage": total_wastage,
            "avg_feedback": avg_feedback,
            "near_expiry_count": len(near_expiry)
        },
        "near_expiry_items": near_expiry.to_dict("records"),
        "recent_sales": mock_data.head(10).to_dict("records")
    }

# Local Market routes
@app.get("/local-market/dashboard")
async def get_local_market_dashboard(current_user: str = Depends(get_current_user)):
    user_data = users_db.get(current_user)
    if not user_data or user_data["role"] != "local_market":
        raise HTTPException(status_code=403, detail="Access denied. Local market role required.")
    
    # Load local market data
    shakti_data = pd.read_csv("../data/shakti_general_store_sales.csv")
    
    # Calculate analytics
    total_revenue = shakti_data["Revenue (₹)"].sum()
    total_wastage = shakti_data["Wastage_Units"].sum()
    avg_feedback = shakti_data["Feedback_Score"].mean()
    
    # Calculate profit (assuming 30% margin)
    estimated_cost = total_revenue * 0.7
    profit = total_revenue - estimated_cost
    
    return {
        "analytics": {
            "total_revenue": total_revenue,
            "total_wastage": total_wastage,
            "avg_feedback": avg_feedback,
            "estimated_profit": profit
        },
        "recent_sales": shakti_data.head(10).to_dict("records"),
        "recommendations": []  # Will be populated by redistribution algorithm
    }

@app.get("/redistribution/suggestions")
async def get_redistribution_suggestions():
    # Load supermarket data to find near-expiry items
    mock_data = pd.read_csv("../data/MOCK_DATA.csv")
    mock_data["Expiry_Date"] = pd.to_datetime(mock_data["Expiry_Date"])
    
    today = datetime.now()
    threshold_date = today + timedelta(days=3)
    
    near_expiry = mock_data[mock_data["Expiry_Date"] <= threshold_date].copy()
    
    # Calculate discount percentage based on days to expiry
    near_expiry["Days_to_Expiry"] = (near_expiry["Expiry_Date"] - today).dt.days
    near_expiry["Discount_Percent"] = near_expiry["Days_to_Expiry"].apply(
        lambda x: 50 if x <= 1 else 30 if x <= 2 else 15
    )
    near_expiry["Discounted_Price"] = near_expiry["Price_per_Unit"] * (1 - near_expiry["Discount_Percent"] / 100)
    
    return {
        "suggestions": near_expiry.to_dict("records"),
        "total_items": len(near_expiry),
        "potential_savings": (near_expiry["Price_per_Unit"] - near_expiry["Discounted_Price"]).sum()
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
