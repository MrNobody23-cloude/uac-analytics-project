import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import ChartCard from './ChartCard';

const MonthlyTrends = ({ trends }) => {
  if (!trends || trends.length === 0) return null;

  const chartData = trends.map(t => ({
    month: t.month,
    'Avg Load': Math.round(t.avg_load),
    'Avg Net Intake': t.avg_net_intake?.toFixed(1)
  }));

  return (
    <ChartCard title="Monthly Trends" subtitle="Average system metrics by month">
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis 
              dataKey="month" 
              tick={{ fontSize: 11, fill: '#64748b' }}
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
            <Bar dataKey="Avg Load" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left py-2 px-3 font-medium text-slate-600">Month</th>
              <th className="text-right py-2 px-3 font-medium text-slate-600">Avg Load</th>
              <th className="text-right py-2 px-3 font-medium text-slate-600">Max Load</th>
              <th className="text-right py-2 px-3 font-medium text-slate-600">Avg Net Intake</th>
              <th className="text-right py-2 px-3 font-medium text-slate-600">Total Discharges</th>
            </tr>
          </thead>
          <tbody>
            {trends.map((t, i) => (
              <tr key={i} className="border-b border-slate-100">
                <td className="py-2 px-3 text-slate-800">{t.month}</td>
                <td className="py-2 px-3 text-right text-slate-800">{Math.round(t.avg_load).toLocaleString()}</td>
                <td className="py-2 px-3 text-right text-slate-800">{t.max_load?.toLocaleString()}</td>
                <td className={`py-2 px-3 text-right font-medium ${t.avg_net_intake >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {t.avg_net_intake >= 0 ? '+' : ''}{t.avg_net_intake?.toFixed(1)}
                </td>
                <td className="py-2 px-3 text-right text-slate-600">{t.total_discharges?.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ChartCard>
  );
};

export default MonthlyTrends;
