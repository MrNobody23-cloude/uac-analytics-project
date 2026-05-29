import React from 'react';
import ChartCard from './ChartCard';

const ExecutiveSummary = ({ summary, kpis }) => {
  if (!summary) return null;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-slate-800 rounded-lg p-6 text-white">
        <div className="flex items-center space-x-4 mb-6">
          <div className="bg-slate-700 p-3 rounded-lg">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-semibold">Executive Summary Report</h2>
            <p className="text-slate-400">UAC System Capacity and Care Load Analytics</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div className="bg-slate-700 rounded-lg p-4">
            <p className="text-slate-400 text-sm">Data Range</p>
            <p className="text-base font-medium">{summary.data_range?.start} to {summary.data_range?.end}</p>
            <p className="text-slate-400 text-sm mt-1">{summary.data_range?.total_days} days of data</p>
          </div>
          <div className="bg-slate-700 rounded-lg p-4">
            <p className="text-slate-400 text-sm">Current System Load</p>
            <p className="text-xl font-semibold">{summary.system_load?.current?.toLocaleString()}</p>
            <p className="text-slate-400 text-sm mt-1">Children under care</p>
          </div>
          <div className="bg-slate-700 rounded-lg p-4">
            <p className="text-slate-400 text-sm">Total Apprehensions</p>
            <p className="text-xl font-semibold">{summary.cbp_metrics?.total_apprehensions?.toLocaleString()}</p>
            <p className="text-slate-400 text-sm mt-1">Throughout period</p>
          </div>
          <div className="bg-slate-700 rounded-lg p-4">
            <p className="text-slate-400 text-sm">Total Discharges</p>
            <p className="text-xl font-semibold">{summary.hhs_metrics?.total_discharges?.toLocaleString()}</p>
            <p className="text-slate-400 text-sm mt-1">Successful placements</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Load Statistics */}
        <ChartCard title="System Load Statistics" subtitle="Key metrics for overall system capacity">
          <div className="space-y-3">
            <div className="flex justify-between items-center py-3 border-b border-slate-100">
              <span className="text-slate-600">Average Daily Load</span>
              <span className="font-semibold text-slate-800">{summary.system_load?.average?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-100">
              <span className="text-slate-600">Maximum Load Recorded</span>
              <span className="font-semibold text-red-600">{summary.system_load?.max?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-100">
              <span className="text-slate-600">Minimum Load Recorded</span>
              <span className="font-semibold text-green-600">{summary.system_load?.min?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-100">
              <span className="text-slate-600">Standard Deviation</span>
              <span className="font-semibold text-slate-800">{summary.system_load?.std?.toFixed(0)}</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-slate-600">Current vs Average</span>
              <span className={`font-semibold ${
                summary.system_load?.current > summary.system_load?.average ? 'text-red-600' : 'text-green-600'
              }`}>
                {((summary.system_load?.current / summary.system_load?.average - 1) * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </ChartCard>

        {/* Flow Balance Analysis */}
        <ChartCard title="Flow Balance Analysis" subtitle="Intake vs discharge metrics">
          <div className="space-y-3">
            <div className="flex justify-between items-center py-3 border-b border-slate-100">
              <span className="text-slate-600">Net Intake Total</span>
              <span className={`font-semibold ${summary.flow_balance?.net_intake_total >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                {summary.flow_balance?.net_intake_total?.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-100">
              <span className="text-slate-600">Avg Daily Net Intake</span>
              <span className={`font-semibold ${summary.flow_balance?.avg_daily_net_intake >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                {summary.flow_balance?.avg_daily_net_intake?.toFixed(1)}
              </span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-100">
              <span className="text-slate-600">Days with Positive Intake</span>
              <span className="font-semibold text-amber-600">{summary.flow_balance?.positive_intake_days}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-100">
              <span className="text-slate-600">Days with Negative Intake</span>
              <span className="font-semibold text-green-600">{summary.flow_balance?.negative_intake_days}</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-slate-600">Balance Ratio</span>
              <span className="font-semibold text-slate-800">
                {(summary.flow_balance?.negative_intake_days / (summary.flow_balance?.positive_intake_days || 1)).toFixed(2)}
              </span>
            </div>
          </div>
        </ChartCard>

        {/* CBP Metrics */}
        <ChartCard title="CBP Operations Summary" subtitle="Customs and Border Protection metrics">
          <div className="space-y-3">
            <div className="flex justify-between items-center py-3 border-b border-slate-100">
              <span className="text-slate-600">Total Apprehensions</span>
              <span className="font-semibold text-slate-800">{summary.cbp_metrics?.total_apprehensions?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-100">
              <span className="text-slate-600">Avg Daily Apprehensions</span>
              <span className="font-semibold text-slate-800">{summary.cbp_metrics?.avg_daily_apprehensions?.toFixed(0)}</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-slate-600">Avg Custody Load</span>
              <span className="font-semibold text-purple-600">{summary.cbp_metrics?.avg_custody_load?.toFixed(0)}</span>
            </div>
          </div>
        </ChartCard>

        {/* HHS Metrics */}
        <ChartCard title="HHS Care Operations Summary" subtitle="Health and Human Services metrics">
          <div className="space-y-3">
            <div className="flex justify-between items-center py-3 border-b border-slate-100">
              <span className="text-slate-600">Total Discharges</span>
              <span className="font-semibold text-slate-800">{summary.hhs_metrics?.total_discharges?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-100">
              <span className="text-slate-600">Avg Daily Discharges</span>
              <span className="font-semibold text-slate-800">{summary.hhs_metrics?.avg_daily_discharges?.toFixed(0)}</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-slate-600">Avg Care Load</span>
              <span className="font-semibold text-cyan-600">{summary.hhs_metrics?.avg_care_load?.toFixed(0)}</span>
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Recommendations */}
      <ChartCard title="Key Insights and Recommendations" subtitle="Based on trend analysis">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
            <h4 className="font-medium text-blue-900 mb-2">Capacity Planning</h4>
            <p className="text-sm text-blue-800">
              Based on current trends, consider capacity adjustments when system load exceeds {((summary.system_load?.average || 0) * 1.2).toFixed(0)} children.
            </p>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg border border-green-100">
            <h4 className="font-medium text-green-900 mb-2">Discharge Efficiency</h4>
            <p className="text-sm text-green-800">
              Maintain discharge rate of {summary.hhs_metrics?.avg_daily_discharges?.toFixed(0)} per day to balance intake pressure.
            </p>
          </div>
          
          <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
            <h4 className="font-medium text-amber-900 mb-2">Monitoring Alert</h4>
            <p className="text-sm text-amber-800">
              Monitor closely when 7-day rolling average exceeds {(summary.system_load?.average * 1.1)?.toFixed(0)} children.
            </p>
          </div>
          
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
            <h4 className="font-medium text-slate-900 mb-2">Forecast Confidence</h4>
            <p className="text-sm text-slate-700">
              Forecasting model shows strong predictive performance for 7-14 day projections.
            </p>
          </div>
        </div>
      </ChartCard>
    </div>
  );
};

export default ExecutiveSummary;
