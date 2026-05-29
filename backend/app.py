"""
Flask Backend for UAC System Capacity and Care Load Analytics
Predictive analytics for Unaccompanied Alien Children Program
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import os

# ML imports
from sklearn.ensemble import RandomForestRegressor, IsolationForest
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

app = Flask(__name__)
CORS(app)

# Global variables for models and data
data_cache = None
models = {}
scaler = None

# Column mapping for flexibility
COLUMN_MAP = {
    'date': 'Date',
    'cbp_apprehended': 'Children apprehended and placed in CBP custody',
    'cbp_custody': 'Children in CBP custody',
    'cbp_transferred': 'Children transferred out of CBP custody',
    'hhs_care': 'Children in HHS Care',
    'hhs_discharged': 'Children discharged from HHS Care'
}


def load_data():
    """Load and preprocess the UAC data"""
    global data_cache
    
    data_path = os.path.join(os.path.dirname(__file__), 'data', 'HHS_Unaccompanied_Alien_Children_Program.csv')
    
    df = pd.read_csv(data_path, thousands=',')
    df = df.dropna(how='all')
    df['Date'] = pd.to_datetime(df['Date'])
    df = df.sort_values('Date').reset_index(drop=True)
    
    numeric_cols = [
        COLUMN_MAP['cbp_apprehended'], 
        COLUMN_MAP['cbp_custody'], 
        COLUMN_MAP['cbp_transferred'],
        COLUMN_MAP['hhs_care'], 
        COLUMN_MAP['hhs_discharged']
    ]
    
    for col in numeric_cols:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0)
    
    df['total_system_load'] = df[COLUMN_MAP['cbp_custody']] + df[COLUMN_MAP['hhs_care']]
    df['net_daily_intake'] = df[COLUMN_MAP['cbp_transferred']] - df[COLUMN_MAP['hhs_discharged']]
    
    df['care_load_growth_rate'] = df['total_system_load'].pct_change() * 100
    df['care_load_growth_rate'] = df['care_load_growth_rate'].fillna(0)
    
    df['rolling_7d_load'] = df['total_system_load'].rolling(window=7, min_periods=1).mean()
    df['rolling_14d_load'] = df['total_system_load'].rolling(window=14, min_periods=1).mean()
    df['rolling_7d_intake'] = df['net_daily_intake'].rolling(window=7, min_periods=1).mean()
    
    df['volatility_7d'] = df['total_system_load'].rolling(window=7, min_periods=1).std().fillna(0)
    df['volatility_14d'] = df['total_system_load'].rolling(window=14, min_periods=1).std().fillna(0)
    
    df['backlog_accumulation'] = df['net_daily_intake'].rolling(window=7, min_periods=1).sum()
    
    df['discharge_offset_ratio'] = np.where(
        df[COLUMN_MAP['cbp_transferred']] > 0,
        df[COLUMN_MAP['hhs_discharged']] / df[COLUMN_MAP['cbp_transferred']],
        0
    )
    
    df['day_of_week'] = df['Date'].dt.dayofweek
    df['month'] = df['Date'].dt.month
    df['day_of_month'] = df['Date'].dt.day
    df['week_of_year'] = df['Date'].dt.isocalendar().week.astype(int)
    df['is_weekend'] = df['day_of_week'].isin([5, 6]).astype(int)
    
    for lag in [1, 3, 7, 14]:
        df[f'load_lag_{lag}'] = df['total_system_load'].shift(lag)
        df[f'intake_lag_{lag}'] = df['net_daily_intake'].shift(lag)
    
    df = df.fillna(0)
    data_cache = df
    
    return df


def train_models():
    """Train forecasting models"""
    global models, scaler
    
    df = load_data()
    
    feature_cols = [
        'day_of_week', 'month', 'day_of_month', 'week_of_year', 'is_weekend',
        'load_lag_1', 'load_lag_3', 'load_lag_7', 'load_lag_14',
        'intake_lag_1', 'intake_lag_3', 'intake_lag_7', 'intake_lag_14',
        'rolling_7d_load', 'rolling_14d_load', 'volatility_7d'
    ]
    
    df_ml = df.dropna(subset=feature_cols)
    
    X = df_ml[feature_cols]
    y_load = df_ml['total_system_load']
    y_intake = df_ml['net_daily_intake']
    
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    X_train, X_test, y_load_train, y_load_test = train_test_split(
        X_scaled, y_load, test_size=0.2, shuffle=False
    )
    _, _, y_intake_train, y_intake_test = train_test_split(
        X_scaled, y_intake, test_size=0.2, shuffle=False
    )
    
    # Train Random Forest for system load forecasting
    rf_load = RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42)
    rf_load.fit(X_train, y_load_train)
    models['rf_load'] = rf_load
    
    # Train Random Forest for net intake forecasting
    rf_intake = RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42)
    rf_intake.fit(X_train, y_intake_train)
    models['rf_intake'] = rf_intake
    
    # Train Linear Regression for trend analysis
    lr_load = LinearRegression()
    lr_load.fit(X_train, y_load_train)
    models['lr_load'] = lr_load
    
    # Train Isolation Forest for anomaly detection
    iso_forest = IsolationForest(contamination=0.1, random_state=42)
    iso_forest.fit(X_scaled)
    models['anomaly_detector'] = iso_forest
    
    # Calculate model metrics
    load_pred = rf_load.predict(X_test)
    intake_pred = rf_intake.predict(X_test)
    
    metrics = {
        'load_forecast': {
            'mae': float(mean_absolute_error(y_load_test, load_pred)),
            'rmse': float(np.sqrt(mean_squared_error(y_load_test, load_pred))),
            'r2': float(r2_score(y_load_test, load_pred))
        },
        'intake_forecast': {
            'mae': float(mean_absolute_error(y_intake_test, intake_pred)),
            'rmse': float(np.sqrt(mean_squared_error(y_intake_test, intake_pred))),
            'r2': float(r2_score(y_intake_test, intake_pred))
        }
    }
    
    models['metrics'] = metrics
    models['feature_cols'] = feature_cols
    
    # Feature importance
    models['feature_importance'] = dict(zip(feature_cols, rf_load.feature_importances_))
    
    return metrics


def detect_anomalies(df):
    """Detect anomalies in the data"""
    if 'anomaly_detector' not in models:
        return []
    
    feature_cols = models['feature_cols']
    df_valid = df.dropna(subset=feature_cols)
    
    if len(df_valid) == 0:
        return []
    
    X = df_valid[feature_cols]
    X_scaled = scaler.transform(X)
    
    predictions = models['anomaly_detector'].predict(X_scaled)
    anomaly_indices = df_valid.index[predictions == -1].tolist()
    
    anomalies = []
    for idx in anomaly_indices:
        row = df.loc[idx]
        anomalies.append({
            'date': row['Date'].strftime('%Y-%m-%d'),
            'total_system_load': float(row['total_system_load']),
            'net_daily_intake': float(row['net_daily_intake']),
            'cbp_custody': float(row[COLUMN_MAP['cbp_custody']]),
            'hhs_care': float(row[COLUMN_MAP['hhs_care']]),
            'type': 'High Load' if row['total_system_load'] > df['total_system_load'].mean() else 'Low Load'
        })
    
    return anomalies


def generate_forecast(days=30):
    """Generate forecast for future days"""
    if 'rf_load' not in models:
        return []
    
    df = data_cache.copy()
    last_date = df['Date'].max()
    forecasts = []
    
    feature_cols = models['feature_cols']
    
    for i in range(1, days + 1):
        forecast_date = last_date + timedelta(days=i)
        
        # Create features for forecast date
        features = {
            'day_of_week': forecast_date.weekday(),
            'month': forecast_date.month,
            'day_of_month': forecast_date.day,
            'week_of_year': forecast_date.isocalendar()[1],
            'is_weekend': 1 if forecast_date.weekday() in [5, 6] else 0
        }
        
        # Use recent data for lag features
        recent_data = df.tail(14)
        features['load_lag_1'] = recent_data['total_system_load'].iloc[-1] if len(recent_data) >= 1 else 0
        features['load_lag_3'] = recent_data['total_system_load'].iloc[-3] if len(recent_data) >= 3 else 0
        features['load_lag_7'] = recent_data['total_system_load'].iloc[-7] if len(recent_data) >= 7 else 0
        features['load_lag_14'] = recent_data['total_system_load'].iloc[-14] if len(recent_data) >= 14 else 0
        
        features['intake_lag_1'] = recent_data['net_daily_intake'].iloc[-1] if len(recent_data) >= 1 else 0
        features['intake_lag_3'] = recent_data['net_daily_intake'].iloc[-3] if len(recent_data) >= 3 else 0
        features['intake_lag_7'] = recent_data['net_daily_intake'].iloc[-7] if len(recent_data) >= 7 else 0
        features['intake_lag_14'] = recent_data['net_daily_intake'].iloc[-14] if len(recent_data) >= 14 else 0
        
        features['rolling_7d_load'] = recent_data['total_system_load'].tail(7).mean()
        features['rolling_14d_load'] = recent_data['total_system_load'].tail(14).mean()
        features['volatility_7d'] = recent_data['total_system_load'].tail(7).std()
        
        # Prepare feature vector
        X = pd.DataFrame([features])[feature_cols]
        X_scaled = scaler.transform(X)
        
        # Predict
        load_pred = models['rf_load'].predict(X_scaled)[0]
        intake_pred = models['rf_intake'].predict(X_scaled)[0]
        
        forecasts.append({
            'date': forecast_date.strftime('%Y-%m-%d'),
            'predicted_load': float(max(0, load_pred)),
            'predicted_intake': float(intake_pred),
            'lower_bound': float(max(0, load_pred * 0.92)),
            'upper_bound': float(load_pred * 1.08)
        })
    
    return forecasts


# API Routes

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})


@app.route('/api/data', methods=['GET'])
def get_data():
    """Get all processed data"""
    df = load_data()
    
    # Convert to JSON-friendly format
    records = []
    for _, row in df.iterrows():
        records.append({
            'date': row['Date'].strftime('%Y-%m-%d'),
            'cbp_apprehended': int(row[COLUMN_MAP['cbp_apprehended']]),
            'cbp_custody': int(row[COLUMN_MAP['cbp_custody']]),
            'cbp_transferred': int(row[COLUMN_MAP['cbp_transferred']]),
            'hhs_care': int(row[COLUMN_MAP['hhs_care']]),
            'hhs_discharged': int(row[COLUMN_MAP['hhs_discharged']]),
            'total_system_load': float(row['total_system_load']),
            'net_daily_intake': float(row['net_daily_intake']),
            'care_load_growth_rate': float(row['care_load_growth_rate']),
            'rolling_7d_load': float(row['rolling_7d_load']),
            'rolling_14d_load': float(row['rolling_14d_load']),
            'rolling_7d_intake': float(row['rolling_7d_intake']),
            'volatility_7d': float(row['volatility_7d']),
            'volatility_14d': float(row['volatility_14d']),
            'backlog_accumulation': float(row['backlog_accumulation']),
            'discharge_offset_ratio': float(row['discharge_offset_ratio'])
        })
    
    return jsonify({'data': records})


@app.route('/api/kpis', methods=['GET'])
def get_kpis():
    """Get Key Performance Indicators"""
    df = load_data()
    
    latest = df.iloc[-1]
    prev_week = df.iloc[-8] if len(df) > 7 else df.iloc[0]
    
    # Calculate backlog days (consecutive days of positive net intake)
    backlog_days = 0
    for i in range(len(df) - 1, -1, -1):
        if df.iloc[i]['net_daily_intake'] > 0:
            backlog_days += 1
        else:
            break
    
    kpis = {
        'total_system_load': int(latest['total_system_load']),
        'cbp_custody': int(latest[COLUMN_MAP['cbp_custody']]),
        'hhs_care': int(latest[COLUMN_MAP['hhs_care']]),
        'avg_net_intake': float(df['net_daily_intake'].tail(30).mean()),
        'rolling_7d_avg': float(df['rolling_7d_load'].iloc[-1]),
        'avg_discharge_rate': float(df[COLUMN_MAP['hhs_discharged']].tail(30).mean()),
        'volatility_index': float(df['volatility_7d'].iloc[-1]),
        'backlog_days': backlog_days,
        'load_change_7d': float(
            ((latest['total_system_load'] - prev_week['total_system_load']) / 
             prev_week['total_system_load'] * 100) if prev_week['total_system_load'] > 0 else 0
        )
    }
    
    return jsonify(kpis)


@app.route('/api/forecast', methods=['GET'])
def get_forecast():
    """Get system load forecast"""
    days = request.args.get('days', 30, type=int)
    
    if 'rf_load' not in models:
        train_models()
    
    forecasts = generate_forecast(days)
    
    return jsonify({
        'forecast': forecasts,
        'model_metrics': models.get('metrics', {}),
        'feature_importance': models.get('feature_importance', {})
    })


@app.route('/api/anomalies', methods=['GET'])
def get_anomalies():
    """Get detected anomalies"""
    if 'anomaly_detector' not in models:
        train_models()
    
    df = load_data()
    anomalies = detect_anomalies(df)
    
    return jsonify({
        'anomalies': anomalies,
        'total_count': len(anomalies)
    })


@app.route('/api/trends', methods=['GET'])
def get_trends():
    """Get trend analysis"""
    df = load_data()
    
    # Monthly aggregation
    df['month_year'] = df['Date'].dt.to_period('M')
    monthly = df.groupby('month_year').agg({
        'total_system_load': ['mean', 'max'],
        'net_daily_intake': 'mean',
        COLUMN_MAP['hhs_discharged']: 'sum'
    }).reset_index()
    
    monthly.columns = ['month', 'avg_load', 'max_load', 'avg_net_intake', 'total_discharges']
    
    monthly_data = []
    for _, row in monthly.iterrows():
        monthly_data.append({
            'month': str(row['month']),
            'avg_load': float(row['avg_load']),
            'max_load': float(row['max_load']),
            'avg_net_intake': float(row['avg_net_intake']),
            'total_discharges': int(row['total_discharges'])
        })
    
    return jsonify({'monthly': monthly_data})


@app.route('/api/stress-periods', methods=['GET'])
def get_stress_periods():
    """Identify periods of capacity strain"""
    df = load_data()
    
    # Define stress threshold (load > 75th percentile)
    threshold = df['total_system_load'].quantile(0.75)
    avg_load = df['total_system_load'].mean()
    
    stress_periods = []
    in_stress = False
    start_date = None
    period_data = []
    
    for _, row in df.iterrows():
        if row['total_system_load'] > threshold:
            if not in_stress:
                in_stress = True
                start_date = row['Date']
                period_data = []
            period_data.append(row)
        elif in_stress:
            in_stress = False
            if len(period_data) >= 3:  # Only report if at least 3 days
                period_df = pd.DataFrame(period_data)
                max_load = float(period_df['total_system_load'].max())
                avg_period_load = float(period_df['total_system_load'].mean())
                
                # Determine severity
                if max_load > avg_load * 1.3:
                    severity = 'High'
                elif max_load > avg_load * 1.15:
                    severity = 'Medium'
                else:
                    severity = 'Low'
                
                stress_periods.append({
                    'start_date': start_date.strftime('%Y-%m-%d'),
                    'end_date': row['Date'].strftime('%Y-%m-%d'),
                    'duration': len(period_data),
                    'avg_load': avg_period_load,
                    'max_load': max_load,
                    'avg_net_intake': float(period_df['net_daily_intake'].mean()),
                    'severity': severity,
                    'reason': 'High system load' if avg_period_load > threshold else 'Elevated intake'
                })
    
    # Handle if still in stress at end
    if in_stress and len(period_data) >= 3:
        period_df = pd.DataFrame(period_data)
        max_load = float(period_df['total_system_load'].max())
        avg_period_load = float(period_df['total_system_load'].mean())
        
        if max_load > avg_load * 1.3:
            severity = 'High'
        elif max_load > avg_load * 1.15:
            severity = 'Medium'
        else:
            severity = 'Low'
        
        stress_periods.append({
            'start_date': start_date.strftime('%Y-%m-%d'),
            'end_date': df['Date'].max().strftime('%Y-%m-%d'),
            'duration': len(period_data),
            'avg_load': avg_period_load,
            'max_load': max_load,
            'avg_net_intake': float(period_df['net_daily_intake'].mean()),
            'severity': severity,
            'reason': 'Ongoing high load'
        })
    
    return jsonify({'stress_periods': stress_periods})


@app.route('/api/summary', methods=['GET'])
def get_summary():
    """Get executive summary statistics"""
    df = load_data()
    
    summary = {
        'data_range': {
            'start': df['Date'].min().strftime('%Y-%m-%d'),
            'end': df['Date'].max().strftime('%Y-%m-%d'),
            'total_days': len(df)
        },
        'system_load': {
            'current': float(df['total_system_load'].iloc[-1]),
            'average': float(df['total_system_load'].mean()),
            'max': float(df['total_system_load'].max()),
            'min': float(df['total_system_load'].min()),
            'std': float(df['total_system_load'].std())
        },
        'cbp_metrics': {
            'total_apprehensions': int(df[COLUMN_MAP['cbp_apprehended']].sum()),
            'avg_daily_apprehensions': float(df[COLUMN_MAP['cbp_apprehended']].mean()),
            'avg_custody_load': float(df[COLUMN_MAP['cbp_custody']].mean())
        },
        'hhs_metrics': {
            'total_discharges': int(df[COLUMN_MAP['hhs_discharged']].sum()),
            'avg_daily_discharges': float(df[COLUMN_MAP['hhs_discharged']].mean()),
            'avg_care_load': float(df[COLUMN_MAP['hhs_care']].mean())
        },
        'flow_balance': {
            'net_intake_total': float(df['net_daily_intake'].sum()),
            'avg_daily_net_intake': float(df['net_daily_intake'].mean()),
            'positive_intake_days': int((df['net_daily_intake'] > 0).sum()),
            'negative_intake_days': int((df['net_daily_intake'] < 0).sum())
        }
    }
    
    return jsonify(summary)


# Initialize on startup
@app.before_request
def initialize():
    """Initialize data and models on first request"""
    global data_cache
    if data_cache is None:
        load_data()


if __name__ == '__main__':
    print("Loading data and training models...")
    load_data()
    train_models()
    print("Server ready. Starting on http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
