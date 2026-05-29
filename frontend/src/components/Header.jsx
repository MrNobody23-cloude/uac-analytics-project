import React from 'react';

const Header = ({ activeTab, setActiveTab, backendStatus }) => {
  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'analysis', label: 'Analysis' },
    { id: 'forecast', label: 'Forecast' },
    { id: 'anomalies', label: 'Anomalies' },
    { id: 'reports', label: 'Reports' }
  ];

  return (
    <header className="bg-slate-800 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="bg-slate-700 p-2.5 rounded-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} 
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">UAC System Analytics</h1>
              <p className="text-slate-400 text-sm">Capacity & Care Load Monitoring</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 px-3 py-1.5 rounded text-sm ${
              backendStatus === 'online' ? 'bg-slate-700 text-green-400' :
              backendStatus === 'demo' ? 'bg-slate-700 text-amber-400' :
              'bg-slate-700 text-red-400'
            }`}>
              <span className={`w-2 h-2 rounded-full ${
                backendStatus === 'online' ? 'bg-green-400' :
                backendStatus === 'demo' ? 'bg-amber-400' :
                'bg-red-400'
              }`}></span>
              <span className="font-medium">
                {backendStatus === 'online' ? 'Backend Connected' : 
                 backendStatus === 'demo' ? 'Demo Mode' : 'Offline'}
              </span>
            </div>
          </div>
        </div>
        
        <nav className="mt-4 flex space-x-1 border-t border-slate-700 pt-4">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-slate-800'
                  : 'text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default Header;
