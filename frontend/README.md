# UAC System Capacity and Care Load Analytics

A comprehensive analytics dashboard for monitoring the Unaccompanied Alien Children (UAC) Program system capacity and care load. This project provides predictive analytics, anomaly detection, and trend analysis for data-driven decision making.

## Project Structure

```
├── backend/
│   ├── app.py              # Flask API with ML models
│   ├── requirements.txt    # Python dependencies
│   ├── data/
│   │   └── uac_data.csv    # Dataset (replace with your data)
│   └── README.md           # Backend documentation
├── src/
│   ├── App.jsx             # Main React component
│   ├── main.jsx            # Entry point
│   ├── index.css           # Global styles
│   ├── api/
│   │   └── apiService.js   # API client
│   └── components/         # React components
├── index.html              # HTML template
└── README.md               # This file
```

## Features

### Dashboard Tabs

1. **Overview** - Key performance indicators, system load charts, CBP vs HHS comparison
2. **Analysis** - Net intake analysis, volatility tracking, stress period identification
3. **Forecast** - 30-day system load predictions with confidence intervals
4. **Anomalies** - Detected unusual patterns and stress periods
5. **Reports** - Executive summary with insights and recommendations

### Key Metrics

- Total System Load (CBP + HHS)
- Net Daily Intake (Transfers - Discharges)
- Care Load Volatility Index
- Backlog Accumulation Rate
- Discharge Offset Ratio

### Machine Learning Models

- **Random Forest Regressor** - System load and net intake forecasting
- **Isolation Forest** - Anomaly detection
- **Linear Regression** - Trend analysis

## Dataset Format

The CSV file should have the following columns:

| Column | Description |
|--------|-------------|
| Date | Reporting date (YYYY-MM-DD) |
| Children apprehended and placed in CBP custody | Daily intake volume |
| Children in CBP custody | Active CBP care load |
| Children transferred out of CBP custody | Flow into HHS system |
| Children in HHS Care | Active HHS care load |
| Children discharged from HHS Care | Successful sponsor placements |

## Installation

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
python app.py
```

The backend will start on http://localhost:5000

### Frontend Setup

```bash
npm install
npm run dev
```

The frontend will start on http://localhost:5173

### Production Build

```bash
npm run build
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| /api/health | GET | Health check |
| /api/data | GET | Get all processed data |
| /api/kpis | GET | Get key performance indicators |
| /api/forecast | GET | Get system load forecast |
| /api/anomalies | GET | Get detected anomalies |
| /api/trends | GET | Get trend analysis |
| /api/stress-periods | GET | Get capacity stress periods |
| /api/summary | GET | Get executive summary |

## Replacing the Dataset

1. Prepare your CSV file with the required columns
2. Replace `backend/data/uac_data.csv` with your file
3. Restart the backend server

## Technology Stack

### Frontend
- React 18
- Recharts (data visualization)
- Tailwind CSS (styling)
- Vite (build tool)

### Backend
- Flask (web framework)
- Pandas (data processing)
- Scikit-learn (machine learning)
- NumPy (numerical computing)

## License

This project is for educational and analytical purposes.
