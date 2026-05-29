import React from 'react';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine
} from 'recharts';
import ChartCard from './ChartCard';

const NetIntakeChart = ({ data }) => {
  if (!data || data.length === 0) return null;

  const chartData = data.slice(-90).map(d => ({
    date: d.date,
    'Net Intake': d.net_daily_intake,
    '7-Day Rolling': d.rolling_7d_intake,
    'Backlog': d.backlog_accumulation
  }));

  return (
    <ChartCard 
      title="Net Intake Analysis" 
      subtitle="Daily intake minus discharges (positive = system growth)"
    >
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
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
            <ReferenceLine y={0} stroke="#64748b" strokeDasharray="3 3" />
            <Bar 
              dataKey="Net Intake" 
              fill="#3b82f6"
              radius={[2, 2, 0, 0]}
            />
            <Line 
              type="monotone" 
              dataKey="7-Day Rolling" 
              stroke="#ef4444" 
              strokeWidth={2}
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
};

export default NetIntakeChart;
