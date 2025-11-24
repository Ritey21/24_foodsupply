# Food Supply Chain Management System

A multi-dashboard web application connecting Producers, Supermarkets, and Local Markets (Kirana shops) to optimize food distribution and reduce wastage.

## Features

### 🏭 Producer Dashboard
- User registration and authentication
- Stock upload with CSV/Excel support
- Product management (name, category, quantity, price, dates)
- Upload history tracking

### 🏪 Supermarket Dashboard
- Sales analytics and reporting
- Inventory tracking with wastage analysis
- Customer feedback insights
- Near-expiry redistribution alerts (3-day threshold)
- Automated discount pricing for redistribution

### 🏬 Local Market Dashboard
- Daily sales and purchase entry
- Profit calculator (Revenue - Procurement Cost)
- Discounted stock recommendations
- Supplier performance tracking

## Tech Stack

- **Frontend**: React + Tailwind CSS + Recharts
- **Backend**: FastAPI (Python) with JWT authentication
- **Storage**: CSV files (upgradeable to databases)
- **Authentication**: Role-based registration system

## Installation

1. Clone the repository
2. Install backend dependencies: `pip install -r backend/requirements.txt`
3. Install frontend dependencies: `npm install` (in frontend directory)
4. Run backend: `uvicorn main:app --reload`
5. Run frontend: `npm start`

## Data Sources

- Supermarket sales and inventory data
- Local market transaction records
- Producer stock uploads
- Customer feedback scores

## Redistribution Algorithm

- Detects products expiring within 3 days
- Calculates optimal discount percentages
- Matches supply with local market demand
- Reduces food wastage through smart distribution
