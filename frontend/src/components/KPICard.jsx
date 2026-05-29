import React from 'react';

const KPICard = ({ title, value, change, subtitle }) => {
  const formatValue = (val) => {
    if (typeof val === 'number') {
      if (Math.abs(val) >= 1000000) {
        return (val / 1000000).toFixed(1) + 'M';
      }
      if (Math.abs(val) >= 1000) {
        return (val / 1000).toFixed(1) + 'K';
      }
      return val.toFixed(val % 1 === 0 ? 0 : 2);
    }
    return val;
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-500 text-sm font-medium">{title}</p>
          <p className="text-2xl font-semibold text-slate-900 mt-1">{formatValue(value)}</p>
          {subtitle && (
            <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
          )}
        </div>
        {change !== undefined && (
          <span className={`text-sm font-medium px-2 py-1 rounded ${
            change >= 0 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
          }`}>
            {change >= 0 ? '+' : ''}{change.toFixed(1)}%
          </span>
        )}
      </div>
    </div>
  );
};

export default KPICard;
