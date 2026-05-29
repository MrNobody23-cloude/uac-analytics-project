const API_BASE_URL = 'http://localhost:5000/api';

// Helper function for fetch with timeout
const fetchWithTimeout = async (url, options = {}, timeout = 5000) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
};

// Check backend health
export const checkHealth = async () => {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/health`);
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Backend not responding');
  } catch (error) {
    console.log('Backend unavailable, using demo data');
    return { status: 'demo' };
  }
};

// Fetch main data
export const fetchData = async (params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetchWithTimeout(`${API_BASE_URL}/data?${queryString}`);
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch data');
  } catch (error) {
    console.log('Using demo data for main dataset');
    return { data: generateDemoData() };
  }
};

// Fetch KPIs
export const fetchKPIs = async () => {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/kpis`);
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch KPIs');
  } catch (error) {
    console.log('Using demo KPIs');
    return generateDemoKPIs();
  }
};

// Fetch forecast
export const fetchForecast = async (days = 30) => {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/forecast?days=${days}`);
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch forecast');
  } catch (error) {
    console.log('Using demo forecast');
    return generateDemoForecast();
  }
};

// Fetch anomalies
export const fetchAnomalies = async () => {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/anomalies`);
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch anomalies');
  } catch (error) {
    console.log('Using demo anomalies');
    return { anomalies: generateDemoAnomalies() };
  }
};

// Fetch trends
export const fetchTrends = async () => {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/trends`);
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch trends');
  } catch (error) {
    console.log('Using demo trends');
    return generateDemoTrends();
  }
};

// Fetch stress periods
export const fetchStressPeriods = async () => {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/stress-periods`);
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch stress periods');
  } catch (error) {
    console.log('Using demo stress periods');
    return { stress_periods: generateDemoStressPeriods() };
  }
};

// Fetch summary
export const fetchSummary = async () => {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/summary`);
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch summary');
  } catch (error) {
    console.log('Using demo summary');
    return generateDemoSummary();
  }
};

// Demo data generators
function generateDemoData() {
  const data = [];
  const startDate = new Date('2023-01-01');
  let cbpCustody = 350;
  let hhsCare = 4500;
  
  for (let i = 0; i < 365; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    
    const apprehended = Math.floor(150 + Math.random() * 100 + (isWeekend ? -30 : 20));
    const transferred = Math.floor(apprehended * (0.85 + Math.random() * 0.1));
    const discharged = Math.floor(transferred * (0.9 + Math.random() * 0.15));
    
    cbpCustody = Math.max(200, cbpCustody + apprehended - transferred + Math.floor(Math.random() * 20 - 10));
    hhsCare = Math.max(3000, hhsCare + transferred - discharged + Math.floor(Math.random() * 30 - 15));
    
    const totalLoad = cbpCustody + hhsCare;
    const netIntake = transferred - discharged;
    
    data.push({
      date: date.toISOString().split('T')[0],
      cbp_apprehended: apprehended,
      cbp_custody: cbpCustody,
      cbp_transferred: transferred,
      hhs_care: hhsCare,
      hhs_discharged: discharged,
      total_system_load: totalLoad,
      net_daily_intake: netIntake,
      rolling_7d_load: totalLoad,
      rolling_7d_intake: netIntake,
      volatility_7d: Math.random() * 100,
      volatility_14d: Math.random() * 80,
      backlog_accumulation: Math.random() * 50
    });
  }
  
  // Calculate rolling averages
  for (let i = 6; i < data.length; i++) {
    data[i].rolling_7d_load = data.slice(i - 6, i + 1).reduce((a, b) => a + b.total_system_load, 0) / 7;
    data[i].rolling_7d_intake = data.slice(i - 6, i + 1).reduce((a, b) => a + b.net_daily_intake, 0) / 7;
  }
  
  return data;
}

function generateDemoKPIs() {
  return {
    total_system_load: 5234,
    cbp_custody: 412,
    hhs_care: 4822,
    avg_net_intake: 2.3,
    rolling_7d_avg: 5180,
    avg_discharge_rate: 185,
    volatility_index: 67.4,
    backlog_days: 14,
    load_change_7d: 1.8
  };
}

function generateDemoForecast() {
  const forecast = [];
  const startDate = new Date();
  let baseLoad = 5200;
  
  for (let i = 1; i <= 30; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    
    const trend = Math.sin(i / 10) * 100;
    const noise = Math.random() * 50 - 25;
    const predictedLoad = baseLoad + trend + noise;
    
    forecast.push({
      date: date.toISOString().split('T')[0],
      predicted_load: Math.round(predictedLoad),
      lower_bound: Math.round(predictedLoad - 150),
      upper_bound: Math.round(predictedLoad + 150),
      predicted_intake: Math.round(Math.random() * 20 - 5)
    });
  }
  
  return {
    forecast,
    model_metrics: {
      load_forecast: { mae: 45.2, rmse: 62.8, r2: 0.89 },
      intake_forecast: { mae: 8.3, rmse: 11.2, r2: 0.76 }
    },
    feature_importance: {
      'load_lag_1': 0.28,
      'rolling_7d_load': 0.22,
      'load_lag_7': 0.15,
      'month': 0.10,
      'day_of_week': 0.08,
      'volatility_7d': 0.07,
      'intake_lag_1': 0.05,
      'week_of_year': 0.03,
      'is_weekend': 0.02
    }
  };
}

function generateDemoAnomalies() {
  const anomalies = [];
  const dates = ['2023-03-15', '2023-05-22', '2023-07-08', '2023-09-14', '2023-11-28'];
  
  dates.forEach(date => {
    anomalies.push({
      date,
      total_system_load: 5800 + Math.floor(Math.random() * 500),
      net_daily_intake: 45 + Math.floor(Math.random() * 30),
      cbp_custody: 500 + Math.floor(Math.random() * 100),
      hhs_care: 5200 + Math.floor(Math.random() * 400),
      type: Math.random() > 0.5 ? 'High Load' : 'Unusual Pattern'
    });
  });
  
  return anomalies;
}

function generateDemoTrends() {
  const months = [
    'Jan 2023', 'Feb 2023', 'Mar 2023', 'Apr 2023', 'May 2023', 'Jun 2023',
    'Jul 2023', 'Aug 2023', 'Sep 2023', 'Oct 2023', 'Nov 2023', 'Dec 2023'
  ];
  
  return {
    monthly: months.map(month => ({
      month,
      avg_load: 4800 + Math.floor(Math.random() * 600),
      max_load: 5400 + Math.floor(Math.random() * 400),
      avg_net_intake: Math.random() * 20 - 5,
      total_discharges: 5000 + Math.floor(Math.random() * 1000)
    }))
  };
}

function generateDemoStressPeriods() {
  return [
    {
      start_date: '2023-03-10',
      end_date: '2023-03-25',
      duration: 15,
      avg_load: 5650,
      max_load: 5890,
      avg_net_intake: 28.5,
      severity: 'High',
      reason: 'Sustained high intake'
    },
    {
      start_date: '2023-07-01',
      end_date: '2023-07-12',
      duration: 11,
      avg_load: 5420,
      max_load: 5610,
      avg_net_intake: 18.2,
      severity: 'Medium',
      reason: 'Elevated transfers'
    },
    {
      start_date: '2023-09-08',
      end_date: '2023-09-18',
      duration: 10,
      avg_load: 5380,
      max_load: 5540,
      avg_net_intake: 15.8,
      severity: 'Medium',
      reason: 'Discharge backlog'
    }
  ];
}

function generateDemoSummary() {
  return {
    data_range: {
      start: '2023-01-01',
      end: '2023-12-31',
      total_days: 365
    },
    system_load: {
      current: 5234,
      average: 5050,
      max: 5890,
      min: 4320,
      std: 285
    },
    cbp_metrics: {
      total_apprehensions: 72450,
      avg_daily_apprehensions: 198,
      avg_custody_load: 425
    },
    hhs_metrics: {
      total_discharges: 68200,
      avg_daily_discharges: 187,
      avg_care_load: 4625
    },
    flow_balance: {
      net_intake_total: 4250,
      avg_daily_net_intake: 11.6,
      positive_intake_days: 215,
      negative_intake_days: 150
    }
  };
}
