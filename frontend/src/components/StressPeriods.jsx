import React from 'react';
import ChartCard from './ChartCard';

const StressPeriods = ({ stressPeriods }) => {
  if (!stressPeriods || stressPeriods.length === 0) {
    return (
      <ChartCard title="Capacity Stress Periods" subtitle="Periods with sustained high system load">
        <div className="text-center py-8 text-slate-500">
          No significant stress periods identified
        </div>
      </ChartCard>
    );
  }

  return (
    <ChartCard title="Capacity Stress Periods" subtitle="Periods with sustained high system load">
      <div className="space-y-4">
        {stressPeriods.slice(0, 10).map((period, index) => (
          <div key={index} className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-sm font-medium text-slate-800">
                  {period.start_date} to {period.end_date}
                </span>
                <span className="ml-3 text-sm text-slate-500">
                  ({period.duration} days)
                </span>
              </div>
              <span className={`px-3 py-1 rounded text-xs font-medium ${
                period.severity === 'High' ? 'bg-red-50 text-red-700' :
                period.severity === 'Medium' ? 'bg-amber-50 text-amber-700' :
                'bg-slate-100 text-slate-700'
              }`}>
                {period.severity} Severity
              </span>
            </div>
            
            <div className="grid grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-slate-500">Avg Load</p>
                <p className="font-semibold text-slate-800">{period.avg_load?.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-slate-500">Peak Load</p>
                <p className="font-semibold text-red-600">{period.max_load?.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-slate-500">Avg Net Intake</p>
                <p className={`font-semibold ${period.avg_net_intake >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {period.avg_net_intake >= 0 ? '+' : ''}{period.avg_net_intake?.toFixed(1)}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Reason</p>
                <p className="font-medium text-slate-700">{period.reason}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      {stressPeriods.length > 10 && (
        <p className="text-sm text-slate-500 mt-4 text-center">
          Showing 10 of {stressPeriods.length} stress periods
        </p>
      )}
    </ChartCard>
  );
};

export default StressPeriods;
