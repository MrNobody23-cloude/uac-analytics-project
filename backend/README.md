# UAC System Capacity & Care Load Analytics - Backend

## Overview
This is the Flask backend for the UAC System Analytics dashboard. It provides ML-powered analytics including:

- **Data Processing**: Load and process UAC data with derived metrics
- **Forecasting**: Random Forest models for system load and intake prediction
- **Anomaly Detection**: Isolation Forest algorithm for detecting unusual patterns
- **Trend Analysis**: Monthly and weekly aggregations
- **Stress Period Detection**: Identifies capacity strain periods

## Tech Stack
- **Flask**: Web framework
- **Pandas**: Data manipulation
- **Scikit-learn**: Machine learning models
- **NumPy**: Numerical computations

## Installation

```bash
cd backend
pip install -r requirements.txt
```

## Running the Server

```bash
python app.py
```

The server will run on `http://localhost:5000`

## API Endpoints

### Health Check
- `GET /api/health` - Check server status

### Data Endpoints
- `GET /api/data` - Get all processed data
- `GET /api/data/range?start=YYYY-MM-DD&end=YYYY-MM-DD` - Get data for date range

### KPIs & Metrics
- `GET /api/kpis` - Get current KPIs
- `GET /api/summary` - Get executive summary statistics

### ML Endpoints
- `POST /api/train` - Train ML models
- `GET /api/forecast?days=30` - Get system load forecast
- `GET /api/anomalies` - Get detected anomalies
- `GET /api/model-info` - Get model information

### Analysis Endpoints
- `GET /api/trends` - Get trend analysis
- `GET /api/stress-periods` - Get stress period analysis

## Data File
Replace `data/uac_data.csv` with your actual data file. The CSV should have the following columns:

| Column | Description |
|--------|-------------|
| Date | Reporting date (YYYY-MM-DD) |
| Children apprehended and placed in CBP custody | Daily intake volume |
| Children in CBP custody | Active CBP care load |
| Children transferred out of CBP custody | Flow into HHS system |
| Children in HHS Care | Active HHS care load |
| Children discharged from HHS Care | Successful sponsor placements |

## ML Models

### System Load Forecasting
- **Algorithm**: Random Forest Regressor
- **Features**: Temporal features (day of week, month), lag features, rolling averages
- **Output**: Predicted total system load

### Anomaly Detection
- **Algorithm**: Isolation Forest
- **Contamination**: 10%
- **Purpose**: Detect unusual load patterns

## Derived Metrics
- **Total System Load**: CBP Custody + HHS Care
- **Net Daily Intake**: Transfers into HHS − Discharges from HHS
- **Care Load Growth Rate**: Day-over-day percentage change
- **Backlog Indicator**: Sustained positive net intake over time
- **Discharge Offset Ratio**: Discharges / Transfers
