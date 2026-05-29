import React from 'react';
import ChartCard from './ChartCard';

const AnomalyTable = ({ anomalies }) => {
  if (!anomalies || anomalies.length === 0) {
    return (
      <ChartCard title="Detected Anomalies" subtitle="Unusual patterns identified by the model">
        <div className="text-center py-8 text-slate-500">
          No anomalies detected in the dataset
        </div>
      </ChartCard>
    );
  }

  return (
    <ChartCard title="Detected Anomalies" subtitle="Unusual patterns identified by the model">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left py-3 px-4 font-medium text-slate-600">Date</th>
              <th className="text-left py-3 px-4 font-medium text-slate-600">Type</th>
              <th className="text-right py-3 px-4 font-medium text-slate-600">System Load</th>
              <th className="text-right py-3 px-4 font-medium text-slate-600">Net Intake</th>
              <th className="text-right py-3 px-4 font-medium text-slate-600">CBP Custody</th>
              <th className="text-right py-3 px-4 font-medium text-slate-600">HHS Care</th>
            </tr>
          </thead>
          <tbody>
            {anomalies.slice(0, 20).map((anomaly, index) => (
              <tr key={index} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="py-3 px-4 text-slate-800">{anomaly.date}</td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    anomaly.type === 'High Load' 
                      ? 'bg-red-50 text-red-700' 
                      : 'bg-amber-50 text-amber-700'
                  }`}>
                    {anomaly.type}
                  </span>
                </td>
                <td className="py-3 px-4 text-right text-slate-800 font-medium">
                  {anomaly.total_system_load?.toLocaleString()}
                </td>
                <td className={`py-3 px-4 text-right font-medium ${
                  anomaly.net_daily_intake >= 0 ? 'text-red-600' : 'text-green-600'
                }`}>
                  {anomaly.net_daily_intake >= 0 ? '+' : ''}{anomaly.net_daily_intake?.toFixed(0)}
                </td>
                <td className="py-3 px-4 text-right text-slate-600">
                  {anomaly.cbp_custody?.toLocaleString()}
                </td>
                <td className="py-3 px-4 text-right text-slate-600">
                  {anomaly.hhs_care?.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {anomalies.length > 20 && (
        <p className="text-sm text-slate-500 mt-4 text-center">
          Showing 20 of {anomalies.length} anomalies
        </p>
      )}
    </ChartCard>
  );
};

export default AnomalyTable;
