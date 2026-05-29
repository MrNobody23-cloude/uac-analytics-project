import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Area,
  ComposedChart
} from 'recharts';
import ChartCard from './ChartCard';

const ForecastChart = ({ forecast, historicalData }) => {
  if (!forecast || forecast.length === 0) return null;

  // Get last 30 days of historical data
  const historical = (historicalData || []).slice(-30).map(d => ({
    date: d.date,
    'Actual Load': d.total_system_load,
    type: 'historical'
  }));

  const forecastData = forecast.map(d => ({
    date: d.date,
    'Forecast': d.predicted_load,
    'Upper Bound': d.upper_bound,
    'Lower Bound': d.lower_bound,
    type: 'forecast'
  }));

  const combined = [...historical, ...forecastData];

  return (
    <ChartCard 
      title="System Load Forecast" 
      subtitle="30-day prediction with confidence intervals"
    >
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={combined} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 11, fill: '#64748b' }}
              tickFormatter={(val) => {
                const d = new Date(val);
                return `${d.getMonth() + 1}/${d.getDate()}`;
              }}
              interval="preserveStartEnd"
            />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#fff',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                fontSize: '12px'
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Area
              type="monotone"
              dataKey="Upper Bound"
              stroke="none"
              fill="#dbeafe"
            />
            <Area
              type="monotone"
              dataKey="Lower Bound"
              stroke="none"
              fill="#ffffff"
            />
            <Line 
              type="monotone" 
              dataKey="Actual Load" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={false}
            />
            <Line 
              type="monotone" 
              dataKey="Forecast" 
              stroke="#f97316" 
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
        <div className="bg-slate-50 p-3 rounded">
          <p className="text-slate-500">Forecast Start</p>
          <p className="font-semibold text-slate-800">{forecast[0]?.date}</p>
        </div>
        <div className="bg-slate-50 p-3 rounded">
          <p className="text-slate-500">Forecast End</p>
          <p className="font-semibold text-slate-800">{forecast[forecast.length - 1]?.date}</p>
        </div>
        <div className="bg-slate-50 p-3 rounded">
          <p className="text-slate-500">Avg Predicted Load</p>
          <p className="font-semibold text-slate-800">
            {Math.round(forecast.reduce((a, b) => a + b.predicted_load, 0) / forecast.length).toLocaleString()}
          </p>
        </div>
      </div>
    </ChartCard>
  );
};

export default ForecastChart;
