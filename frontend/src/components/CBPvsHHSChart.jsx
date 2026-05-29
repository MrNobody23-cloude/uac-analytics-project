import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import ChartCard from './ChartCard';

const CBPvsHHSChart = ({ data }) => {
  if (!data || data.length === 0) return null;

  const chartData = data.slice(-90).map(d => ({
    date: d.date,
    'CBP Custody': d.cbp_custody,
    'HHS Care': d.hhs_care
  }));

  return (
    <ChartCard 
      title="CBP vs HHS Care Load" 
      subtitle="Comparison of children in custody across agencies"
    >
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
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
              dataKey="HHS Care" 
              stackId="1"
              stroke="#0ea5e9" 
              fill="#e0f2fe"
              strokeWidth={1.5}
            />
            <Area 
              type="monotone" 
              dataKey="CBP Custody" 
              stackId="1"
              stroke="#8b5cf6" 
              fill="#ede9fe"
              strokeWidth={1.5}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
};

export default CBPvsHHSChart;
