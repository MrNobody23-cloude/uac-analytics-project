import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import ChartCard from './ChartCard';

const ModelMetrics = ({ metrics, featureImportance }) => {
  if (!metrics) return null;

  const loadMetrics = metrics.load_forecast || {};
  const intakeMetrics = metrics.intake_forecast || {};

  const importanceData = featureImportance 
    ? Object.entries(featureImportance)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([name, value]) => ({ name: name.replace(/_/g, ' '), importance: (value * 100).toFixed(1) }))
    : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <ChartCard title="Model Performance" subtitle="Evaluation metrics for forecasting models">
        <div className="space-y-6">
          <div>
            <h4 className="text-sm font-medium text-slate-700 mb-3">System Load Model</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-50 p-3 rounded">
                <p className="text-xs text-slate-500">MAE</p>
                <p className="text-lg font-semibold text-slate-800">{loadMetrics.mae?.toFixed(1)}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded">
                <p className="text-xs text-slate-500">RMSE</p>
                <p className="text-lg font-semibold text-slate-800">{loadMetrics.rmse?.toFixed(1)}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded">
                <p className="text-xs text-slate-500">R-squared</p>
                <p className="text-lg font-semibold text-slate-800">{(loadMetrics.r2 * 100)?.toFixed(1)}%</p>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-slate-700 mb-3">Net Intake Model</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-50 p-3 rounded">
                <p className="text-xs text-slate-500">MAE</p>
                <p className="text-lg font-semibold text-slate-800">{intakeMetrics.mae?.toFixed(1)}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded">
                <p className="text-xs text-slate-500">RMSE</p>
                <p className="text-lg font-semibold text-slate-800">{intakeMetrics.rmse?.toFixed(1)}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded">
                <p className="text-xs text-slate-500">R-squared</p>
                <p className="text-lg font-semibold text-slate-800">{(intakeMetrics.r2 * 100)?.toFixed(1)}%</p>
              </div>
            </div>
          </div>
        </div>
      </ChartCard>

      <ChartCard title="Feature Importance" subtitle="Top predictors for system load forecasting">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={importanceData} layout="vertical" margin={{ top: 5, right: 20, left: 80, bottom: 5 }}>
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis 
                dataKey="name" 
                type="category" 
                tick={{ fontSize: 11, fill: '#64748b' }}
                width={75}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  fontSize: '12px'
                }}
                formatter={(value) => [`${value}%`, 'Importance']}
              />
              <Bar dataKey="importance" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>
  );
};

export default ModelMetrics;
