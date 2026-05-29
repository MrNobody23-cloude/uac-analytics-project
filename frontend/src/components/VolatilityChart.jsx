import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import ChartCard from './ChartCard';

const VolatilityChart = ({ data }) => {
  if (!data || data.length === 0) return null;

  const chartData = data.slice(-90).map(d => ({
    date: d.date,
    '7-Day Volatility': d.volatility_7d?.toFixed(1),
    '14-Day Volatility': d.volatility_14d?.toFixed(1)
  }));

  // Calculate volatility summary
  const recent = data.slice(-30);
  const avgVolatility = recent.reduce((a, b) => a + (b.volatility_7d || 0), 0) / recent.length;
  const maxVolatility = Math.max(...recent.map(d => d.volatility_7d || 0));
  const minVolatility = Math.min(...recent.map(d => d.volatility_7d || 0));

  return (
    <ChartCard title="System Volatility" subtitle="Standard deviation of system load over rolling windows">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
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
            <Line 
              type="monotone" 
              dataKey="7-Day Volatility" 
              stroke="#f97316" 
              strokeWidth={2}
              dot={false}
            />
            <Line 
              type="monotone" 
              dataKey="14-Day Volatility" 
              stroke="#8b5cf6" 
              strokeWidth={1.5}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
        <div className="bg-slate-50 p-3 rounded">
          <p className="text-slate-500">30-Day Avg</p>
          <p className="font-semibold text-slate-800">{avgVolatility.toFixed(1)}</p>
        </div>
        <div className="bg-slate-50 p-3 rounded">
          <p className="text-slate-500">30-Day Max</p>
          <p className="font-semibold text-red-600">{maxVolatility.toFixed(1)}</p>
        </div>
        <div className="bg-slate-50 p-3 rounded">
          <p className="text-slate-500">30-Day Min</p>
          <p className="font-semibold text-green-600">{minVolatility.toFixed(1)}</p>
        </div>
      </div>
    </ChartCard>
  );
};

export default VolatilityChart;
