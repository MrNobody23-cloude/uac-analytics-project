import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import KPICard from './components/KPICard';
import SystemLoadChart from './components/SystemLoadChart';
import CBPvsHHSChart from './components/CBPvsHHSChart';
import FlowAnalysisChart from './components/FlowAnalysisChart';
import NetIntakeChart from './components/NetIntakeChart';
import ForecastChart from './components/ForecastChart';
import ModelMetrics from './components/ModelMetrics';
import AnomalyTable from './components/AnomalyTable';
import StressPeriods from './components/StressPeriods';
import MonthlyTrends from './components/MonthlyTrends';
import VolatilityChart from './components/VolatilityChart';
import ExecutiveSummary from './components/ExecutiveSummary';
import * as api from './api/apiService';

const App = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [backendStatus, setBackendStatus] = useState('checking');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Data states
  const [data, setData] = useState([]);
  const [kpis, setKpis] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [trends, setTrends] = useState([]);
  const [stressPeriods, setStressPeriods] = useState([]);
  const [modelMetrics, setModelMetrics] = useState(null);
  const [featureImportance, setFeatureImportance] = useState(null);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Check backend health
      const health = await api.checkHealth();
      setBackendStatus(health.status === 'healthy' ? 'online' : 'demo');
      
      // Load all data in parallel
      const [
        dataRes,
        kpisRes,
        forecastRes,
        anomaliesRes,
        trendsRes,
        stressRes,
        summaryRes
      ] = await Promise.all([
        api.fetchData(),
        api.fetchKPIs(),
        api.fetchForecast(),
        api.fetchAnomalies(),
        api.fetchTrends(),
        api.fetchStressPeriods(),
        api.fetchSummary()
      ]);

      setData(dataRes.data || []);
      setKpis(kpisRes);
      setForecast(forecastRes.forecast || []);
      setModelMetrics(forecastRes.model_metrics);
      setFeatureImportance(forecastRes.feature_importance);
      setAnomalies(anomaliesRes.anomalies || []);
      setTrends(trendsRes.monthly || []);
      setStressPeriods(stressRes.stress_periods || []);
      setSummary(summaryRes);
      
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load data. Please ensure the backend server is running.');
      setBackendStatus('offline');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-slate-300 border-t-slate-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading analytics data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-red-800 mb-2">Connection Error</h2>
            <p className="text-red-600 text-sm mb-4">{error}</p>
            <button 
              onClick={loadAllData}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors text-sm"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        backendStatus={backendStatus}
      />
      
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <KPICard 
                title="Total System Load"
                value={kpis?.total_system_load || 0}
                change={kpis?.load_change_7d}
                subtitle="Children in CBP + HHS care"
              />
              <KPICard 
                title="Net Daily Intake"
                value={kpis?.avg_net_intake || 0}
                subtitle="Avg transfers minus discharges"
              />
              <KPICard 
                title="CBP Custody"
                value={kpis?.cbp_custody || 0}
                subtitle="Current CBP care load"
              />
              <KPICard 
                title="HHS Care"
                value={kpis?.hhs_care || 0}
                subtitle="Current HHS care load"
              />
            </div>

            {/* Additional KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <KPICard 
                title="7-Day Avg Load"
                value={kpis?.rolling_7d_avg || 0}
                subtitle="Rolling average"
              />
              <KPICard 
                title="Discharge Rate"
                value={kpis?.avg_discharge_rate || 0}
                subtitle="Avg daily discharges"
              />
              <KPICard 
                title="Volatility Index"
                value={kpis?.volatility_index || 0}
                subtitle="System stability measure"
              />
              <KPICard 
                title="Backlog Indicator"
                value={kpis?.backlog_days || 0}
                subtitle="Days of positive net intake"
              />
            </div>

            {/* Charts */}
            <SystemLoadChart data={data} />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CBPvsHHSChart data={data} />
              <FlowAnalysisChart data={data} />
            </div>
          </div>
        )}

        {/* Analysis Tab */}
        {activeTab === 'analysis' && (
          <div className="space-y-6">
            <NetIntakeChart data={data} />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <VolatilityChart data={data} />
              <StressPeriods stressPeriods={stressPeriods} />
            </div>
            
            <MonthlyTrends trends={trends} />
          </div>
        )}

        {/* Forecast Tab */}
        {activeTab === 'forecast' && (
          <div className="space-y-6">
            <ForecastChart forecast={forecast} historicalData={data} />
            <ModelMetrics metrics={modelMetrics} featureImportance={featureImportance} />
          </div>
        )}

        {/* Anomalies Tab */}
        {activeTab === 'anomalies' && (
          <div className="space-y-6">
            <AnomalyTable anomalies={anomalies} />
            <StressPeriods stressPeriods={stressPeriods} />
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <ExecutiveSummary summary={summary} kpis={kpis} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-8">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <p>UAC System Capacity and Care Load Analytics</p>
            <p>Data refreshed: {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
